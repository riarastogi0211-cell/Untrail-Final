/* trip.js — one source of truth for "who, when, how much".
 * Every screen asks here instead of hard-coding "4 friends".
 */

import { store } from "./store.js";
import { onboardingDefaults } from "./data.js";
import { plans, weekends, LOCAL } from "./plans.js";

const DEFAULT_COUNT = { Solo: 1, Partner: 2, Friends: 4, Family: 4 };
const BUDGET_MAX = { "Under ₹3k": 3000, "₹3–6k": 6000, "₹6–10k": 10000, "₹10k+": Infinity };

export const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const clone = (x) => JSON.parse(JSON.stringify(x));

/* Trip-sheet choices win; otherwise fall back to the onboarding answers. */
export function getTrip() {
  const o = { ...onboardingDefaults, ...(store.get("onboarding") || {}) };
  const t = store.get("trip") || {};
  const company = t.company || o.company;
  const fixed = company === "Solo" || company === "Partner";
  return {
    company,
    count: fixed ? DEFAULT_COUNT[company] : t.count || DEFAULT_COUNT[company],
    when: weekends.find((w) => w.id === t.when) || weekends[0],
    budget: t.budget || o.budget,
  };
}
export const setTrip = (patch) => {
  const t = getTrip();
  store.set({ trip: { company: t.company, count: t.count, when: t.when.id, budget: t.budget, ...patch } });
};
export const defaultCount = (company) => DEFAULT_COUNT[company];
export const isSolo = () => getTrip().company === "Solo";

/** "Just you" · "You + partner" · "4 friends" · "Family of 4" */
export function whoLabel({ company, count } = getTrip()) {
  return { Solo: "Just you", Partner: "You + partner", Friends: `${count} friends`, Family: `Family of ${count}` }[company];
}
/** The word for the people you decide with. */
export const crew = () => ({ Partner: "partner", Family: "family" }[getTrip().company] || "group");

/** Drop "each" when there is only one traveller. */
export const each = (text) => (isSolo() ? text.replace(/ each\b/g, "").replace("≈ ", "≈ ").replace(" per person", "") : text);

export const datesLine = () => `${getTrip().when.range} · ${whoLabel()}`;
export const perPerson = (n) => (isSolo() ? `${inr(n)} total` : `${inr(n)} / person`);
export const totalLine = (n) => (isSolo() ? "See breakdown" : `${inr(n * getTrip().count)} for ${getTrip().count} · see breakdown`);

export function budgetCheck(n) {
  const { budget } = getTrip();
  const over = n - BUDGET_MAX[budget];
  return over > 0 ? { ok: false, text: `${inr(over)} over your budget` } : { ok: true, text: "within budget" };
}

/* ---- The chosen plan ---- */
export const planId = () => (plans[store.get("decided")] ? store.get("decided") : "kasauli");
export const planInfo = () => plans[planId()];
export const getPlan = () => clone(store.get("itinerary") || planInfo().days);
export const savePlan = (days) => store.set({ itinerary: days });
export const planCost = (days) => LOCAL + days.flatMap((d) => d.stops).reduce((sum, s) => sum + (s.cost || 0), 0);
export const templateCost = (id) => planCost(plans[id].days);

/** Start a fresh plan for a place (clears edits from an earlier one). */
export const startPlan = (id) => store.set({ decided: id, itinerary: null, planSaved: false, planShared: false, rainApplied: false });

const minutes = (t) => {
  const [, h, m, ap] = t.match(/(\d+):(\d+) (am|pm)/);
  return ((Number(h) % 12) + (ap === "pm" ? 12 : 0)) * 60 + Number(m);
};
export const sortStops = (stops) => stops.sort((a, b) => minutes(a.time) - minutes(b.time));
export const isAfter = (a, b) => minutes(a) >= minutes(b);

/** Cost rows for the breakdown sheet. */
export function breakdown(days) {
  const all = days.flatMap((d) => d.stops);
  const sum = (f) => all.filter(f).reduce((n, s) => n + (s.cost || 0), 0);
  return [
    { icon: "bus", label: "Travel, both ways", cost: sum((s) => s.type === "travel") },
    { icon: "bed", label: "Stay, 2 nights", cost: sum((s) => s.type === "stay") },
    { icon: "food", label: "Food and cafés", cost: sum((s) => s.kind === "food") },
    { icon: "walk", label: "Things to do", cost: sum((s) => s.kind === "fun") },
    { icon: "rupee", label: "Local autos and extras", cost: LOCAL },
  ];
}

/* ---- "AI" edits: prompt → change. Returns null if it doesn't understand. ---- */
export function aiEdit(prompt, days) {
  const p = planInfo();
  const sat = days.find((d) => d.label === "SATURDAY");
  const find = (id) => days.flatMap((d) => d.stops).find((s) => s.id === id);
  const mark = { updated: true, updatedBy: "ai" };

  if (/cheap|budget|spend less|save money|hostel/i.test(prompt)) {
    const s = find("checkin");
    const best = p.stays.reduce((a, b) => (b.cost < a.cost ? b : a));
    if (!s || s.cost <= best.cost) return { note: "You already have the cheapest stay" };
    const saved = s.cost - best.cost;
    Object.assign(s, { title: `Check in · ${best.name}`, cost: best.cost }, mark);
    return { id: s.id, toast: `Cheaper stay found · ${inr(saved)} less${isSolo() ? "" : " each"}` };
  }
  if (/food|eat|caf[eé]|restaurant|snack|hungry/i.test(prompt)) {
    if (find("snack")) return { note: "There’s already a café stop on Saturday" };
    sat.stops.push({ id: "snack", type: "activity", kind: "food", icon: "coffee", time: "3:45 pm", title: p.cafe, sub: "1 hr · ≈ ₹250 per person", cost: 250, ...mark });
    sortStops(sat.stops);
    return { id: "snack", toast: "Added a café stop on Saturday" };
  }
  if (/rain|indoor|wet/i.test(prompt)) return rainEdit(days);
  if (/relax|slow|chill|lazy|sleep|rest|easy/i.test(prompt)) {
    const s = find("morning");
    if (!s || /^Sleep in/.test(s.title)) return { note: "Saturday morning is already relaxed" };
    Object.assign(s, { time: "10:30 am", title: "Sleep in + café breakfast", sub: "Relaxed morning · ₹200 each", icon: "coffee", kind: "food", cost: 200 }, mark);
    return { id: s.id, toast: "Saturday morning is now relaxed" };
  }
  return null;
}
export function rainEdit(days) {
  const s = days.flatMap((d) => d.stops).find((x) => x.id === "evening");
  if (!s) return { note: "Saturday evening is already free" };
  Object.assign(s, { time: "5:00 pm", title: "Board games at a cosy café", sub: "Indoors · ₹150 each", icon: "coffee", kind: "food", cost: 150, updated: true, updatedBy: "rain" });
  return { id: s.id, toast: "Rain plan applied to Saturday evening" };
}
export const clearMarks = (days) => days.forEach((d) => d.stops.forEach((s) => { delete s.updated; delete s.updatedBy; }));
