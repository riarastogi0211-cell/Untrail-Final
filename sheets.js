/* sheets.js — bottom sheets shared by several screens. */

import { el, button, icon, toast, chip, openSheet, sectionLabel, toggleSwitch, tag, stepper, infoBanner } from "./components.js";
import { icons } from "./icons.js";
import { store } from "./store.js";
import { companyOptions, vibeOptions, VIBE_LIMIT, budgetOptions, transportOptions, offbeatOptions, onboardingDefaults, popularCities } from "./data.js";
import { weekends, sharedSwaps } from "./plans.js";
import { getTrip, setTrip, defaultCount, isSolo, whoLabel, crew, each, inr, breakdown, planInfo, budgetCheck, sortStops } from "./trip.js";

/** Row of single- or multi-select chips. get/set hold the value. */
export function chipGroup(options, value, onChange, { multi = false, limit = Infinity, label } = {}) {
  let current = multi ? [...value] : value;
  const row = el("div", { class: "chip-row chip-row--wrap", role: multi ? "group" : "radiogroup", "aria-label": label || null });
  const draw = () => {
    row.replaceChildren(
      ...options.map((o) => {
        const id = o.id || o;
        const on = multi ? current.includes(id) : current === id;
        const c = chip(o.label || o, {
          selected: on,
          onClick: () => {
            if (multi) {
              if (on && current.length === 1) { toast("Keep at least one"); return; }
              if (!on && current.length >= limit) { toast(`Choose up to ${limit}`); return; }
              current = on ? current.filter((x) => x !== id) : [...current, id];
            } else current = id;
            onChange(current);
            draw();
          },
        });
        if (multi) c.setAttribute("role", "checkbox");
        return c;
      })
    );
  };
  draw();
  return row;
}

/* ================================================================ *
 * Trip details — who's coming adapts: Solo and Partner have no counter
 * ================================================================ */
export function openTripSheet(router, { when } = {}) {
  const t = getTrip();
  const v = { company: t.company, count: t.count, when: when || t.when.id, budget: t.budget };

  const quick = [weekends[0], weekends[1]];
  const later = weekends.slice(2);
  let picking = later.some((w) => w.id === v.when);
  const whenBox = el("div", { class: "trip-block" });
  const drawWhen = () => {
    const main = chipGroup([...quick.map((w) => ({ id: w.id, label: w.chip })), { id: "pick", label: "Pick dates" }], picking ? "pick" : v.when, (id) => {
      picking = id === "pick";
      v.when = picking ? later[0].id : id;
      drawWhen();
    }, { label: "When" });
    const sel = weekends.find((w) => w.id === v.when);
    whenBox.replaceChildren(
      main,
      ...(picking ? [chipGroup(later.map((w) => ({ id: w.id, label: w.chip })), v.when, (id) => { v.when = id; drawWhen(); }, { label: "Dates" })] : []),
      el("p", { class: "t-caption", text: sel.note ? `${sel.range} · ${sel.note}, 0 leaves` : sel.range })
    );
  };
  drawWhen();

  const whoBox = el("div", { class: "trip-block" });
  const budgetLabel = sectionLabel("");
  const drawWho = () => {
    budgetLabel.textContent = v.company === "Solo" ? "Your budget" : "Budget per person";
    const grp = v.company === "Friends" || v.company === "Family";
    whoBox.replaceChildren(
      chipGroup(companyOptions, v.company, (c) => { v.company = c; v.count = defaultCount(c); drawWho(); }, { label: "Who’s coming" }),
      ...(grp
        ? [el("div", { class: "who-row" }, [
            el("div", { class: "who-row__text" }, [
              el("p", { class: "who-row__name", text: v.company === "Family" ? "Family members" : "Friends" }),
              el("p", { class: "who-row__sub", text: "Including you" }),
            ]),
            stepper(v.count, { min: 2, max: 12, onChange: (n) => { v.count = n; } }),
          ])]
        : [])
    );
  };
  drawWho();

  const sheet = openSheet({
    title: "Trip details",
    closeButton: true,
    body: [
      sectionLabel("When"),
      whenBox,
      sectionLabel("Who’s coming"),
      whoBox,
      budgetLabel,
      chipGroup(budgetOptions, v.budget, (b) => { v.budget = b; }, { label: "Budget" }),
      button("Find my weekends", { variant: "primary", full: true, onClick: () => { setTrip(v); sheet.close(); router.go("planning"); } }),
    ],
  });
}

/* ================================================================ *
 * Voice — listening sheet (simulated: types out the suggested phrase)
 * ================================================================ */
export function openVoice({ title = "Speak to untrail", hint = "Say what you want to change", phrases, onDone }) {
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(() => sheet.el.isConnected && fn(), ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };

  const status = el("p", { class: "voice__status", role: "status" });
  const heard = el("p", { class: "voice__heard", "aria-live": "polite" });
  const wave = el("div", { class: "voice__wave", "aria-hidden": "true" },
    Array.from({ length: 27 }, (_, i) => {
      const b = el("span");
      b.style.setProperty("--h", String(0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))));
      b.style.animationDelay = `${-((i * 137) % 900)}ms`;
      return b;
    }));
  const orb = el("button", { class: "voice__orb", "aria-label": "Microphone", html: icons.mic });
  const box = el("div", { class: "voice" }, [
    el("div", { class: "voice__orbwrap" }, [el("span", { class: "voice__ring" }), el("span", { class: "voice__ring voice__ring--2" }), orb]),
    status, wave, heard,
  ]);

  const state = (s, text) => { box.dataset.state = s; status.textContent = text; };

  function listen(phrase, wait = 1700) {
    stop();
    state("listening", "Listening…");
    heard.textContent = "";
    heard.classList.add("is-empty");
    heard.textContent = hint;
    const words = phrase.split(" ");
    later(() => {
      heard.classList.remove("is-empty");
      heard.textContent = "";
      state("speaking", "Listening…");
      let t = 0;
      words.forEach((w, i) => {
        t += 190 + w.length * 28;
        later(() => { heard.textContent = `${i ? heard.textContent : "“"}${i ? " " : ""}${w}${i === words.length - 1 ? "”" : ""}`; }, t);
      });
      later(() => state("done", "Got it"), t + 550);
      later(() => { stop(); sheet.close(); onDone(phrase); }, t + 1450);
    }, wait);
  }

  let current = phrases[0];
  orb.addEventListener("click", () => {
    if (box.dataset.state === "paused") listen(current, 900);
    else if (box.dataset.state !== "done") { stop(); state("paused", "Paused. Tap the mic to speak"); }
  });

  const sheet = openSheet({
    title,
    closeButton: true,
    onClose: stop,
    body: [
      box,
      el("div", { class: "voice__try" }, [
        el("p", { class: "t-caption", text: "Try saying" }),
        el("div", { class: "chip-row chip-row--wrap" },
          phrases.map((p) => el("button", { class: "chip chip--prompt", onClick: () => { current = p; listen(p, 500); } }, [icon("sparkle", "chip__spark"), el("span", { text: p })]))),
      ]),
    ],
  });
  listen(current);
}

/* ================================================================ *
 * Share · cost breakdown · maps
 * ================================================================ */
const LINK = "untrail.app/t/k7x2";
export function openShare({ title = "Share", heading, lines = [], onDone }) {
  const rows = [
    { id: "whatsapp", icon: "chat", title: "WhatsApp", sub: "Send to a chat or group", brand: true, toast: "Sent on WhatsApp", tIcon: "checkCircle" },
    { id: "copy", icon: "copy", title: "Copy link", sub: "Paste it anywhere", toast: "Link copied", tIcon: "copy" },
    { id: "more", icon: "share", title: "More apps", sub: "Telegram, Instagram, email…", toast: "Shared", tIcon: "checkCircle" },
  ];
  const sheet = openSheet({
    title,
    closeButton: true,
    body: [
      el("div", { class: "msg-preview" }, [
        el("p", { class: "t-overline msg-preview__label", text: "MESSAGE PREVIEW" }),
        el("p", { class: "msg-preview__heading", text: heading }),
        ...lines.map((l) => el("p", { class: "msg-preview__line", text: l })),
        el("p", { class: "msg-preview__link" }, [icon("link", "msg-preview__linkico"), el("span", { text: LINK })]),
      ]),
      el("div", { class: "share-list" }, rows.map((o) => sheetRow({ ...o, onClick: () => {
        if (o.id === "copy" && navigator.clipboard) navigator.clipboard.writeText(`https://${LINK}`).catch(() => {});
        sheet.close();
        if (onDone) onDone(o);
        else toast(o.toast, { icon: o.tIcon });
      } }))),
    ],
  });
}

function sheetRow({ icon: ic, title, sub, brand, trailing, onClick }) {
  return el(onClick ? "button" : "div", { class: "share-row", onClick }, [
    el("span", { class: `share-row__tile${brand ? " is-brand" : ""}`, html: icons[ic] }),
    el("span", { class: "share-row__text" }, [
      el("span", { class: "share-row__title", text: title }),
      sub ? el("span", { class: "share-row__sub", text: sub }) : null,
    ]),
    trailing || (onClick ? icon("chevronRight", "share-row__chev") : null),
  ]);
}

/** rows: [{icon,label,cost}] per person */
export function openBreakdown(rows) {
  const shown = rows.filter((r) => r.cost > 0);
  const total = shown.reduce((n, r) => n + r.cost, 0);
  const { count, budget } = getTrip();
  const check = budgetCheck(total);
  openSheet({
    title: "Cost breakdown",
    closeButton: true,
    body: [
      el("p", { class: "t-body sheet__lead", text: count === 1 ? "What this trip costs you" : `Per person, for ${whoLabel().toLowerCase()}` }),
      el("div", { class: "cost" }, [
        ...shown.map((r) => el("div", { class: "cost__row" }, [
          icon(r.icon, "cost__ico"),
          el("span", { class: "cost__label", text: r.label }),
          el("span", { class: "cost__val", text: inr(r.cost) }),
        ])),
        el("div", { class: "cost__row cost__row--total" }, [
          el("span", { class: "cost__label", text: count === 1 ? "Total" : "Each person pays" }),
          el("span", { class: "cost__val", text: inr(total) }),
        ]),
        count > 1 ? el("div", { class: "cost__row" }, [
          el("span", { class: "cost__label", text: `Total for ${count}` }),
          el("span", { class: "cost__val", text: inr(total * count) }),
        ]) : null,
      ]),
      el("p", { class: `cost__budget${check.ok ? "" : " is-over"}` }, [
        icon(check.ok ? "checkCircle" : "alert", "cost__ico"),
        el("span", { text: check.ok ? `Within your ${budget} budget` : `${check.text} (${budget})` }),
      ]),
    ],
  });
}
export const openPlanBreakdown = (days) => openBreakdown(breakdown(days));

export function openMaps(place) {
  window.open(`https://www.google.com/maps/dir/?api=1&origin=New+Delhi&destination=${encodeURIComponent(place)}`, "_blank", "noopener");
}

/* ================================================================ *
 * Weekend plan — change bus/stay, add a stop
 * ================================================================ */
function optionList(items) {
  return el("div", { class: "swap-list" }, items.map((o) =>
    el("button", { class: `swap-opt${o.current ? " is-current" : ""}`, onClick: o.onClick }, [
      o.img ? el("span", { class: "swap-opt__photo" }, [el("img", { src: o.img, alt: "" })]) : el("span", { class: "share-row__tile", html: icons[o.icon] }),
      el("span", { class: "swap-opt__text" }, [
        el("span", { class: "swap-opt__title", text: o.title }),
        el("span", { class: "swap-opt__sub", text: each(o.sub) }),
        o.note ? el("span", { class: "swap-opt__note", text: o.note }) : null,
      ]),
      o.current ? tag("Current", { tone: "brand" }) : tag(o.delta, { tone: o.tone }),
    ])));
}
export function deltaTag(diff) {
  return { delta: diff === 0 ? "₹0" : `${diff > 0 ? "+" : "−"}${inr(Math.abs(diff))}`, tone: diff < 0 ? "success" : "neutral" };
}

export function openChangeSheet(stop, commit) {
  const p = planInfo();
  const isStay = stop.type === "stay";
  const isBack = stop.id === "bus-back";
  const options = isStay
    ? p.stays.map((s) => ({ patch: { title: `Check in · ${s.name}`, cost: s.cost }, title: s.name, sub: `${inr(s.cost / 2)}/night each`, note: s.note, icon: "bed", cost: s.cost, match: stop.title === `Check in · ${s.name}` }))
    : p.outs.map((o) => {
        const title = isBack ? `${o.title.replace(/^Overnight /, "").replace(/^./, (c) => c.toUpperCase())} back to Delhi` : o.title;
        const sub = isBack ? `Reach Delhi by ${o.icon === "train" ? "11" : "10"} pm · ${inr(o.cost)}` : o.sub;
        return { patch: { title, sub, cost: o.cost, icon: o.icon, ...(isBack ? {} : { time: o.time }) }, title, sub, icon: o.icon, cost: o.cost, match: stop.cost === o.cost };
      });
  const sheet = openSheet({
    title: isStay ? "Change your stay" : isBack ? "Change the trip back" : "Change how you get there",
    closeButton: true,
    body: [
      el("p", { class: "t-body sheet__lead", text: isStay ? "2 nights, all with good traveller reviews" : isBack ? "Sunday, home the same night" : "Friday night, so you need 0 leaves" }),
      optionList(options.map((o) => ({ ...o, ...deltaTag(o.cost - stop.cost), current: o.match, onClick: () => {
        sheet.close();
        if (!o.match) commit((s) => Object.assign(s, o.patch), isStay ? `Stay changed to ${o.title}` : `Changed to ${o.title}`);
      } }))),
    ],
  });
}

export function openAddStop(days, commitDays) {
  const p = planInfo();
  let day = "SATURDAY";
  const used = () => days.flatMap((d) => d.stops).map((s) => s.title);
  const slots = { SATURDAY: ["3:45 pm", "7:30 pm", "12:15 pm"], SUNDAY: ["11:00 am", "12:30 pm", "1:30 pm"] };
  const ideas = [
    { title: p.cafe, sub: "1 hr · ₹250 each", cost: 250, icon: "coffee", kind: "food", img: "cafes.png", note: "Good for a slow hour" },
    ...p.swaps.map((s) => ({ ...s, note: typeof s.note === "string" ? s.note : isSolo() ? s.note.solo : s.note.other })),
  ];
  const listBox = el("div");
  const draw = () => {
    const taken = used();
    const free = ideas.filter((i) => !taken.includes(i.title));
    listBox.replaceChildren(free.length
      ? optionList(free.map((i) => ({ ...i, ...deltaTag(i.cost), onClick: () => {
          const target = days.find((d) => d.label === day);
          const time = slots[day].find((t) => !target.stops.some((s) => s.time === t)) || slots[day][0];
          sheet.close();
          commitDays(() => {
            target.stops.push({ id: `add-${Date.now()}`, type: "activity", kind: i.kind, icon: i.icon, time, title: i.title, sub: i.sub, cost: i.cost, updated: true });
            sortStops(target.stops);
          }, `Added to ${day === "SATURDAY" ? "Saturday" : "Sunday"}, ${time}`);
        } })))
      : el("p", { class: "t-body", text: "You’ve added everything we suggest here. Leave some time to wander." }));
  };
  draw();
  const sheet = openSheet({
    title: "Add a stop",
    closeButton: true,
    body: [
      chipGroup([{ id: "SATURDAY", label: "Saturday" }, { id: "SUNDAY", label: "Sunday" }], day, (d) => { day = d; draw(); }, { label: "Day" }),
      listBox,
    ],
  });
}

export function swapOptions(stop) {
  const p = planInfo();
  return [...p.swaps, ...sharedSwaps]
    .filter((o) => o.title !== stop.title)
    .slice(0, 4)
    .map((o) => ({ ...o, note: typeof o.note === "string" ? o.note : isSolo() ? o.note.solo : o.note.other, ...deltaTag(o.cost - (stop.cost || 0)) }));
}
export { optionList };

/* ================================================================ *
 * Notifications · settings · preferences · feedback
 * ================================================================ */
export function openNotifications(router, onSeen) {
  store.set({ notifsSeen: true });
  if (onSeen) onSeen();
  const saved = !!store.get("planSaved");
  const go = (fn) => () => { sheet.close(); fn(); };
  const items = [
    saved ? { icon: "cloudRain", title: "Rain likely Saturday evening", sub: "An indoor plan is ready in Trips", onClick: go(() => router.go("trips")) } : null,
    { icon: "calendar", title: "Long weekend in 10 days", sub: "Fri 31 Oct – Sun 2 Nov · 0 leaves needed", onClick: go(() => openTripSheet(router, { when: "next" })) },
    { icon: "sparkles", title: "New hidden gem: Kanatal", sub: "7h from Delhi · quiet on weekends", onClick: go(() => router.go("gem", { id: "kanatal" })) },
  ].filter(Boolean);
  const sheet = openSheet({ title: "Notifications", closeButton: true, body: [el("div", { class: "share-list" }, items.map(sheetRow))] });
}

export function openNotifSettings() {
  const cur = { long: true, weather: true, gems: false, ...(store.get("notifs") || {}) };
  const rows = [["long", "Long weekends", "10 days before each one"], ["weather", "Weather changes", "Only for trips you’ve saved"], ["gems", "New hidden gems", "Once a week, on Thursday"]];
  openSheet({
    title: "Notifications",
    closeButton: true,
    body: [el("div", { class: "share-list" }, rows.map(([id, title, sub]) =>
      sheetRow({ icon: { long: "calendar", weather: "cloudRain", gems: "sparkles" }[id], title, sub, trailing: toggleSwitch(cur[id], { label: title, onChange: (on) => { cur[id] = on; store.set({ notifs: { ...cur } }); } }) })))],
  });
}

export function openSettings(router) {
  const go = (fn) => () => { sheet.close(); fn(); };
  const sheet = openSheet({
    title: "Settings",
    closeButton: true,
    body: [el("div", { class: "share-list" }, [
      sheetRow({ icon: "bell", title: "Notifications", sub: "Choose what we ping you about", onClick: go(openNotifSettings) }),
      sheetRow({ icon: "sliders", title: "Weekend preferences", sub: "Vibe, budget, who you travel with", onClick: go(() => openPreferences(router)) }),
      sheetRow({ icon: "replan", title: "Start over", sub: "Clear your answers and trips on this device", onClick: go(() => { store.reset(); router.go("welcome"); }) }),
    ])],
  });
}

export function openPreferences(router) {
  const v = { ...onboardingDefaults, ...(store.get("onboarding") || {}) };
  const sheet = openSheet({
    title: "Weekend preferences",
    closeButton: true,
    body: [
      sectionLabel("Who you travel with"),
      chipGroup(companyOptions, v.company, (x) => { v.company = x; }),
      sectionLabel("Your vibe, up to 3"),
      chipGroup(vibeOptions, v.vibes, (x) => { v.vibes = x; }, { multi: true, limit: VIBE_LIMIT }),
      sectionLabel("Budget per person"),
      chipGroup(budgetOptions, v.budget, (x) => { v.budget = x; }),
      sectionLabel("How you get there"),
      chipGroup(transportOptions, v.transport, (x) => { v.transport = x; }, { multi: true }),
      sectionLabel("How offbeat"),
      chipGroup(offbeatOptions, v.offbeat, (x) => { v.offbeat = x; }),
      button("Save preferences", { variant: "primary", full: true, onClick: () => {
        store.patchOnboarding(v);
        store.set({ trip: null }); // new defaults apply to the next trip
        sheet.close();
        router.replace("me", { toast: "Preferences saved" }, { direction: "none" });
      } }),
    ],
  });
}

export function openCity() {
  const sheet = openSheet({
    title: "Starting city",
    closeButton: true,
    body: [
      el("div", { class: "share-list" }, popularCities.map((c) => {
        const live = c.id === "delhi";
        const waiting = (store.get("cityWait") || []).includes(c.id);
        const b = live ? tag("Selected", { tone: "brand", icon: "check" }) : el("button", { class: "btn-small", text: waiting ? "We’ll tell you" : "Notify me" });
        if (!live) b.addEventListener("click", () => {
          store.set({ cityWait: [...new Set([...(store.get("cityWait") || []), c.id])] });
          b.textContent = "We’ll tell you";
          b.disabled = true;
        });
        if (waiting) b.disabled = true;
        return sheetRow({ icon: "mapPin", title: c.name, sub: live ? c.sub : `${c.sub} · opening soon`, trailing: b });
      })),
      infoBanner("We open a city only once its prices and timings are checked. Delhi NCR is live now."),
      button("Done", { variant: "primary", full: true, onClick: () => sheet.close() }),
    ],
  });
}

function starRow(onChange) {
  const stars = [1, 2, 3, 4, 5].map((n) => el("button", { class: "star", "aria-label": `${n} star${n > 1 ? "s" : ""}`, html: STAR, onClick: () => { stars.forEach((s, i) => s.classList.toggle("is-on", i < n)); onChange(n); } }));
  return el("div", { class: "stars", role: "group", "aria-label": "Rating" }, stars);
}
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.9 6.5 19.9l1.2-6.1L3.2 9.6l6.1-.8z"/></svg>';

export function openRate(title, onSaved) {
  let rating = 0;
  let liked = ["Stay"];
  const note = el("textarea", { class: "note", rows: "3", placeholder: "One tip for the next traveller (optional)", "aria-label": "Your tip" });
  const sheet = openSheet({
    title: "How was it?",
    closeButton: true,
    body: [
      el("p", { class: "t-body sheet__lead", text: title }),
      starRow((n) => { rating = n; send.disabled = false; }),
      sectionLabel("What was good"),
      chipGroup(["Stay", "Food", "Views", "Easy travel", "Not crowded"], liked, (x) => { liked = x; }, { multi: true }),
      note,
    ],
  });
  const send = button("Post review", { variant: "primary", full: true, onClick: () => { sheet.close(); onSaved(rating); } });
  send.disabled = true;
  sheet.el.querySelector(".sheet__body").append(send);
}

export function openFeedback() {
  const note = el("textarea", { class: "note", rows: "4", placeholder: "What confused you, or what’s missing?", "aria-label": "Your feedback" });
  const sheet = openSheet({
    title: "Help & feedback",
    closeButton: true,
    body: [
      chipGroup(["Something confused me", "I have an idea", "A price looks wrong"], "Something confused me", () => {}),
      note,
      button("Send feedback", { variant: "primary", full: true, onClick: () => {
        if (!note.value.trim()) { note.focus(); toast("Write a line first"); return; }
        sheet.close();
        toast("Thank you, we read every message", { icon: "checkCircle" });
      } }),
    ],
  });
}

/* ================================================================ *
 * Photos · idea details · draft
 * ================================================================ */
export function openGallery(name, photos) {
  const count = el("span", { class: "gallery__count", text: `1/${photos.length}` });
  const strip = el("div", { class: "gallery__strip" }, photos.map((src, i) => el("img", { src, alt: `${name}, photo ${i + 1}` })));
  strip.addEventListener("scroll", () => { count.textContent = `${Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth)) + 1}/${photos.length}`; }, { passive: true });
  const step = (d) => strip.scrollBy({ left: d * strip.clientWidth, behavior: "smooth" });
  openSheet({ title: `${name} photos`, closeButton: true, body: [
    el("div", { class: "gallery" }, [strip, count]),
    el("div", { class: "gallery__nav" }, [
      el("button", { class: "btn-small", text: "Previous", onClick: () => step(-1) }),
      el("button", { class: "btn-small", text: "Next", onClick: () => step(1) }),
    ]),
  ] });
}

export function openIdea(router, idea) {
  const sheet = openSheet({
    title: idea.name,
    closeButton: true,
    body: [
      el("span", { class: "idea__photo" }, [el("img", { src: idea.img, alt: "" })]),
      el("div", { class: "chip-row chip-row--wrap" }, [tag(idea.tag.label, { tone: idea.tag.tone, icon: idea.tag.icon })]),
      el("div", { class: "cost" }, idea.facts.map(([ic, label, val]) => el("div", { class: "cost__row" }, [icon(ic, "cost__ico"), el("span", { class: "cost__label", text: label }), el("span", { class: "cost__val", text: each(val) })]))),
      el("p", { class: "t-body", text: idea.why }),
      button(idea.long ? "Plan the long weekend" : "Plan this weekend", { variant: "primary", full: true, onClick: () => { sheet.close(); openTripSheet(router, { when: idea.long ? "next" : "this" }); } }),
    ],
  });
}

export function openDraft(onFinish) {
  let how = "Bus";
  const line = (title, sub) => sheetRow({ icon: "check", brand: true, title, sub });
  const sheet = openSheet({
    title: "Rishikesh · long weekend",
    closeButton: true,
    body: [
      el("p", { class: "t-body sheet__lead", text: "One thing left to choose" }),
      el("div", { class: "share-list" }, [line("Dates", "Fri 31 Oct – Sun 2 Nov · 0 leaves"), line("Stay", "Riverside homestay, Tapovan · 2 nights")]),
      sectionLabel("How do you want to get there?"),
      chipGroup([{ id: "Bus", label: "Bus · 6h · ₹700" }, { id: "Train", label: "Train · 5h · ₹550" }], how, (h) => { how = h; }),
      button("Finish this plan", { variant: "primary", full: true, onClick: () => { sheet.close(); onFinish(how); } }),
    ],
  });
}
