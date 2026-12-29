/* screens.js — each route is a factory returning a DOM node.
 * Flow 1 · Splash → Flow 2 · Onboarding (Welcome → City → About → Vibe → Budget)
 */

import {
  el,
  button,
  icon,
  toast,
  topAppBar,
  progressSteps,
  screenHeader,
  sectionLabel,
  chip,
  optionCard,
  vibeTile,
  cityRow,
  infoBanner,
  openSheet,
  stepper,
  dropdownChip,
  progressBar,
  bottomNav,
  appBar,
  tag,
  toggleSwitch,
} from "./components.js";
import { logoMark, logoWordmark, icons } from "./icons.js";
import {
  brand,
  splashTimeline,
  welcome,
  popularCities,
  getawayOptions,
  aboutHint,
  companyOptions,
  vibeOptions,
  VIBE_LIMIT,
  budgetOptions,
  budgetHint,
  transportOptions,
  offbeatOptions,
  home,
  planning,
  top3,
  comparePairs,
  placeDetailsLansdowne,
  placeDetails,
  groupShare,
  decide,
  weekendPlan,
  savedTrip,
  myTrips,
  gems,
  reelCheck,
  profilePage,
} from "./data.js";
import { store } from "./store.js";
import { plans, costSplits, LOCAL } from "./plans.js";
import {
  inr, getTrip, isSolo, whoLabel, crew, each, datesLine, perPerson, totalLine, budgetCheck,
  planId, planInfo, getPlan, savePlan, planCost, templateCost, startPlan, sortStops, isAfter,
  aiEdit, rainEdit, clearMarks,
} from "./trip.js";
import {
  openTripSheet, openVoice, openShare, openBreakdown, openPlanBreakdown, openMaps, openChangeSheet, openAddStop,
  swapOptions, optionList, openNotifications, openNotifSettings, openSettings, openPreferences, openCity, openRate,
  openFeedback, openGallery, openIdea, openDraft,
} from "./sheets.js";

/* ================================================================ *
 * 00 · Splash  (auto-advances to Welcome)
 * ================================================================ */
export function Splash(_params, router) {
  const screen = el("section", { class: "screen-splash", "aria-label": "untrail" });
  screen.append(
    el("div", { class: "splash__lockup" }, [
      el("div", { class: "splash__mark", html: logoMark }),
      el("div", { class: "splash__wordmark", html: logoWordmark }),
      el("p", { class: "splash__tagline", text: brand.tagline }),
    ])
  );

  const srLive = document.getElementById("sr-live");
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const toWelcome = () => router.replace("welcome", {}, { direction: "forward" });

  requestAnimationFrame(() =>
    requestAnimationFrame(() => screen.classList.add("is-playing"))
  );

  if (reduceMotion) {
    screen.classList.add("is-playing", "is-settled");
    if (srLive) srLive.textContent = `${brand.name}. ${brand.tagline}`;
    store.set({ hasSeenSplash: true });
    setTimeout(toWelcome, 650);
  } else {
    const t1 = setTimeout(() => {
      if (srLive) srLive.textContent = `${brand.name}. ${brand.tagline}`;
      store.set({ hasSeenSplash: true });
      screen.classList.add("is-settled");
    }, splashTimeline.settle);
    const t2 = setTimeout(toWelcome, splashTimeline.handoff);
    screen.addEventListener(
      "screen:destroy",
      () => {
        clearTimeout(t1);
        clearTimeout(t2);
      },
      { once: true }
    );
  }
  return screen;
}

/* Shared onboarding step shell: app bar + scroll content + sticky footer. */
function stepShell({ step, onBack, onSkip, content, footer }) {
  const screen = el("section", { class: "screen-onb" });
  screen.append(topAppBar({ onBack, onSkip }));
  const scroll = el("main", { class: "onb-scroll" });
  scroll.append(progressSteps(step));
  content.forEach((n) => scroll.append(n));
  screen.append(scroll);
  if (footer) {
    screen.append(el("div", { class: "onb-footer" }, [footer]));
  }
  return screen;
}

/* ================================================================ *
 * 01 · Welcome
 * ================================================================ */
export function Welcome(_params, router) {
  const screen = el("section", { class: "screen-welcome" });

  const header = el("header", { class: "welcome__brand" }, [
    el("span", { class: "logo-lockup", "aria-label": "untrail" }, [
      el("span", { class: "logo-lockup__mark", html: logoMark }),
      el("span", { class: "logo-lockup__word", html: logoWordmark }),
    ]),
  ]);

  const scroll = el("main", { class: "welcome__scroll" }, [
    el("div", { class: "welcome__hero" }, [
      el("img", { src: welcome.hero, alt: "A misty Himalayan hill town at sunrise" }),
    ]),
    el("h1", { class: "t-h1 welcome__title", text: welcome.heading }),
    el(
      "ul",
      { class: "welcome__list" },
      welcome.bullets.map((b) =>
        el("li", { class: "welcome__bullet" }, [
          el("span", { class: "welcome__check", "aria-hidden": "true", html: icons[b.icon] }),
          el("span", { text: b.text }),
        ])
      )
    ),
  ]);

  const footer = el("div", { class: "welcome__footer" }, [
    button("Get started", {
      variant: "primary",
      full: true,
      onClick: () => router.go("city"),
    }),
    el("button", {
      class: "link-btn",
      text: "I already have an account",
      onClick: () => openSaveSheet(router, { returning: true }),
    }),
  ]);

  screen.append(header, scroll, footer);
  return screen;
}

/* ================================================================ *
 * 02 · Starting city  (Step 1)
 * ================================================================ */
export function StartingCity(_params, router) {
  const onb = store.get("onboarding");

  const locateBtn = button("Use my current location", {
    variant: "primary",
    full: true,
    icon: "locate",
    onClick: () => {
      toast("Finding your location…");
      locateBtn.disabled = true;
      setTimeout(() => {
        store.patchOnboarding({ startCity: "Delhi NCR" });
        router.go("about");
      }, 900);
    },
  });

  const divider = el("div", { class: "or-divider" }, [
    el("span", { class: "or-divider__line" }),
    el("span", { class: "or-divider__text", text: "or type your city" }),
    el("span", { class: "or-divider__line" }),
  ]);

  const input = el("input", {
    class: "field__input",
    type: "text",
    placeholder: "Search city, e.g. Indore",
    "aria-label": "Search city",
    autocomplete: "off",
  });
  const field = el("div", { class: "field" }, [icon("search", "field__ico"), input]);

  const listLabel = el("p", { class: "t-overline list-label", text: "POPULAR STARTING POINTS" });
  const list = el("div", { class: "city-list" });
  const empty = el("p", { class: "t-body city-empty", text: "No cities match — try another name." });
  empty.hidden = true;

  const pick = (city) => {
    store.patchOnboarding({ startCity: "Delhi NCR" });
    if (city.id !== "delhi") {
      store.set({ cityWait: [...new Set([...(store.get("cityWait") || []), city.id])] });
      setTimeout(() => toast(`${city.name} opens soon — showing Delhi NCR trips for now`, { duration: 4000 }), 300);
    }
    router.go("about");
  };

  function renderList(q = "") {
    list.innerHTML = "";
    const needle = q.trim().toLowerCase();
    const rows = popularCities.filter(
      (c) => !needle || c.name.toLowerCase().includes(needle) || c.sub.toLowerCase().includes(needle)
    );
    if (rows.length === 0) {
      empty.hidden = false;
    } else {
      empty.hidden = true;
      rows.forEach((c) => list.append(cityRow({ name: c.name, sub: c.sub, onClick: () => pick(c) })));
    }
  }
  renderList();
  input.addEventListener("input", (e) => renderList(e.target.value));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const needle = input.value.trim().toLowerCase();
      const match = popularCities.find((c) => c.name.toLowerCase().includes(needle));
      if (match) pick(match);
    }
  });

  const footerNote = el("p", {
    class: "t-caption onb-note",
    text: "Location is only used to find trips near you. Change it anytime in Profile.",
  });

  return stepShell({
    step: 1,
    onBack: () => router.back(),
    content: [
      screenHeader(
        "Where do your trips usually start?",
        "We only suggest places you can reach and enjoy in a weekend from here."
      ),
      locateBtn,
      divider,
      field,
      listLabel,
      list,
      empty,
      footerNote,
    ],
    footer: null,
  });
}

/* ================================================================ *
 * 02b · About you  (Step 2)
 * ================================================================ */
export function AboutYou(_params, router) {
  const onb = store.get("onboarding");

  // "When can you usually get away?" — single select grid
  const grid = el("div", { class: "opt-grid" });
  let getaway = onb.getaway;
  const cards = getawayOptions.map((o) => {
    const card = optionCard({
      icon: o.icon,
      title: o.title,
      sub: o.sub,
      selected: getaway === o.id,
      onClick: () => {
        getaway = o.id;
        store.patchOnboarding({ getaway });
        refreshCards();
      },
    });
    card.dataset.id = o.id;
    return card;
  });
  function refreshCards() {
    cards.forEach((c) => {
      const sel = c.dataset.id === getaway;
      c.classList.toggle("is-selected", sel);
      c.setAttribute("aria-checked", sel ? "true" : "false");
      const existing = c.querySelector(".opt-card__badge");
      if (sel && !existing) {
        c.querySelector(".opt-card__top").append(el("span", { class: "opt-card__badge", html: icons.check }));
      } else if (!sel && existing) {
        existing.remove();
      }
    });
  }
  cards.forEach((c) => grid.append(c));

  // "Who do you usually go with?" — single select chips
  let company = onb.company;
  const chipRow = el("div", { class: "chip-row" });
  const companyChips = companyOptions.map((label) => {
    const c = chip(label, {
      selected: company === label,
      onClick: () => {
        company = label;
        store.patchOnboarding({ company });
        refreshChips();
      },
    });
    c.dataset.label = label;
    return c;
  });
  function refreshChips() {
    companyChips.forEach((c) => setChipSelected(c, c.dataset.label === company));
  }
  companyChips.forEach((c) => chipRow.append(c));

  return stepShell({
    step: 2,
    onBack: () => router.back(),
    onSkip: () => router.go("vibe"),
    content: [
      screenHeader("A bit about you", "Helps us suggest dates that actually work for you."),
      sectionLabel("When can you usually get away?"),
      grid,
      infoBanner(aboutHint),
      sectionLabel("Who do you usually go with?"),
      chipRow,
    ],
    footer: button("Continue", { variant: "primary", full: true, onClick: () => router.go("vibe") }),
  });
}

/* ================================================================ *
 * 03 · Weekend vibe  (Step 3)
 * ================================================================ */
export function WeekendVibe(_params, router) {
  const onb = store.get("onboarding");
  let selected = [...onb.vibes];

  const grid = el("div", { class: "vibe-grid" });
  const tiles = vibeOptions.map((o) => {
    const tile = vibeTile({
      label: o.label,
      img: o.img,
      selected: selected.includes(o.id),
      onClick: () => toggle(o.id),
    });
    tile.dataset.id = o.id;
    return tile;
  });
  tiles.forEach((t) => grid.append(t));

  function toggle(id) {
    const idx = selected.indexOf(id);
    if (idx >= 0) selected.splice(idx, 1);
    else {
      if (selected.length >= VIBE_LIMIT) {
        toast(`Choose up to ${VIBE_LIMIT}`);
        return;
      }
      selected.push(id);
    }
    store.patchOnboarding({ vibes: selected });
    refresh();
  }
  function refresh() {
    const limit = selected.length >= VIBE_LIMIT;
    tiles.forEach((t) => {
      const sel = selected.includes(t.dataset.id);
      t.classList.toggle("is-selected", sel);
      t.setAttribute("aria-checked", sel ? "true" : "false");
      const dis = limit && !sel;
      t.classList.toggle("is-disabled", dis);
      t.setAttribute("aria-disabled", dis ? "true" : "false");
      const photo = t.querySelector(".vibe__photo");
      const badge = t.querySelector(".vibe__badge");
      if (sel && !badge) photo.append(el("span", { class: "vibe__badge", html: icons.check }));
      else if (!sel && badge) badge.remove();
    });
  }
  refresh();

  return stepShell({
    step: 3,
    onBack: () => router.back(),
    content: [screenHeader("Pick your weekend vibe", "Choose up to 3."), grid],
    footer: button("Continue", {
      variant: "primary",
      full: true,
      onClick: () => {
        if (selected.length === 0) {
          toast("Pick at least one vibe");
          return;
        }
        router.go("budget");
      },
    }),
  });
}

/* ================================================================ *
 * 04 · Budget & trip style  (Step 4)
 * ================================================================ */
export function Budget(_params, router) {
  const onb = store.get("onboarding");

  // Budget — single select
  let budget = onb.budget;
  const budgetRow = el("div", { class: "chip-row chip-row--wrap" });
  const budgetChips = budgetOptions.map((label) => {
    const c = chip(label, {
      selected: budget === label,
      onClick: () => {
        budget = label;
        store.patchOnboarding({ budget });
        budgetChips.forEach((x) => setChipSelected(x, x.dataset.label === budget));
      },
    });
    c.dataset.label = label;
    return c;
  });
  budgetChips.forEach((c) => budgetRow.append(c));

  // Transport — multi select
  let transport = [...onb.transport];
  const transportRow = el("div", { class: "chip-row" });
  const transportChips = transportOptions.map((label) => {
    const c = chip(label, {
      selected: transport.includes(label),
      onClick: () => {
        const i = transport.indexOf(label);
        if (i >= 0) transport.splice(i, 1);
        else transport.push(label);
        store.patchOnboarding({ transport });
        setChipSelected(c, transport.includes(label));
      },
    });
    c.dataset.label = label;
    return c;
  });
  transportChips.forEach((c) => transportRow.append(c));

  // Offbeat — single select
  let offbeat = onb.offbeat;
  const offbeatRow = el("div", { class: "chip-row chip-row--wrap" });
  const offbeatChips = offbeatOptions.map((label) => {
    const c = chip(label, {
      selected: offbeat === label,
      onClick: () => {
        offbeat = label;
        store.patchOnboarding({ offbeat });
        offbeatChips.forEach((x) => setChipSelected(x, x.dataset.label === offbeat));
      },
    });
    c.dataset.label = label;
    return c;
  });
  offbeatChips.forEach((c) => offbeatRow.append(c));

  return stepShell({
    step: 4,
    onBack: () => router.back(),
    content: [
      screenHeader("Budget & trip style", "So we can show real costs, not guesses."),
      sectionLabel("Budget per person, for 2–3 days"),
      budgetRow,
      infoBanner(budgetHint),
      sectionLabel("How do you get there?"),
      transportRow,
      sectionLabel("How offbeat should we go?"),
      offbeatRow,
    ],
    footer: button("Show my weekends", {
      variant: "primary",
      full: true,
      onClick: () => {
        store.set({ onboardingComplete: true, trip: null });
        // Straight to Home; the optional "Save your answers" sheet slides up over it.
        router.go("home", { askSave: true });
      },
    }),
  });
}

/* 06 · Save your answers — optional bottom sheet that slides up over Home after onboarding */
function openSaveSheet(router, { returning = false } = {}) {
  const heading = returning ? "Welcome back" : "Save your answers";
  const doneMsg = returning ? "Signed in — good to see you again" : "Answers saved — welcome to untrail";
  const goHome = (msg) => {
    sheet.close();
    if (msg) store.set({ accountSaved: true });
    if (returning && msg) { router.go("home"); setTimeout(() => toast(msg, { icon: "checkCircle" }), 300); return; }
    if (msg) toast(msg);
  };

  const sheet = openSheet({ title: heading, body: [] });
  const titleEl = sheet.el.querySelector(".sheet__head h2");
  const bodyEl = sheet.el.querySelector(".sheet__body");
  let phone = "";

  /* ---- Step 1 · phone number with validation ---- */
  function showPhoneStep() {
    titleEl.textContent = heading;
    const input = el("input", {
      class: "phone-field__input",
      type: "tel",
      inputmode: "numeric",
      autocomplete: "tel-national",
      placeholder: "Mobile number",
      "aria-label": "Mobile number",
      "aria-describedby": "phone-hint phone-error",
      maxlength: "10",
      value: phone,
    });
    const field = el("div", { class: "phone-field" }, [
      el("button", { class: "phone-field__cc", "aria-label": "Country code +91", onClick: () => toast("Only Indian numbers right now") }, [
        el("span", { text: "+91" }),
        icon("chevronDown", "chip__chev"),
      ]),
      el("span", { class: "phone-field__divider" }),
      input,
    ]);
    const errText = el("span");
    const err = el("p", { class: "field-error", id: "phone-error", role: "alert", "aria-live": "polite" }, [
      icon("alert", "field-error__ico"),
      errText,
    ]);
    err.hidden = true;
    const hint = el("p", { class: "t-caption sheet__hint", id: "phone-hint", text: "We’ll send a 6-digit code by SMS. No spam." });

    const validate = (v) => {
      if (!v) return "Enter your mobile number";
      if (v.length < 10) return "Enter all 10 digits of your mobile number";
      if (!/^[6-9]/.test(v)) return "Indian mobile numbers start with 6, 7, 8 or 9";
      return "";
    };
    const setError = (msg) => {
      const on = !!msg;
      field.classList.toggle("is-error", on);
      input.setAttribute("aria-invalid", on ? "true" : "false");
      err.hidden = !on;
      hint.hidden = on;
      errText.textContent = msg;
    };
    let tried = false;
    input.addEventListener("input", () => {
      const digits = input.value.replace(/\D/g, "").slice(0, 10);
      if (digits !== input.value) input.value = digits;
      phone = digits;
      if (tried) setError(validate(digits)); // live-clear once they've tried
    });
    const submit = () => {
      tried = true;
      const msg = validate(phone);
      setError(msg);
      if (msg) { input.focus(); return; }
      showOtpStep();
    };
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });

    bodyEl.replaceChildren(
      el("p", { class: "t-body sheet__lead", text: returning ? "Sign in with your number to get your trips and saved places back." : "Keep your budget, picks and saved places for next time. Takes 10 seconds." }),
      field,
      err,
      hint,
      button("Get OTP", { variant: "primary", full: true, onClick: submit }),
      button("Continue with Google", { variant: "outline", full: true, onClick: () => goHome(returning ? doneMsg : "Signed in with Google") }),
      el("button", { class: "link-btn sheet__later", text: returning ? "Cancel" : "Maybe later", onClick: () => goHome() }),
      el("p", { class: "t-caption sheet__terms", text: "By continuing you agree to the Terms & Privacy Policy." })
    );
  }

  /* ---- Step 2 · OTP (prototype: any 6 digits verify) ---- */
  function showOtpStep() {
    titleEl.textContent = "Enter the 6-digit code";
    const pretty = `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
    const boxes = Array.from({ length: 6 }, (_, i) =>
      el("input", {
        class: "otp__box",
        type: "text",
        inputmode: "numeric",
        pattern: "[0-9]*", // iPhone number pad
        enterkeyhint: i === 5 ? "done" : "next",
        // no maxlength: SMS autofill / paste puts the whole code in one box — we spread it across all six
        autocomplete: i === 0 ? "one-time-code" : "off",
        "aria-label": `Digit ${i + 1} of 6`,
      })
    );
    const otp = el("div", { class: "otp", role: "group", "aria-label": "6-digit code" }, boxes);
    const verify = button("Verify", { variant: "primary", full: true, onClick: () => {
      if (code().length === 6) goHome(doneMsg);
    }});
    const code = () => boxes.map((b) => b.value).join("");
    const sync = () => {
      const done = code().length === 6;
      verify.disabled = !done;
      verify.classList.toggle("is-disabled", !done);
      boxes.forEach((b) => b.classList.toggle("is-filled", !!b.value));
    };
    const fill = (start, str) => {
      const ds = str.replace(/\D/g, "").split("");
      let i = start;
      ds.forEach((d) => { if (i < 6) boxes[i++].value = d; });
      boxes[Math.min(i, 5)].focus();
      sync();
      if (code().length === 6) setTimeout(() => verify.click(), 250); // auto-submit like SMS autofill
    };
    boxes.forEach((b, i) => {
      b.addEventListener("input", () => {
        const v = b.value.replace(/\D/g, "");
        if (v.length > 1) { b.value = ""; fill(i, v); return; }
        b.value = v;
        if (v && i < 5) boxes[i + 1].focus();
        sync();
        if (code().length === 6) setTimeout(() => verify.click(), 250);
      });
      b.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !b.value && i > 0) { boxes[i - 1].value = ""; boxes[i - 1].focus(); sync(); }
        if (e.key === "ArrowLeft" && i > 0) boxes[i - 1].focus();
        if (e.key === "ArrowRight" && i < 5) boxes[i + 1].focus();
      });
      b.addEventListener("paste", (e) => { e.preventDefault(); fill(i, (e.clipboardData || window.clipboardData).getData("text")); });
    });

    // Resend countdown
    const resend = el("button", { class: "otp-resend link-btn--sm", disabled: true });
    let left = 30;
    const tick = () => {
      if (left > 0) { resend.disabled = true; resend.textContent = `Resend code in 0:${String(left).padStart(2, "0")}`; }
      else { resend.disabled = false; resend.textContent = "Resend code"; }
    };
    tick();
    const timer = setInterval(() => { left--; tick(); if (left <= 0) clearInterval(timer); }, 1000);
    resend.addEventListener("click", () => { toast("New code sent"); left = 30; tick(); });

    bodyEl.replaceChildren(
      el("p", { class: "t-body sheet__lead" }, [
        el("span", { text: `Sent to ${pretty} · ` }),
        el("button", { class: "otp-sub__link", text: "Change number", onClick: () => { clearInterval(timer); showPhoneStep(); } }),
      ]),
      otp,
      el("p", { class: "t-caption", text: "Prototype: any 6 digits will work." }),
      verify,
      resend
    );
    sync();
    requestAnimationFrame(() => boxes[0].focus());
    toast(`Code sent to ${pretty} `);
  }

  showPhoneStep();
}

/* ================================================================ *
 * 07 · Home
 * ================================================================ */
export function Home(params, router) {
  if (params && params.askSave) {
    params.askSave = false; // show once; going back to Home later won't reopen it
    // Always offer it after onboarding (a prototype reviewer may have saved or skipped it on an earlier visit).
    setTimeout(() => openSaveSheet(router), 350);
  }
  const screen = el("section", { class: "screen-home", dataset: { sb: "home" } });
  // Figma "AI glow (decorative)" — the exact asset, behind the status bar, fixed while content scrolls
  // (Figma values are 35/35/25% opacity; raised to 60/60/40% to read as vividly as in Figma on screen.)
  screen.append(el("img", { class: "home__glow", src: "home-glow.svg?v=2", alt: "", "aria-hidden": "true" }));

  // Top location row
  const locRow = el("div", { class: "home__top" }, [
    el("button", { class: "home__loc", onClick: () => openCity() }, [
      icon("mapPin", "home__loc-pin"),
      el("span", { class: "home__loc-name", text: home.location }),
      icon("chevronDown", "home__loc-chev"),
    ]),
    bell(router),
  ]);

  const greeting = el("div", { class: "home__greet" }, [
    el("p", { class: "t-body", text: home.greeting }),
    el("h1", { class: "t-h1", text: home.title }),
  ]);

  // AI composer card
  const vibeNames = (store.get("onboarding").vibes || []).map((v) => (vibeOptions.find((o) => o.id === v) || { label: "" }).label.split(" ")[0]).filter(Boolean);
  const prefChips = el("div", { class: "chip-row chip-row--wrap" }, [
    ...[getTrip().when.chip, whoLabel(), each(`${getTrip().budget} each`)].map((label) => dropdownChip(label, { onClick: () => openTripSheet(router) })),
    dropdownChip(vibeNames.slice(0, 2).join(" · ") || "Your vibe", { onClick: () => openPreferences(router) }),
  ]);
  const promptBox = el("textarea", { class: "composer__input", rows: "2", placeholder: home.composerPlaceholder, "aria-label": home.composerPlaceholder });
  const micBtn = el("button", { class: "composer__mic", "aria-label": "Speak", html: icons.mic });
  const syncPrompt = () => {
    const on = !!promptBox.value.trim();
    micBtn.classList.toggle("is-send", on);
    micBtn.setAttribute("aria-label", on ? "Send" : "Speak");
    micBtn.innerHTML = on ? icons.arrowLeft : icons.mic;
  };
  const sendPrompt = () => {
    const text = promptBox.value.trim();
    if (/instagram\.com/i.test(text)) router.go("reel", { link: text });
    else openTripSheet(router, { when: /long weekend/i.test(text) ? "next" : undefined });
  };
  promptBox.addEventListener("input", syncPrompt);
  promptBox.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendPrompt(); } });
  micBtn.addEventListener("click", () => {
    if (promptBox.value.trim()) return sendPrompt();
    openVoice({ title: "Tell us your weekend", hint: "Say what kind of trip you want", phrases: ["a quiet hill town with good cafés", "somewhere green for the long weekend"], onDone: (said) => { promptBox.value = said; syncPrompt(); setTimeout(sendPrompt, 700); } });
  });
  const composer = el("div", { class: "composer" }, [
    el("div", { class: "composer__prompt" }, [icon("sparkles", "composer__spark"), promptBox, micBtn]),
    el("div", { class: "composer__prefs" }, [
      el("p", { class: "t-caption", text: "Using your preferences" }),
      prefChips,
    ]),
    button("Plan it for me", { variant: "primary", full: true, icon: "sparkles", onClick: () => openTripSheet(router) }),
  ]);

  // Try asking
  const tryAsking = el("div", { class: "home__section" }, [
    el("p", { class: "home__eyebrow", text: "Try asking" }),
    el("div", { class: "hscroll" },
      home.tryAsking.map((label) =>
        el("button", { class: "chip chip--prompt", onClick: () => (label === "Check a reel" ? router.go("reel") : openTripSheet(router, { when: /Long weekend/.test(label) ? "next" : undefined })) }, [
          icon("sparkle", "chip__spark"),
          el("span", { text: label }),
        ])
      )
    ),
  ]);

  // Hidden gems
  const gems = el("div", { class: "home__section" }, [
    sectionRow("Hidden gems near you", "From real traveller reels this week", () => router.go("explore")),
    el("div", { class: "hscroll" },
      home.gems.map((g) =>
        el("button", { class: "gem-card", onClick: () => router.go("gem", { id: g.id }) }, [
          el("span", { class: "gem-card__photo" }, [
            el("img", { src: g.img, alt: g.name }),
            el("span", { class: "gem-card__scrim" }),
            el("span", { class: "gem-card__top" }, [
              el("span", { class: "tag-onphoto" }, [icon("sparkle", "tag__spark"), el("span", { text: "Hidden gem" })]),
              icon("play", "gem-card__play"),
            ]),
            el("span", { class: "gem-card__text" }, [
              el("span", { class: "gem-card__name", text: g.name }),
              el("span", { class: "gem-card__meta", text: each(g.meta) }),
            ]),
          ]),
        ])
      )
    ),
  ]);

  // Nudge card
  const nudge = el("div", { class: "nudge" }, [
    el("span", { class: "nudge__tile", html: icons.calendar }),
    el("div", { class: "nudge__text" }, [
      el("p", { class: "nudge__title", text: home.nudge.title }),
      el("p", { class: "nudge__sub", text: home.nudge.sub }),
    ]),
    el("button", { class: "btn-small", text: "Plan it", onClick: () => openTripSheet(router, { when: "next" }) }),
  ]);

  // Picks for you
  const picks = el("div", { class: "home__section" }, [
    sectionRow("Picks for you this weekend", null, () => router.go("top3")),
    el("div", { class: "hscroll" },
      home.picks.map((p) =>
        el("button", { class: "pick-card", onClick: () => (p.gem ? router.go("gem", { id: p.id }) : openPlace(router, p.id)) }, [
          el("span", { class: "pick-card__photo" }, [
            el("img", { src: p.img, alt: p.name }),
            el("span", { class: "tag-weather" }, [icon(p.icon || "sun", "tag__sun"), el("span", { text: p.weather })]),
          ]),
          el("span", { class: "pick-card__name", text: p.name }),
          el("span", { class: "pick-card__meta", text: p.meta }),
        ])
      )
    ),
  ]);

  const scroll = el("main", { class: "home__scroll" }, [
    locRow, greeting, composer, tryAsking, gems, nudge, picks,
  ]);
  solidStatusOnScroll(scroll);

  const nav = bottomNav(home.tabs, "home", (t) => goTab(router, t));

  screen.append(scroll, nav);
  return screen;
}

function sectionRow(title, sub, onSeeAll) {
  const head = el("div", { class: "section-heading" }, [
    el("div", { class: "section-heading__row" }, [
      el("p", { class: "t-title-lg", text: title }),
      onSeeAll ? el("button", { class: "link-btn link-btn--sm", text: "See all", onClick: onSeeAll }) : null,
    ]),
    sub ? el("p", { class: "t-caption", text: sub }) : null,
  ]);
  return head;
}

/* 08 · Trip details — bottom sheet over Home */

/* ================================================================ *
 * 09 · Planning (live)
 * ================================================================ */
export function Planning(_params, router) {
  const screen = el("section", { class: "screen-bar screen-planning" });
  screen.append(topAppBar({ onBack: () => router.back() }));

  const pct = el("span", { class: "planning__pct", text: "0%" });
  const statusLine = el("p", { class: "planning__status t-body", text: "Starting…" });
  const bar = progressBar(0);

  const stepEls = planning.steps.map((label, i) =>
    el("div", { class: "pstep", dataset: { i } }, [
      el("span", { class: "pstep__mark" }, [el("span", { class: "pstep__spinner" })]),
      el("p", { class: "pstep__label", text: label }),
    ])
  );

  const body = el("main", { class: "planning__body" }, [
    el("div", { class: "planning__hero" }, [
      el("span", { class: "planning__glyph", html: icons.sparkles }),
      el("h1", { class: "t-h1 planning__title", text: planning.title }),
      el("p", { class: "planning__sub t-body", text: each(`Delhi · ${datesLine()} · ${getTrip().budget} each`) }),
    ]),
    el("div", { class: "planning__progress" }, [
      bar.el,
      el("div", { class: "planning__meta" }, [statusLine, pct]),
    ]),
    el("div", { class: "planning__steps" }, stepEls),
    el("p", { class: "planning__foot t-caption", text: planning.footer }),
  ]);
  screen.append(body);

  // Animated timeline
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let progress = 8;
  const marks = [
    { at: 40, step: 0, status: "Checking routes…" },
    { at: 72, step: 1, status: "Checking weather…" },
    { at: 92, step: 2, status: "Almost there — about 5 seconds left" },
  ];
  const completeStep = (i) => {
    const s = stepEls[i];
    if (s) { s.classList.add("is-done"); s.querySelector(".pstep__mark").innerHTML = icons.check; }
  };
  const activateStep = (i) => stepEls[i] && stepEls[i].classList.add("is-active");

  activateStep(0);
  bar.set(progress);

  let timer = null;
  const finish = () => {
    bar.set(100); pct.textContent = "100%";
    statusLine.textContent = "Done";
    completeStep(0); completeStep(1); completeStep(2);
    setTimeout(() => router.replace("top3", {}, { direction: "forward" }), 600);
  };

  if (reduce) {
    finish();
  } else {
    const start = Date.now();
    const DUR = 4200;
    timer = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / DUR);
      progress = Math.round(8 + t * 92);
      bar.set(progress);
      pct.textContent = progress + "%";
      marks.forEach((m) => {
        if (progress >= m.at && !m.fired) {
          m.fired = true;
          if (m.step > 0) completeStep(m.step - 1);
          activateStep(m.step);
          statusLine.textContent = m.status;
        }
      });
      if (t >= 1) { clearInterval(timer); timer = null; finish(); }
    }, 60);
    screen.addEventListener("screen:destroy", () => timer && clearInterval(timer), { once: true });
  }

  return screen;
}

/* ================================================================ *
 * 10 · Your top 3
 * ================================================================ */
export function Top3(_params, router) {
  const screen = el("section", { class: "screen-bar" });
  const placeLine = (p) => `${p.name}: ${each(p.transport.text)}`;
  screen.append(
    appBar("3 weekends for you", {
      onBack: () => router.back(),
      actions: [{ icon: "share", label: "Share", onClick: () => openShare({ title: "Share these picks", heading: "3 weekends that fit", lines: top3.places.map(placeLine) }) }],
    })
  );

  let selected = ["kasauli", "lansdowne"]; // preselected for compare
  let sort = null;

  const footerCaption = el("p", { class: "t-caption top3__cmp" });
  // Compare the two you picked, in Top-3 order (e.g. "kasauli|chakrata")
  const pair = () => top3.places.map((p) => p.id).filter((id) => selected.includes(id)).join("|");
  const compareBtn = button("", { variant: "primary", onClick: () => router.go("compare", { pair: pair() }) });
  const syncFooter = () => {
    const names = top3.places.filter((p) => selected.includes(p.id)).map((p) => p.name);
    footerCaption.textContent = names.length === 2 ? `Comparing ${names[0]} and ${names[1]}` : "Pick two to compare";
    compareBtn.querySelector("span").textContent = `Compare (${selected.length})`;
    compareBtn.disabled = selected.length !== 2;
    if (askBtn) askBtn.disabled = selected.length !== 2;
  };

  const cards = top3.places.map((p) => {
    const checkBadge = el("span", { class: "result__check", html: icons.check });
    const photo = el("button", { class: "result__photo", "aria-label": `Toggle ${p.name} for compare` }, [
      el("img", { src: p.img, alt: p.name }),
      checkBadge,
    ]);
    const toggleSel = () => {
      const i = selected.indexOf(p.id);
      if (i >= 0) selected.splice(i, 1);
      else {
        if (selected.length >= 2) { toast("Compare up to 2 — tap one to swap"); return; }
        selected.push(p.id);
      }
      card.classList.toggle("is-selected", selected.includes(p.id));
      syncFooter();
    };
    photo.addEventListener("click", toggleSel);

    const fit = budgetCheck(templateCost(p.id));
    const card = el("article", { class: `result${selected.includes(p.id) ? " is-selected" : ""}` }, [
      photo,
      el("div", { class: "result__body" }, [
        el("div", { class: "result__head" }, [
          el("h2", { class: "result__name", text: p.name }),
          tag(p.badge.label, p.badge),
        ]),
        el("p", { class: "result__line" }, [icon(p.transport.icon, "result__ico"), el("span", { text: each(p.transport.text) })]),
        el("p", { class: "result__line" }, [icon(p.weather.icon, "result__ico"), el("span", { text: p.weather.text })]),
        el("p", { class: "result__note" }, [icon(fit.ok ? "check" : "alert", "result__notecheck"), el("span", { text: p.note.replace("{budget}", fit.ok ? `fits ${getTrip().budget}` : fit.text) })]),
        el("div", { class: "result__actions" }, [
          button("View plan", { variant: "outline", onClick: () => openPlace(router, p.id) }),
        ]),
      ]),
    ]);
    card.dataset.id = p.id;
    return card;
  });

  const statusText = el("span", { class: "t-body", text: top3.statusNote });
  const list = el("div", { class: "top3__list" }, cards);
  const chips = top3.filters.map((f) => {
    const c = el("button", { class: "chip chip--filter", "aria-pressed": "false", onClick: () => {
      sort = sort === f.label ? null : f.label;
      chips.forEach((x, i) => {
        const on = top3.filters[i].label === sort;
        x.classList.toggle("is-selected", on);
        x.setAttribute("aria-pressed", on ? "true" : "false");
        x.querySelector(".chip__plus").textContent = on ? "✓" : "+";
      });
      const order = sort ? f.order : top3.places.map((p) => p.id);
      list.classList.remove("is-resorted");
      void list.offsetWidth;
      list.append(...order.map((id) => cards.find((x) => x.dataset.id === id)));
      list.classList.add("is-resorted");
      statusText.textContent = sort ? f.note : top3.statusNote;
      list.closest("main").scrollTo({ top: 0, behavior: "smooth" });
    } }, [
      el("span", { class: "chip__plus", text: "+" }),
      el("span", { text: f.label }),
    ]);
    return c;
  });

  const scroll = el("main", { class: "bar-scroll" }, [
    el("div", { class: "top3__status" }, [
      el("span", { class: "top3__statusdot", html: icons.check }),
      statusText,
    ]),
    el("div", { class: "chip-row chip-row--wrap" }, chips),
    list,
  ]);

  // Travelling solo: nobody to ask, so only Compare
  const askBtn = isSolo() ? null : button(`Ask my ${crew()}`, { variant: "outline", onClick: () => openGroupSheet(router, pair()) });
  const footer = el("div", { class: "onb-footer top3__footer" }, [
    footerCaption,
    el("div", { class: "top3__btns" }, [askBtn, compareBtn]),
  ]);

  syncFooter();
  screen.append(scroll, footer);
  return screen;
}

/* ================================================================ *
 * 11 · Compare
 * ================================================================ */
/* Chakrata is a hidden gem → its gem page; Kasauli/Lansdowne → their Place details. */
function openPlace(router, id, pair) {
  if (id === "chakrata") router.go("gem", { id, picked: true, pair });
  else router.go("place", { id, pair });
}

/* After choosing a place: solo goes straight to the plan, everyone else asks their people first. */
function proceed(router, id, pair) {
  if (isSolo()) {
    startPlan(id);
    router.go("plan");
  } else openGroupSheet(router, pair || (id === "kasauli" ? "kasauli|lansdowne" : id === "lansdowne" ? "kasauli|lansdowne" : "kasauli|chakrata"), id);
}
const proceedLabel = () => (isSolo() ? "Make my plan" : "Save & share");

export function Compare(params, router) {
  const pairId = comparePairs[(params && params.pair) || ""] ? params.pair : "kasauli|lansdowne";
  const compareData = comparePairs[pairId];
  const screen = el("section", { class: "screen-bar" });
  let pick = compareData.a.id;

  screen.append(
    appBar(`${compareData.a.name} vs ${compareData.b.name}`, {
      onBack: () => router.back(),
      actions: [{ icon: "share", label: "Share", onClick: () => openShare({ title: "Share this comparison", heading: `${compareData.a.name} or ${compareData.b.name}?`, lines: compareData.rows.slice(0, 3).map((r) => `${each(r.label)}: ${r.a} vs ${r.b}`) }) }],
    })
  );

  const makeCard = (place) => {
    const card = el("button", { class: `cmp-card${pick === place.id ? " is-selected" : ""}`, dataset: { id: place.id } }, [
      el("span", { class: "cmp-card__photo" }, [
        el("img", { src: place.img, alt: place.name }),
        el("span", { class: "cmp-card__check", html: icons.check }),
      ]),
      el("span", { class: "cmp-card__name", text: place.name }),
      tag(place.badge.label, place.badge),
    ]);
    card.addEventListener("click", () => {
      pick = place.id;
      [cardA, cardB].forEach((c) => c.classList.toggle("is-selected", c.dataset.id === pick));
      pickBtn.querySelector("span").textContent = `Pick ${pick === compareData.a.id ? compareData.a.name : compareData.b.name}`;
    });
    return card;
  };
  const cardA = makeCard(compareData.a);
  const cardB = makeCard(compareData.b);

  const table = el("div", { class: "cmp-table" },
    compareData.rows.map((r) =>
      el("div", { class: "cmp-row" }, [
        el("span", { class: "cmp-row__label", text: each(r.label) }),
        el("span", { class: `cmp-row__val${r.win === "a" ? " is-win" : ""}` }, winCell(r.a, r.win === "a")),
        el("span", { class: `cmp-row__val${r.win === "b" ? " is-win" : ""}` }, winCell(r.b, r.win === "b")),
      ])
    )
  );

  const take = el("div", { class: "our-take" }, [
    el("div", { class: "our-take__head" }, [icon("sparkles", "our-take__spark"), el("span", { class: "t-overline our-take__label", text: "OUR TAKE" })]),
    el("p", { class: "our-take__body", text: compareData.take }),
  ]);

  const pickBtn = button(`Pick ${compareData.a.name}`, { variant: "primary", onClick: () => openPlace(router, pick, pairId) });

  const scroll = el("main", { class: "bar-scroll cmp-scroll" }, [
    el("p", { class: "t-caption cmp-hint", text: "Tap the one you prefer" }),
    el("div", { class: "cmp-cards" }, [cardA, cardB]),
    table,
    take,
  ]);

  const footer = el("div", { class: "onb-footer top3__btns" }, [
    isSolo() ? null : button(`Ask my ${crew()}`, { variant: "outline", onClick: () => openGroupSheet(router, pairId) }),
    pickBtn,
  ]);

  screen.append(scroll, footer);
  return screen;
}
function winCell(text, win) {
  return win ? [icon("checkCircle", "cmp-row__wincheck"), el("span", { text })] : [el("span", { text })];
}

/* ================================================================ *
 * 12 · Place details
 * ================================================================ */
export function PlaceDetails(params, router) {
  const d = params && params.id === "lansdowne" ? placeDetailsLansdowne : placeDetails;
  const name = d.name;
  const cost = templateCost(d.id);
  const short = plans[d.id].name;
  let hearted = getIdeaIds().includes(d.id);
  const heart = el("button", { class: `icon-btn icon-btn--float${hearted ? " is-saved" : ""}`, "aria-label": "Save to ideas", "aria-pressed": hearted ? "true" : "false", html: hearted ? icons.heartFilled : icons.heart });
  heart.addEventListener("click", () => {
    hearted = !hearted;
    setIdeaSaved(d.id, hearted);
    heart.innerHTML = hearted ? icons.heartFilled : icons.heart;
    heart.classList.toggle("is-saved", hearted);
    heart.setAttribute("aria-pressed", hearted ? "true" : "false");
    toast(hearted ? `${short} saved to your trip ideas` : `${short} removed from your trip ideas`, { icon: hearted ? "heartFilled" : "heart" });
  });
  const fit = budgetCheck(cost);

  const screen = el("section", { class: "screen-bar screen-place screen-place--bleed", dataset: { sb: "photo" } });

  // Floating app bar over the hero
  const floatBar = el("div", { class: "place__floatbar" }, [
    el("button", { class: "icon-btn icon-btn--float", "aria-label": "Back", html: icons.arrowLeft, onClick: () => router.back() }),
    el("div", { class: "place__floatactions" }, [
      el("button", { class: "icon-btn icon-btn--float", "aria-label": "Share", html: icons.share, onClick: () => openShare({ title: `Share ${plans[d.id].name}`, heading: `${plans[d.id].name} this weekend?`, lines: [d.distance, `${each(`${inr(cost)} each`)} for bus, stay and food`] }) }),
      heart,
    ]),
  ]);

  // Hero carousel
  const total = d.slides.length;
  const carousel = el("div", { class: "place__carousel", "aria-label": `${name} photos`, role: "region" },
    d.slides.map((src, i) =>
      el("div", { class: "place__slide", "aria-hidden": i === 0 ? null : "true" }, [
        el("img", { src, alt: `${name} — photo ${i + 1}` }),
        el("span", { class: "place__scrim" }),
        el("div", { class: "place__herotext" }, [
          tag(d.tag.label, { tone: "onphoto", icon: d.tag.icon }),
          el(i === 0 ? "h1" : "p", { class: "place__title", text: name }),
        ]),
      ])
    )
  );

  // Single overlay: page dots (bottom-centre) + "n/4" counter (bottom-right)
  const counter = el("span", { class: "place__counter", text: `1/${total}`, "aria-live": "polite" });
  const dots = d.slides.map((_, i) =>
    el("button", {
      class: `place__dot${i === 0 ? " is-active" : ""}`,
      "aria-label": `Photo ${i + 1} of ${total}`,
      onClick: () => carousel.scrollTo({ left: i * carousel.clientWidth, behavior: "smooth" }),
    })
  );
  const setActive = (idx) => {
    dots.forEach((dt, i) => dt.classList.toggle("is-active", i === idx));
    counter.textContent = `${idx + 1}/${total}`;
  };
  let raf = 0;
  carousel.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const idx = Math.round(carousel.scrollLeft / Math.max(1, carousel.clientWidth));
      setActive(Math.min(total - 1, Math.max(0, idx)));
    });
  }, { passive: true });

  const slides = el("div", { class: "place__hero" }, [
    carousel,
    counter,
    el("div", { class: "place__dots" }, dots),
  ]);

  const reasons = el("div", { class: "place__reasons" },
    d.reasons.map((r) => (r.budget ? { title: fit.ok ? `Fits your ${getTrip().budget} budget` : fit.text, sub: each(r.sub), off: !fit.ok } : { ...r, sub: each(r.sub) })).map((r) =>
      el("div", { class: "reason" }, [
        el("span", { class: "reason__mark", html: r.off ? icons.alert : icons.check }),
        el("div", { class: "reason__text" }, [
          el("p", { class: "reason__title", text: r.title }),
          el("p", { class: "reason__sub", text: r.sub }),
        ]),
      ])
    )
  );

  const review = el("div", { class: "review" }, [
    el("div", { class: "review__head" }, [
      el("span", { class: "review__avatar", text: d.review.initials }),
      el("span", { class: "review__handle", text: d.review.handle }),
      tag("Verified trip", { tone: "success", icon: "check" }),
    ]),
    el("p", { class: "review__quote", text: d.review.quote }),
    el("p", { class: "review__meta", text: d.review.meta }),
  ]);

  const routeMap = el("div", { class: "routemap" }, [
    el("div", { class: "routemap__map", html: mapArt() }, [
      el("span", { class: "routemap__pill routemap__from", text: d.route.from }),
      el("span", { class: "routemap__pill routemap__to", text: d.route.to }),
    ]),
    el("div", { class: "routemap__info" }, [
      el("div", { class: "routemap__text" }, [
        el("p", { class: "routemap__dist", text: d.route.distance }),
        el("p", { class: "routemap__via", text: d.route.via }),
      ]),
      el("button", { class: "btn-small btn-small--ico", onClick: () => openMaps(d.name) }, [
        icon("external", "btn-small__ico"),
        el("span", { text: "Open in Maps" }),
      ]),
    ]),
  ]);

  const transport = el("div", { class: "place__transport" },
    d.transport.map((t) =>
      el("div", { class: "trow" }, [
        el("span", { class: "trow__tile", html: icons[t.icon] }),
        el("div", { class: "trow__text" }, [
          el("p", { class: "trow__title", text: t.title }),
          el("p", { class: "trow__sub", text: t.sub }),
        ]),
        el("span", { class: "trow__price", text: t.price }),
      ])
    )
  );

  const stay = el("div", { class: "stay-card" }, [
    el("span", { class: "stay-card__photo" }, [el("img", { src: d.stay.img, alt: d.stay.name })]),
    el("div", { class: "stay-card__text" }, [
      el("p", { class: "stay-card__name", text: d.stay.name }),
      el("p", { class: "stay-card__sub", text: d.stay.sub }),
      el("p", { class: "stay-card__price" }, [
        el("span", { class: "stay-card__amt", text: isSolo() ? inr(plans[d.id].stays[0].cost / 2) : d.stay.price }),
        el("span", { class: "stay-card__psub", text: isSolo() ? " / night · single room" : " / night · room for 2" }),
      ]),
    ]),
  ]);

  const scroll = el("main", { class: "place__scroll" }, [
    slides,
    el("div", { class: "place__body" }, [
      el("p", { class: "place__dist" }, [icon("mapPin", "place__distpin"), el("span", { text: d.distance })]),
      el("h2", { class: "t-title-lg", text: "Why it fits you" }),
      reasons,
      review,
      el("h2", { class: "t-title-lg", text: "How to get there" }),
      routeMap,
      transport,
      el("h2", { class: "t-title-lg", text: "Where to stay" }),
      stay,
    ]),
  ]);

  const footer = el("div", { class: "place__footer" }, [
    el("div", { class: "place__price" }, [
      el("p", { class: "place__priceamt", text: perPerson(cost) }),
      el("button", { class: "place__pricesub-btn", text: totalLine(cost), onClick: () => openPlanBreakdown(plans[d.id].days) }),
    ]),
    button(proceedLabel(), { variant: "primary", onClick: () => proceed(router, d.id, params && params.pair) }),
  ]);

  solidStatusOnScroll(scroll, 250); // past the hero photo
  screen.append(floatBar, scroll, footer);
  return screen;
}

/* Lightweight illustrative route map (no asset). */
function mapArt() {
  return `<svg viewBox="0 0 370 150" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="370" height="150" fill="#f4f6f5"/>
    <path d="M0 0H370V38C300 52 230 30 160 44C100 56 50 40 0 50Z" fill="#e3efe9"/>
    <path d="M-10 84C60 70 120 92 190 82C260 72 310 88 380 76" stroke="#d6e8f0" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M70 160 L128 64 L170 -10" stroke="#e1e6e3" stroke-width="4" fill="none"/>
    <path d="M-10 118 L150 106 L230 130 L380 112" stroke="#e1e6e3" stroke-width="4" fill="none"/>
    <path d="M250 160 L275 70 L340 -10" stroke="#e1e6e3" stroke-width="3" fill="none"/>
    <path d="M58 116 C 110 110, 140 90, 190 82 S 270 64, 304 34" stroke="#0f6e5c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="116" r="6" fill="#fff" stroke="#0f6e5c" stroke-width="3"/>
    <path d="M311 23c0 8-9 15-9 15s-9-7-9-15a9 9 0 0 1 18 0Z" fill="#faae25"/>
    <circle cx="302" cy="23" r="3" fill="#fff"/>
  </svg>`;
}

/* 13 · Ask your group — bottom sheet */
function openGroupSheet(router, pair = "kasauli|lansdowne", lead) {
  const [a, b] = pair.split("|").map((id) => ({ id, ...plans[id] }));
  const who = crew();
  const opts = { cost: true, replyby: true };
  const line = (tagName, p) => `${tagName}) ${p.name} — ${opts.cost ? `${inr(templateCost(p.id))} each · ` : ""}${p.hours} · ${p.weather}`;
  const text = el("div", { class: "msg-preview__lines" });
  const draw = () => text.replaceChildren(
    ...[line("A", a), line("B", b), opts.replyby ? "Reply by tonight, 9 pm" : null].filter(Boolean).map((l) => el("p", { class: "msg-preview__line", text: l }))
  );
  draw();
  const preview = el("div", { class: "msg-preview" }, [
    el("p", { class: "t-overline msg-preview__label", text: "MESSAGE PREVIEW" }),
    el("p", { class: "msg-preview__heading", text: "Weekend plan · reply A or B" }),
    text,
    el("p", { class: "msg-preview__link" }, [icon("link", "msg-preview__linkico"), el("span", { text: `See both plans: ${groupShare.preview.link}` })]),
  ]);

  const toggles = el("div", { class: "sheet-toggles" },
    groupShare.toggles.map((t) =>
      el("div", { class: "toggle-row" }, [
        el("span", { class: "toggle-row__label", text: t.label }),
        toggleSwitch(t.on, { label: t.label, onChange: (on) => { opts[t.id] = on; draw(); } }),
      ])
    )
  );
  const done = (msg, ic) => { store.set({ asked: pair }); sheet.close(); router.go("decide", { pair, lead }); setTimeout(() => toast(msg, { icon: ic }), 300); };

  const sheet = openSheet({
    title: `Ask your ${who} on WhatsApp`,
    closeButton: true,
    body: [
      el("p", { class: "t-body sheet__lead", text: `We write the message for you. ${who === "partner" ? "They" : "Everyone"} can just reply in the chat — no app or login needed.` }),
      preview,
      toggles,
      button("Open WhatsApp", { variant: "primary", full: true, icon: "share", onClick: () => done(`Sent to your ${who} on WhatsApp`, "checkCircle") }),
      button("Copy message", { variant: "outline", full: true, onClick: () => done("Message copied", "copy") }),
    ],
  });
}

/* ================================================================ *
 * 14 · Did your group decide?
 * ================================================================ */
export function Decide(params, router) {
  const pair = (params && params.pair) || store.get("asked") || "kasauli|lansdowne";
  const [a, b] = pair.split("|");
  const who = crew();
  const screen = el("section", { class: "screen-bar" });
  screen.append(appBar("Your weekend", { onBack: () => router.back() }));

  const votes = {
    partner: ["Your partner replied A", "Your other option"],
    family: ["Maa and Papa replied A", "Your sister’s pick"],
    group: ["Riya and Kabir voted A", "Neha’s pick"],
  }[who];
  const list = [
    { id: a, name: plans[a].name, sub: votes[0] },
    { id: b, name: plans[b].name, sub: votes[1] },
    { id: "undecided", name: "Not decided yet", sub: `Remind your ${who} instead` },
  ];
  let pick = a;
  const cta = button("", { variant: "primary", full: true, onClick: () => {
    if (pick === "undecided") { toast(`Reminder sent to your ${who}`, { icon: "checkCircle" }); return; }
    startPlan(pick);
    router.go("plan");
  }});
  const syncCta = () => {
    cta.querySelector("span").textContent = pick === "undecided" ? `Remind your ${who}` : `We picked ${plans[pick].name}`;
  };

  const options = list.map((o) => {
    const row = el("button", {
      class: `radio-opt${pick === o.id ? " is-selected" : ""}`,
      role: "radio",
      "aria-checked": pick === o.id ? "true" : "false",
      dataset: { id: o.id },
    }, [
      el("span", { class: "radio-opt__dot" }),
      el("span", { class: "radio-opt__text" }, [
        el("span", { class: "radio-opt__name", text: o.name }),
        el("span", { class: "radio-opt__sub", text: o.sub }),
      ]),
    ]);
    row.addEventListener("click", () => {
      pick = o.id;
      options.forEach((r) => {
        const sel = r.dataset.id === pick;
        r.classList.toggle("is-selected", sel);
        r.setAttribute("aria-checked", sel ? "true" : "false");
      });
      syncCta();
    });
    return row;
  });

  const scroll = el("main", { class: "bar-scroll" }, [
    screenHeader(`Did your ${who} decide?`, decide.body),
    el("div", { class: "radio-list" }, options),
    infoBanner(decide.hint),
  ]);

  syncCta();
  screen.append(scroll, el("div", { class: "onb-footer" }, [cta]));
  return screen;
}

/* ================================================================ *
 * Flow 5 · The plan, swaps & your trips
 * ================================================================ */

/* Plan state lives in the store so swaps survive navigation + reloads. */

/* Bell with an unread dot, same on every tab. */
function bell(router) {
  const b = el("button", { class: `icon-btn bell${store.get("notifsSeen") ? "" : " has-new"}`, "aria-label": "Notifications", html: icons.bell });
  b.addEventListener("click", () => openNotifications(router, () => b.classList.remove("has-new")));
  return b;
}

/* Edge-to-edge screens: frost the status bar once content scrolls under it. */
function solidStatusOnScroll(scrollEl, threshold = 8) {
  const sb = document.getElementById("statusbar");
  scrollEl.addEventListener("scroll", () => {
    if (sb) sb.classList.toggle("is-solid", scrollEl.scrollTop > threshold); // cheap; no rAF needed
  }, { passive: true });
}

/* Shared bottom-nav routing — all four tabs are live. Explore is immersive (has its own back). */
function goTab(router, t) {
  if (t.id === "home") router.replace("home", {}, { direction: "none" });
  else if (t.id === "trips") router.replace("trips", {}, { direction: "none" });
  else if (t.id === "profile") router.replace("me", {}, { direction: "none" });
  else if (t.id === "explore") router.go("explore", {}, { direction: "none" });
}

/* Footer price bar: price + caption + one action button. */
function priceBar({ price, sub, subAction, btn }) {
  return el("div", { class: "place__footer" }, [
    el("div", { class: "place__price" }, [
      el("p", { class: "place__priceamt", text: price }),
      subAction
        ? el("button", { class: "place__pricesub-btn", text: sub, onClick: subAction })
        : el("p", { class: "t-caption", text: sub }),
    ]),
    btn,
  ]);
}

/* ---------------- 15 · Weekend plan (+ saved state, 16 swap, 17 updated) ---------------- */
export function WeekendPlan(params, router) {
  const saved = !!store.get("planSaved");
  const info = planInfo();
  const placeId = planId();
  const screen = el("section", { class: "screen-bar" });
  let days = getPlan();
  screen.append(
    appBar(`${info.name} weekend`, {
      onBack: () => router.back(),
      actions: [{ icon: "share", label: "Share plan", onClick: () => openSharePlanSheet(router) }],
    })
  );

  const budgetIco = el("span", { class: "trip-summary__ico trip-summary__ico--ok" });
  const budgetText = el("span", { class: "trip-summary__strong" });
  const summary = el("div", { class: "trip-summary" }, [
    el("p", { class: "trip-summary__row" }, [icon("calendar", "trip-summary__ico"), el("span", { text: datesLine() })]),
    el("p", { class: "trip-summary__row" }, [
      budgetIco,
      budgetText,
      el("button", { class: "trip-summary__link", text: `About ${info.name} ›`, onClick: () => openPlace(router, placeId) }),
    ]),
  ]);

  // Refine chips (editable plan) vs. replan nudge (saved plan)
  const refine = saved
    ? el("div", { class: "replan-card" }, [
        el("div", { class: "replan-card__text" }, [
          el("p", { class: "replan-card__title", text: isSolo() ? "Dates changed?" : `Dates or ${crew() === "group" ? "group" : "people"} changed?` }),
          el("p", { class: "replan-card__sub", text: "We’ll rebuild it in about 20 seconds" }),
        ]),
        el("button", { class: "btn-small btn-small--ico", onClick: () => openTripSheet(router) }, [icon("replan", "btn-small__ico"), el("span", { text: "Replan" })]),
      ])
    : el("div", { class: "hscroll plan__refine" },
        weekendPlan.refine.map((r, i) =>
          el("button", { class: "chip chip--prompt", onClick: () => suggest(weekendPlan.aiPrompts[i]) }, [
            el("span", { class: "chip__plus", text: "+" }),
            el("span", { text: r }),
          ])
        )
      );

  /* 15 · Ask AI bar → 15b typing → 15c plan updated by AI. The mic opens the listening sheet. */
  const askInput = el("input", {
    class: "askai__input",
    type: "text",
    placeholder: "Ask AI to change your plan",
    "aria-label": "Ask AI to change your plan",
    enterkeyhint: "send",
    autocomplete: "off",
  });
  const speak = () => {
    const titles = days.flatMap((d) => d.stops);
    const has = (id, re) => titles.some((s) => s.id === id && re.test(s.title));
    // Suggest what hasn't been done yet, so the next thing you say always changes something
    const fresh = weekendPlan.aiPrompts.filter((_, i) => ![has("morning", /^Sleep in/), has("snack", /./), titles.some((s) => s.id === "checkin" && s.cost <= Math.min(...info.stays.map((x) => x.cost)))][i]);
    openVoice({
      title: "Ask AI to change your plan",
      phrases: fresh.length ? fresh : ["keep us indoors if it rains"],
      onDone: (said) => { askInput.value = said; syncAsk(); askAI(said); },
    });
  };
  const askMic = el("button", { class: "askai__btn", type: "button", "aria-label": "Speak to AI", html: icons.mic, onClick: speak });
  const askSend = el("button", { class: "askai__btn askai__btn--send", type: "submit", "aria-label": "Send to AI", html: icons.arrowLeft });
  const askBar = el("form", { class: "askai", role: "search", "aria-label": "Edit plan with AI" }, [
    icon("sparkle", "askai__spark"),
    askInput,
    askMic,
    askSend,
  ]);
  const syncAsk = () => askBar.classList.toggle("has-text", askInput.value.trim().length > 0);
  askInput.addEventListener("input", syncAsk);
  askInput.addEventListener("focus", () => askBar.classList.add("is-focused"));
  askInput.addEventListener("blur", () => askBar.classList.remove("is-focused"));
  askBar.addEventListener("submit", (e) => { e.preventDefault(); askAI(askInput.value.trim()); });

  function suggest(prompt) {
    askInput.value = prompt;
    syncAsk();
    askInput.focus();
  }

  /* Every edit goes through here: save, redraw, show what changed, offer Undo. */
  function apply(mutate, msg) {
    const before = JSON.parse(JSON.stringify(days));
    clearMarks(days);
    const result = mutate();
    if (result && result.note) { days = before; toast(result.note); return; }
    savePlan(days);
    render();
    const changed = timeline.querySelector(".tstop__card.is-updated");
    if (changed) changed.scrollIntoView({ block: "center", behavior: "smooth" });
    toast((result && result.toast) || msg, {
      action: { label: "Undo", onClick: () => { days = before; savePlan(days); render(); toast("Change undone"); } },
    });
  }

  function askAI(prompt) {
    if (!prompt) { askInput.focus(); return; }
    if (askBar.classList.contains("is-busy")) return;
    askBar.classList.add("is-busy");
    askInput.blur();
    setTimeout(() => {
      if (!screen.isConnected) return;
      askBar.classList.remove("is-busy");
      askInput.value = "";
      syncAsk();
      apply(() => aiEdit(prompt, days) || { note: "Try “more relaxed”, “add food” or “cheaper stay”" });
    }, 900);
  }

  const timeline = el("div", { class: "plan__timeline" });
  const highlightId = params && params.updated;

  function render() {
    timeline.replaceChildren();
    days.forEach((day, di) => {
      timeline.append(el("p", { class: "t-overline plan__day", text: day.label }));
      day.stops.forEach((s) => timeline.append(stopRow(s, di)));
    });
    if (!saved) {
      timeline.append(
        el("div", { class: "tstop" }, [
          el("span", { class: "tstop__rail tstop__rail--empty" }),
          el("button", { class: "tstop__add", onClick: () => openAddStop(days, apply) }, [
            icon("plus", "tstop__addico"),
            el("span", { text: "Add a stop" }),
          ]),
        ])
      );
    }
    syncPrice();
  }

  function stopRow(s, di) {
    const isUpdated = s.id === highlightId || s.updated;
    const sub = s.type === "stay" ? `2 nights · ${inr(s.cost / 2)}/night${isSolo() ? " · single room" : " each"}` : each(s.sub);
    const card = el("div", { class: `tstop__card${isUpdated ? " is-updated" : ""}` }, [
      el("span", { class: "tstop__tile", html: icons[s.icon] || icons.walk }),
      el("div", { class: "tstop__text" }, [
        isUpdated ? tag({ ai: "Updated by AI", rain: "Rain plan" }[s.updatedBy] || "Updated", { tone: "success", icon: "check" }) : null,
        el("p", { class: "tstop__time", text: s.time }),
        el("p", { class: "tstop__title", text: s.title }),
        el("p", { class: "tstop__sub", text: sub }),
      ]),
    ]);
    if (!saved) {
      const isSwap = s.type === "activity";
      card.append(
        el("button", {
          class: "btn-small btn-small--ico tstop__btn",
          "aria-label": `${isSwap ? "Swap" : "Change"} ${s.title}`,
          onClick: () => (isSwap ? openSwapSheet(s, di) : openChangeSheet(s, (patch, msg) => apply(() => { patch(s); s.updated = true; }, msg))),
        }, [icon(isSwap ? "swap" : "edit", "btn-small__ico"), el("span", { text: isSwap ? "Swap" : "Change" })])
      );
    }
    return el("div", { class: "tstop" }, [
      el("span", { class: `tstop__rail${isUpdated ? " is-updated" : ""}` }),
      card,
    ]);
  }

  /* 16 · Swap a stop — bottom sheet of ideas for the same time slot */
  function openSwapSheet(stop, dayIndex) {
    const day = days[dayIndex];
    const dayName = day.label[0] + day.label.slice(1).toLowerCase();
    const other = days.find((d) => d.label === (day.label === "SATURDAY" ? "SUNDAY" : "SATURDAY"));
    const otherName = other.label[0] + other.label.slice(1).toLowerCase();

    const sheet = openSheet({
      title: `Swap “${stop.title}”`,
      closeButton: true,
      body: [
        el("p", { class: "t-body sheet__lead", text: `${dayName}, ${stop.time} · ideas for the same time slot that match your vibe` }),
        optionList(swapOptions(stop).map((o) => ({ ...o, onClick: () => {
          sheet.close();
          apply(() => Object.assign(stop, { title: o.title, sub: o.sub, icon: o.icon, kind: o.kind, cost: o.cost, updated: true }), `Swapped to ${o.title}`);
        } }))),
        el("div", { class: "swap-actions" }, [
          el("button", { class: "swap-actions__btn", onClick: () => {
            sheet.close();
            apply(() => {
              day.stops = day.stops.filter((x) => x !== stop);
              const home = other.stops.find((x) => x.id === "bus-back");
              if (home && isAfter(stop.time, home.time)) stop.time = "12:30 pm"; // must fit before the ride home
              stop.updated = true;
              other.stops.push(stop);
              sortStops(other.stops);
            }, `Moved to ${otherName}`);
          } }, [icon("calendar", "swap-actions__ico"), el("span", { text: `Move to ${otherName}` })]),
          el("button", { class: "swap-actions__btn", onClick: () => {
            sheet.close();
            apply(() => { day.stops = day.stops.filter((x) => x !== stop); }, `Removed “${stop.title}”`);
          } }, [icon("trash", "swap-actions__ico"), el("span", { text: "Remove from plan" })]),
        ]),
        el("p", { class: "t-caption", text: "Tap an option to swap it in. You can undo right after." }),
      ],
    });
  }

  const footer = saved
    ? priceBar({
        price: "",
        sub: "In My Trips",
        btn: button("Share plan", { variant: "primary", icon: "share", onClick: () => openSharePlanSheet(router) }),
      })
    : priceBar({
        price: "",
        sub: " ",
        subAction: () => openPlanBreakdown(days),
        btn: button(isSolo() ? "Save my trip" : "Save & share", { variant: "primary", onClick: () => { clearMarks(days); savePlan(days); store.set({ planSaved: true }); router.go("saved"); } }),
      });
  function syncPrice() {
    const cost = planCost(days);
    const check = budgetCheck(cost);
    footer.querySelector(".place__priceamt").textContent = perPerson(cost);
    const sub = footer.querySelector(".place__pricesub-btn");
    if (sub) sub.textContent = totalLine(cost);
    budgetText.textContent = `${each(`${inr(cost)} each`)} · ${check.text}`;
    budgetText.classList.toggle("is-over", !check.ok);
    budgetIco.innerHTML = check.ok ? icons.checkCircle : icons.alert;
  }
  render();

  const scroll = el("main", { class: "bar-scroll plan__scroll" }, saved ? [summary, refine, timeline] : [summary, askBar, refine, timeline]);
  screen.append(scroll, footer);
  return screen;
}

/* 15 · Share your plan — bottom sheet */
function openSharePlanSheet(router) {
  const info = planInfo();
  const cost = planCost(getPlan());
  const stayName = (getPlan().flatMap((d) => d.stops).find((s) => s.id === "checkin") || {}).title;
  const bus = getPlan().flatMap((d) => d.stops).find((s) => s.id === "bus-out");
  openShare({
    title: "Share your plan",
    heading: `${isSolo() ? "My" : "Our"} ${info.name} weekend`,
    lines: [
      datesLine(),
      `${bus ? `${bus.title}, Fri ${bus.time}` : info.travelLine}${stayName ? ` · ${stayName.replace("Check in · ", "")}` : ""}`,
      `${each(`${inr(cost)} each`)} · ${budgetCheck(cost).text}`,
    ],
    onDone: (o) => {
      store.set({ planSaved: true, planShared: true });
      router.go("trips", { toast: o.id === "copy" ? "Link copied — paste it anywhere" : o.id === "whatsapp" ? "Plan shared on WhatsApp" : "Plan shared", toastIcon: o.tIcon });
    },
  });
}

/* ---------------- 19 · Saved — share with your group ---------------- */
export function SavedTrip(_params, router) {
  const info = planInfo();
  const solo = isSolo();
  const screen = el("section", { class: "screen-bar" });
  screen.append(topAppBar({ onBack: () => router.back() }));

  const scroll = el("main", { class: "bar-scroll saved__scroll" }, [
    el("div", { class: "saved__hero" }, [
      el("span", { class: "saved__check", html: icons.check }),
      el("h1", { class: "t-h2 saved__title", text: `Your ${info.name} weekend is saved` }),
      el("p", { class: "t-body", text: `${datesLine()} · ${each(`${inr(planCost(getPlan()))} each`)}` }),
    ]),
    tripCard(router),
    el("div", { class: "saved__tip" }, [icon("clockLine", "saved__tipico"), el("p", { text: savedTrip.tip })]),
  ]);

  const footer = el("div", { class: "bar-footer bar-footer--stack" }, [
    button(solo ? "Send plan to someone at home" : `Share with your ${crew()}`, { variant: "primary", full: true, icon: "share", onClick: () => openSharePlanSheet(router) }),
    button("View full plan", { variant: "tertiary", full: true, onClick: () => router.go("plan") }),
  ]);

  screen.append(scroll, footer);
  return screen;
}

/* Upcoming trip card (shared by Saved + My Trips) */
function tripCard(router) {
  const info = planInfo();
  const shared = !!store.get("planShared");
  const sharedWith = { Solo: "Shared", Partner: "Shared with your partner", Family: "Shared with family", Friends: "Shared with Weekend gang" }[getTrip().company];
  return el("article", { class: "trip-card" }, [
    el("span", { class: "trip-card__photo" }, [el("img", { src: info.img, alt: info.name })]),
    el("div", { class: "trip-card__body" }, [
      el("h2", { class: "t-title-lg", text: `${info.name} weekend` }),
      el("p", { class: "t-caption", text: `${getTrip().when.inDays} · ${datesLine()}` }),
      el("div", { class: "trip-card__row" }, [
        el("span", { class: `trip-card__shared${shared ? "" : " is-private"}` }, [icon(shared ? "checkCircle" : "user", "trip-card__sharedico"), el("span", { text: shared ? sharedWith : "Only you can see this" })]),
        el("button", { class: "link-btn link-btn--sm", text: "View plan", onClick: () => router.go("plan") }),
      ]),
      el("p", { class: "trip-card__leave" }, [icon("clockLine", "trip-card__leaveico"), el("span", { text: info.leave })]),
    ]),
  ]);
}

/* ---------------- 20 · My Trips (Upcoming · Ideas · Past) ---------------- */
export function MyTrips(params, router) {
  const t = myTrips;
  const screen = el("section", { class: "screen-bar screen-trips" });
  let tab = (params && params.tab) || "upcoming";

  const head = el("div", { class: "trips__head" }, [
    el("div", { class: "trips__actions" }, [
      bell(router),
      el("button", { class: "icon-btn", "aria-label": "Settings", html: icons.settings, onClick: () => openSettings(router) }),
    ]),
    el("h1", { class: "t-h1 trips__title", text: "My Trips" }),
  ]);

  const tabs = el("div", { class: "chip-row", role: "radiogroup", "aria-label": "Trips view" });
  const tabDefs = [["upcoming", "Upcoming"], ["ideas", "Ideas"], ["past", "Past"]];
  const tabChips = tabDefs.map(([id, label]) => {
    const c = chip(label, { selected: tab === id, onClick: () => { tab = id; tabChips.forEach((x) => setChipSelected(x, x.dataset.id === tab)); renderBody(); } });
    c.dataset.id = id;
    return c;
  });
  tabChips.forEach((c) => tabs.append(c));

  const body = el("div", { class: "trips__body" });
  let ideas = getIdeaIds();

  function row({ img, tile, title, sub, extra, trailing, onClick, big }) {
    const r = el(onClick ? "button" : "div", { class: `list-row${big ? " list-row--idea" : ""}` }, [
      img
        ? el("span", { class: `list-row__photo${big ? " is-big" : ""}` }, [el("img", { src: img, alt: "" })])
        : el("span", { class: "list-row__tile", html: icons[tile] }),
      el("span", { class: "list-row__text" }, [
        el("span", { class: "list-row__title", text: title }),
        el("span", { class: "list-row__sub", text: sub }),
        extra || null,
      ]),
      trailing || null,
    ]);
    if (onClick) r.addEventListener("click", onClick);
    return r;
  }

  function renderBody() {
    body.replaceChildren();
    if (tab === "upcoming") {
      const planned = !!store.get("planSaved");
      const asked = store.get("asked");
      const waiting = !planned && !isSolo() && asked;
      const draftDone = store.get("draftDone");
      if (planned) body.append(tripCard(router));
      else if (!waiting) body.append(
        el("div", { class: "empty" }, [
          el("span", { class: "empty__glyph", html: icons.suitcase }),
          el("h2", { class: "t-title-lg empty__title", text: "No weekend planned yet" }),
          el("p", { class: "t-body empty__body", text: "Plan one in about a minute. It will show up here with timings and costs." }),
          button("Plan a weekend", { variant: "primary", icon: "sparkles", onClick: () => openTripSheet(router) }),
        ]));
      if (planned && !store.get("rainApplied")) body.append(
        el("div", { class: "nudge" }, [
          el("span", { class: "nudge__tile nudge__tile--warn", html: icons.cloudRain }),
          el("div", { class: "nudge__text" }, [
            el("p", { class: "nudge__title", text: t.rain.title }),
            el("p", { class: "nudge__sub", text: t.rain.sub }),
          ]),
          el("button", { class: "btn-small", text: t.rain.cta, onClick: () => {
            const days = getPlan();
            clearMarks(days);
            const res = rainEdit(days);
            store.set({ rainApplied: true, ...(res.note ? {} : { itinerary: days }) });
            renderBody();
            toast(res.note || res.toast, { icon: "checkCircle", action: res.note ? null : { label: "View", onClick: () => router.go("plan") } });
          } }),
        ]));
      if (waiting) body.append(
        row({ tile: "chat", title: asked.split("|").map((id) => plans[id].name).join(" vs "), sub: `Waiting for your ${crew()} on WhatsApp`,
          trailing: el("button", { class: "btn-small", text: t.waiting.cta, onClick: () => router.go("decide", { pair: asked }) }) }));
      if (draftDone) body.append(row({ img: "spiritual.png", title: "Rishikesh weekend", sub: `Fri 31 Oct – Sun 2 Nov · by ${draftDone.toLowerCase()}`, trailing: tag("Planned", { tone: "success", icon: "check" }) }));
      else body.append(
        el("p", { class: "t-overline trips__section", text: "DRAFTS" }),
        ...t.drafts.map((d) => row({ img: d.img, title: d.title, sub: d.sub, trailing: icon("chevronRight", "list-row__chev"),
          onClick: () => openDraft((how) => { store.set({ draftDone: how }); renderBody(); toast("Rishikesh weekend is planned", { icon: "checkCircle" }); }) })));
    } else if (tab === "ideas") {
      const entries = ideaEntries();
      const list = ideas.map((id) => entries.find((e) => e.id === id)).filter(Boolean);
      if (!list.length) {
        body.append(
          el("div", { class: "empty" }, [
            el("span", { class: "empty__glyph", html: icons.heart }),
            el("h2", { class: "t-title-lg empty__title", text: t.empty.title }),
            el("p", { class: "t-body empty__body", text: t.empty.body }),
            button(t.empty.cta, { variant: "primary", onClick: () => router.go("explore") }),
            el("button", { class: "link-btn", text: t.empty.link, onClick: () => router.go("sharereel") }),
          ])
        );
        return;
      }
      body.append(el("p", { class: "t-caption", text: t.ideasNote }));
      list.forEach((i) => {
        const heart = el("button", { class: "list-row__heart", "aria-label": `Remove ${i.name} from ideas`, "aria-pressed": "true", html: icons.heartFilled });
        heart.addEventListener("click", (e) => {
          e.stopPropagation();
          ideas = ideas.filter((x) => x !== i.id);
          store.set({ ideas });
          renderBody();
          toast(`${i.name.split(",")[0]} removed from your trip ideas`, {
            icon: "heart",
            action: { label: "Undo", onClick: () => { ideas = [i.id, ...ideas.filter((x) => x !== i.id)]; store.set({ ideas }); renderBody(); toast(`${i.name.split(",")[0]} saved to your trip ideas`, { icon: "heartFilled" }); } },
          });
        });
        body.append(row({ img: i.img, big: true, title: i.name, sub: each(i.sub),
          extra: el("span", { class: "list-row__tag" }, [tag(i.tag.label, { tone: i.tag.tone, icon: i.tag.icon })]),
          trailing: heart,
          onClick: () => (i.facts ? openIdea(router, i) : openPlaceOrGem(router, i.id)) }));
      });
    } else {
      const rated = store.get("rated");
      t.past.forEach((p) => body.append(row({ img: p.img, title: p.title, sub: rated ? `You rated it ${rated} out of 5` : p.sub, trailing: icon(rated ? "checkCircle" : "chevronRight", "list-row__chev"),
        onClick: () => openRate(p.title, (n) => { store.set({ rated: n }); renderBody(); toast("Thanks, this helps the next traveller", { icon: "checkCircle" }); }) })));
    }
  }
  renderBody();

  const scroll = el("main", { class: "bar-scroll trips__scroll" }, [head, tabs, body]);
  screen.append(scroll, bottomNav(home.tabs, "trips", (tb) => goTab(router, tb)));

  if (params && params.toast) {
    const msg = params.toast;
    params.toast = null; // once only, not again on Back
    setTimeout(() => toast(msg, { icon: params.toastIcon }), 350);
  }
  return screen;
}

/* ================================================================ *
 * Flow 6 · Explore (hidden gems), reel check, profile
 * ================================================================ */

function openPlaceOrGem(router, id) {
  if (gems.some((g) => g.id === id)) router.go("gem", { id });
  else router.go("place", { id });
}

/* Saved ideas are shared by Explore, Reel check and Trips → Ideas. */
function ideaEntries() {
  const extra = gems
    .filter((g) => !myTrips.ideas.some((i) => i.id === g.id))
    .map((g) => ({ id: g.id, name: g.name, sub: `${g.hours}h from Delhi · ₹${g.price.toLocaleString("en-IN")} each`, tag: { tone: "gem", icon: "sparkle", label: "Hidden gem" }, img: g.img }));
  const lansdowne = { id: "lansdowne", name: "Lansdowne, Uttarakhand", sub: "6h from Delhi · ₹3,200 each", tag: { tone: "neutral", icon: "rupee", label: "Cheapest" }, img: "beaches.png" };
  const kasauli = { id: "kasauli", name: "Kasauli, Himachal", sub: "5h from Delhi · ₹3,800 each", tag: { tone: "success", icon: "check", label: "Doable this weekend" }, img: "hills.png" };
  return [...myTrips.ideas, ...extra, lansdowne, kasauli];
}
function getIdeaIds() {
  return store.get("ideas") || myTrips.ideas.map((i) => i.id);
}
function setIdeaSaved(id, saved) {
  const ids = getIdeaIds().filter((x) => x !== id);
  if (saved) ids.unshift(id);
  store.set({ ideas: ids });
}

/* ---------------- 24 · Hidden gems feed (Explore tab) ---------------- */
export function Explore(_params, router) {
  const screen = el("section", { class: "screen-reel", dataset: { sb: "reel" } }); // full-bleed, like the Figma

  const feed = el("div", { class: "reel-feed", "aria-label": "Hidden gems", role: "feed" });

  const top = el("div", { class: "reel-top" }, [
    el("button", { class: "icon-btn icon-btn--onphoto", "aria-label": "Back", html: icons.arrowLeft, onClick: () => router.back() }),
  ]);
  // One personalised feed, no filter tabs (demo content stands in for the onboarding match).
  top.append(el("h1", { class: "reel-title", text: "For you" }));

  function reel(g, i, total) {
    let saved = getIdeaIds().includes(g.id);
    const saveIcon = el("span", { class: "reel-action__btn", html: saved ? icons.heartFilled : icons.heart });
    const save = el("button", { class: `reel-action${saved ? " is-active" : ""}`, "aria-pressed": saved ? "true" : "false" }, [saveIcon, el("span", { class: "reel-action__label", text: saved ? "Saved" : "Save" })]);
    save.addEventListener("click", () => {
      saved = !saved;
      setIdeaSaved(g.id, saved);
      save.classList.toggle("is-active", saved);
      save.setAttribute("aria-pressed", saved ? "true" : "false");
      saveIcon.innerHTML = saved ? icons.heartFilled : icons.heart;
      save.querySelector(".reel-action__label").textContent = saved ? "Saved" : "Save";
      toast(saved ? `${g.short} saved to your trip ideas` : `${g.short} removed from your trip ideas`, {
        icon: saved ? "heartFilled" : "heart",
        action: saved ? { label: "View", onClick: () => router.go("trips", { tab: "ideas" }) } : null,
      });
    });

    return el("article", { class: "reel", "aria-label": g.name }, [
      el("img", { class: "reel__img", src: g.img, alt: "" }),
      el("span", { class: "reel__scrim-top" }),
      el("span", { class: "reel__scrim-bottom" }),
      el("div", { class: "reel__rail" }, [
        save,
        el("button", { class: "reel-action", onClick: () => shareGem(g) }, [
          el("span", { class: "reel-action__btn", html: isSolo() ? icons.share : icons.chat }), el("span", { class: "reel-action__label", text: isSolo() ? "Share" : `Ask ${crew()}` }),
        ]),
        el("button", { class: "reel-action", onClick: () => openTripSheet(router) }, [
          el("span", { class: "reel-action__btn", html: icons.sparkles }), el("span", { class: "reel-action__label", text: "Plan" }),
        ]),
      ]),
      el("button", { class: "reel__info", onClick: () => router.go("gem", { id: g.id }) }, [
        el("span", { class: "reel__tags" }, [
          tag("Hidden gem", { tone: "onphoto", icon: "sparkle" }),
          g.doable ? tag("Doable this weekend", { tone: "onphoto", icon: "check" }) : tag("Long weekend best", { tone: "onphoto", icon: "calendar" }),
        ]),
        el("span", { class: "reel__name", text: g.name }),
        el("span", { class: "reel__line" }, [icon("bus", "reel__ico"), el("span", { text: each(g.travel) })]),
        el("span", { class: "reel__line" }, [icon("sun", "reel__ico"), el("span", { text: g.weather })]),
        el("span", { class: "reel__take", text: g.take }),
        el("span", { class: "reel__by" }, [el("span", { class: "reel__avatar", html: icons.user }), el("span", { text: g.by })]),
      ]),
      el("div", { class: "reel__cta" }, [
        el("button", { class: "reel__details", onClick: () => router.go("gem", { id: g.id }) }, [el("span", { text: "Details" }), icon("chevronRight", "reel__detailsico")]),
        el("button", { class: "reel__plan", text: g.doable ? "Plan this weekend" : "Plan long weekend", onClick: () => openTripSheet(router, { when: g.doable ? undefined : "next" }) }),
      ]),
      i < total - 1
        ? el("p", { class: "reel__hint" }, [icon("chevronUp", "reel__hintico"), el("span", { text: "Swipe up for the next hidden gem" })])
        : el("p", { class: "reel__hint" }, [el("span", { text: "That’s all for now — new gems every Thursday" })]),
    ]);
  }

  feed.replaceChildren(...gems.map((g, i) => reel(g, i, gems.length)));

  screen.append(feed, top);
  return screen;
}

function shareGem(g) {
  openShare({ title: isSolo() ? `Share ${g.short}` : `Ask your ${crew()}`, heading: isSolo() ? `${g.short}, a hidden gem` : `Want to do ${g.short} one weekend?`, lines: [each(g.travel), g.weather] });
}

/* ---------------- 25 · Hidden gem details ---------------- */
export function GemDetails(params, router) {
  const g = gems.find((x) => x.id === (params && params.id)) || gems[0];
  const screen = el("section", { class: "screen-bar screen-place" });
  let saved = getIdeaIds().includes(g.id);

  const heart = el("button", { class: "icon-btn icon-btn--float", "aria-label": saved ? "Remove from ideas" : "Save to ideas", "aria-pressed": saved ? "true" : "false", html: saved ? icons.heartFilled : icons.heart });
  heart.addEventListener("click", () => {
    saved = !saved;
    setIdeaSaved(g.id, saved);
    heart.innerHTML = saved ? icons.heartFilled : icons.heart;
    heart.classList.toggle("is-saved", saved);
    heart.setAttribute("aria-pressed", saved ? "true" : "false");
    toast(saved ? `${g.short} saved to your trip ideas` : `${g.short} removed from your trip ideas`, { icon: saved ? "heartFilled" : "heart" });
  });
  heart.classList.toggle("is-saved", saved);

  const floatBar = el("div", { class: "place__floatbar" }, [
    el("button", { class: "icon-btn icon-btn--float", "aria-label": "Back", html: icons.arrowLeft, onClick: () => router.back() }),
    el("div", { class: "place__floatactions" }, [
      el("button", { class: "icon-btn icon-btn--float", "aria-label": "Share", html: icons.share, onClick: () => shareGem(g) }),
      heart,
    ]),
  ]);

  const hero = el("div", { class: "gem-hero" }, [
    el("img", { src: g.img, alt: g.name }),
    el("span", { class: "gem-hero__scrim" }),
    el("div", { class: "gem-hero__text" }, [
      tag("Hidden gem", { tone: "onphoto", icon: "sparkle" }),
      el("h1", { class: "place__title", text: g.name }),
    ]),
    el("button", { class: "gem-hero__count", "aria-label": `See all ${g.gallery.length} photos`, onClick: () => openGallery(g.short, g.gallery) }, [icon("image", "gem-hero__countico"), el("span", { text: `1/${g.gallery.length}` })]),
  ]);

  const honest = el("div", { class: "honest" }, [
    el("div", { class: "honest__row honest__row--head" }, [el("span"), el("span", { text: g.short }), el("span", { text: g.vs })]),
    ...g.rows.map((r) =>
      el("div", { class: "honest__row" }, [
        el("span", { class: "honest__label", text: each(r.label) }),
        el("span", { class: `honest__val${r.win === "a" ? " is-win" : ""}` }, r.win === "a" ? [icon("checkCircle", "honest__ico"), el("span", { text: r.a })] : [el("span", { text: r.a })]),
        el("span", { class: `honest__val${r.win === "b" ? " is-win" : ""}` }, r.win === "b" ? [icon("checkCircle", "honest__ico"), el("span", { text: r.b })] : [el("span", { text: r.b })]),
      ])
    ),
  ]);

  const routeMap = el("div", { class: "routemap" }, [
    el("div", { class: "routemap__map", html: mapArt() }, [
      el("span", { class: "routemap__pill routemap__from", text: "Delhi NCR" }),
      el("span", { class: "routemap__pill routemap__to", text: g.short }),
    ]),
    el("div", { class: "routemap__info" }, [
      el("div", { class: "routemap__text" }, [
        el("p", { class: "routemap__dist", text: g.route.distance }),
        el("p", { class: "routemap__via", text: g.route.via }),
      ]),
      el("button", { class: "btn-small btn-small--ico", onClick: () => openMaps(g.name) }, [icon("external", "btn-small__ico"), el("span", { text: "Open in Maps" })]),
    ]),
  ]);

  const review = el("div", { class: "review" }, [
    el("div", { class: "review__head" }, [
      el("span", { class: "review__avatar", text: g.review.initials }),
      el("span", { class: "review__handle", text: g.review.handle }),
      tag("Verified trip", { tone: "success", icon: "check" }),
    ]),
    el("p", { class: "review__quote", text: g.review.quote }),
    el("p", { class: "review__meta", text: g.review.meta }),
  ]);

  const scroll = el("main", { class: "place__scroll" }, [
    hero,
    el("div", { class: "place__body" }, [
      el("p", { class: "place__dist" }, [icon("mapPin", "place__distpin"), el("span", { text: g.distance })]),
      el("div", { class: "our-take our-take--row" }, [
        icon("sparkles", "our-take__spark"),
        el("div", {}, [el("p", { class: "t-overline our-take__label", text: "OUR TAKE" }), el("p", { class: "our-take__body", text: g.take })]),
      ]),
      el("h2", { class: "t-title-lg", text: "Honest check" }),
      honest,
      el("h2", { class: "t-title-lg", text: "How to get there" }),
      routeMap,
      review,
    ]),
  ]);

  const footer = priceBar({
    price: perPerson(g.price),
    sub: totalLine(g.price),
    subAction: () => (plans[g.id] ? openPlanBreakdown(plans[g.id].days) : openBreakdown(splitRows(costSplits[g.id]))),
    btn: params && params.picked
      ? button(proceedLabel(), { variant: "primary", onClick: () => proceed(router, g.id, params.pair) })
      : button(g.doable ? "Plan this weekend" : "Plan long weekend", { variant: "primary", onClick: () => openTripSheet(router, { when: g.doable ? undefined : "next" }) }),
  });

  screen.append(floatBar, scroll, footer);
  return screen;
}

const splitRows = (c) => [
  { icon: "bus", label: "Travel, both ways", cost: c.travel },
  { icon: "bed", label: "Stay, 2 nights", cost: c.stay },
  { icon: "food", label: "Food and cafés", cost: c.food },
  { icon: "rupee", label: "Local autos and extras", cost: LOCAL },
];

/* ---------------- 22 · Reel check ---------------- */
export function ReelCheck(params, router) {
  const r = reelCheck;
  const screen = el("section", { class: "screen-bar" });
  screen.append(appBar("Check a reel", { onBack: () => router.back() }));

  const input = el("input", {
    class: "link-field__input",
    type: "url",
    inputmode: "url",
    placeholder: "Paste an Instagram reel link",
    "aria-label": "Reel link",
    "aria-describedby": "reel-helper",
    autocomplete: "off",
  });
  const field = el("div", { class: "link-field" }, [icon("link", "link-field__ico"), input]);
  const helperText = el("span");
  const helperIco = el("span", { class: "link-helper__ico" });
  const helper = el("p", { class: "link-helper", id: "reel-helper", "aria-live": "polite" }, [helperIco, helperText]);
  const sample = el("button", { class: "link-btn link-btn--sm reel-sample", text: "Try a sample reel link", onClick: () => { input.value = r.sampleLink; check(); } });
  const result = el("div", { class: "reel-result" });

  let timer = null;
  function setState(state) {
    field.className = `link-field is-${state}`;
    helper.className = `link-helper is-${state}`;
    sample.hidden = state !== "empty";
    result.replaceChildren();
    if (state === "empty") { helperIco.innerHTML = ""; helperText.textContent = "Paste a reel from Instagram — we’ll check if it fits a weekend."; }
    if (state === "checking") { helperIco.innerHTML = '<span class="spinner"></span>'; helperText.textContent = "Checking traveller reels…"; }
    if (state === "notfound") { helperIco.innerHTML = icons.alert; helperText.textContent = "We couldn’t find a place in that link. Try an Instagram reel link."; }
    if (state === "found") {
      helperIco.innerHTML = icons.checkCircle;
      helperText.textContent = `Found: ${r.found.name} · in ${r.found.reels} traveller reels`;
      result.append(feasibility());
    }
  }
  function check() {
    clearTimeout(timer);
    const v = input.value.trim();
    if (!v) return setState("empty");
    setState("checking");
    timer = setTimeout(() => setState(/instagram\.com\/(reel|p)\//i.test(v) ? "found" : "notfound"), 1100);
  }
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(check, 450); });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
  screen.addEventListener("screen:destroy", () => clearTimeout(timer), { once: true });

  function feasibility() {
    const card = el("div", { class: "feas" }, [
      el("div", { class: "feas__head" }, [el("p", { class: "t-title-lg", text: r.found.name }), tag("Best for a long weekend", { tone: "warning", icon: "calendar" })]),
      ...r.found.rows.map((x) =>
        el("div", { class: "feas__row" }, [
          icon(x.icon, "feas__ico"),
          el("span", { class: "feas__label", text: x.label }),
          el("span", { class: "feas__value", text: each(x.value) }),
          icon(x.warn ? "alert" : "checkCircle", `feas__ok${x.warn ? " is-warn" : ""}`),
        ])
      ),
      button("Plan the long weekend", { variant: "primary", full: true, onClick: () => openTripSheet(router, { when: "next" }) }),
    ]);
    return el("div", { class: "reel-result__inner" }, [
      card,
      button("Save to Trips", { variant: "outline", full: true, icon: "heart", onClick: () => {
        setIdeaSaved("kasol", true);
        toast("Kasol saved to your trip ideas", { icon: "heartFilled", action: { label: "View", onClick: () => router.go("trips", { tab: "ideas" }) } });
      } }),
      el("div", { class: "info-banner" }, [icon("info", "info-banner__ico"), el("p", { class: "info-banner__text", text: r.found.hint })]),
    ]);
  }

  const scroll = el("main", { class: "bar-scroll reel-check" }, [
    el("h1", { class: "t-h2", text: "Can you do this weekend?" }),
    el("div", { class: "link-checker" }, [field, helper, sample]),
    result,
  ]);
  screen.append(scroll);

  if (params && params.link) { input.value = params.link; check(); }
  else setState("empty");
  return screen;
}

/* ---------------- 22a · Share a reel to untrail (phone's share sheet) ---------------- */
export function ShareReel(_params, router) {
  const screen = el("section", { class: "screen-reel screen-sharereel", dataset: { sb: "reel" } });
  const os = (label) => () => toast(`${label} opens outside untrail`);
  screen.append(
    el("img", { class: "reel__img", src: "adventure.png", alt: "" }),
    el("span", { class: "sharereel__pill", text: "Watching a reel in any app" }),
    el("button", { class: "sharereel__scrim", "aria-label": "Close share sheet", onClick: () => router.back() }),
    el("div", { class: "os-sheet", role: "dialog", "aria-label": "Share to" }, [
      el("span", { class: "sheet__grabber" }),
      el("p", { class: "t-title", text: "Share to" }),
      el("div", { class: "os-sheet__apps" }, [
        el("button", { class: "os-app", onClick: () => router.replace("reel", { link: reelCheck.sampleLink }, { direction: "forward" }) }, [
          el("span", { class: "os-app__icon app-icon", html: logoMark }),
          el("span", { class: "os-app__label is-strong", text: "untrail" }),
        ]),
        ...["Messages", "Mail", "More"].map((n) => el("button", { class: "os-app", onClick: os(n) }, [el("span", { class: "os-app__icon is-blank" }), el("span", { class: "os-app__label", text: n })])),
      ]),
      el("div", { class: "share-list" }, [
        el("button", { class: "share-row", onClick: () => { navigator.clipboard && navigator.clipboard.writeText(`https://${reelCheck.sampleLink}`).catch(() => {}); toast("Link copied", { icon: "copy" }); } }, [
          el("span", { class: "share-row__tile", html: icons.copy }), el("span", { class: "share-row__text" }, [el("span", { class: "share-row__title", text: "Copy link" })]), icon("chevronRight", "share-row__chev"),
        ]),
        el("button", { class: "share-row", onClick: os("Open in browser") }, [
          el("span", { class: "share-row__tile", html: icons.link }), el("span", { class: "share-row__text" }, [el("span", { class: "share-row__title", text: "Open in browser" })]), icon("chevronRight", "share-row__chev"),
        ]),
      ]),
      el("p", { class: "t-caption", text: "This is the phone’s own share sheet. untrail shows up here after install — no copy-paste needed." }),
    ])
  );
  return screen;
}

/* ---------------- 23 · Profile (tab) ---------------- */
export function Me(params, router) {
  const p = profilePage;
  const screen = el("section", { class: "screen-bar screen-trips" });
  const city = (store.get("onboarding") || {}).startCity || "Delhi NCR";

  const head = el("div", { class: "trips__head" }, [
    el("div", { class: "trips__actions" }, [
      bell(router),
      el("button", { class: "icon-btn", "aria-label": "Settings", html: icons.settings, onClick: () => openSettings(router) }),
    ]),
    el("h1", { class: "t-h1 trips__title", text: "Profile" }),
  ]);

  const card = el("div", { class: "me-card" }, [
    el("span", { class: "me-card__avatar", text: p.initials }),
    el("div", { class: "me-card__text" }, [
      el("p", { class: "t-title-lg", text: p.name }),
      el("p", { class: "me-card__persona" }, [icon("sparkles", "me-card__spark"), el("span", { text: prefLine() })]),
    ]),
    el("button", { class: "btn-small", text: "Edit", onClick: () => openPreferences(router) }),
  ]);

  const free = el("div", { class: "nudge" }, [
    el("span", { class: "nudge__tile nudge__tile--brand", html: icons.calendar }),
    el("div", { class: "nudge__text" }, [el("p", { class: "nudge__title", text: p.freeWeekends.title }), el("p", { class: "nudge__sub", text: p.freeWeekends.sub })]),
    toggleSwitch(store.get("freeWeekendAlerts") !== false, {
      label: p.freeWeekends.title,
      onChange: (on) => { store.set({ freeWeekendAlerts: on }); toast(on ? "Free-weekend alerts on" : "Free-weekend alerts off", { icon: on ? "checkCircle" : "bell" }); },
    }),
  ]);

  const go = {
    prefs: () => openPreferences(router),
    city: () => openCity(),
    notifs: () => openNotifSettings(),
    help: () => openFeedback(),
  };
  const rows = el("div", { class: "me-rows" },
    p.rows.map((r) =>
      el("button", { class: "list-row", onClick: go[r.id] }, [
        el("span", { class: "list-row__tile", html: icons[r.icon] }),
        el("span", { class: "list-row__text" }, [
          el("span", { class: "list-row__title", text: r.title }),
          el("span", { class: "list-row__sub", text: r.id === "city" ? city : r.sub }),
        ]),
        icon("chevronRight", "list-row__chev"),
      ])
    )
  );

  screen.append(el("main", { class: "bar-scroll trips__scroll" }, [head, card, free, rows]), bottomNav(home.tabs, "profile", (t) => goTab(router, t)));
  if (params && params.toast) { const m = params.toast; params.toast = null; setTimeout(() => toast(m, { icon: "checkCircle" }), 200); }
  return screen;
}

function prefLine() {
  const o = store.get("onboarding");
  const v = o.vibes.map((id) => (vibeOptions.find((x) => x.id === id) || { label: "" }).label.split(" ")[0]);
  return [...v.slice(0, 2), o.budget, o.company].filter(Boolean).join(" · ");
}

/* Toggle a chip's selected visual + the leading check glyph. */
function setChipSelected(chipEl, selected) {
  chipEl.classList.toggle("is-selected", selected);
  chipEl.setAttribute("aria-checked", selected ? "true" : "false");
  const existing = chipEl.querySelector(".chip__check");
  if (selected && !existing) {
    chipEl.prepend(icon("check", "chip__check"));
  } else if (!selected && existing) {
    existing.remove();
  }
}

export const routes = {
  splash: Splash,
  welcome: Welcome,
  city: StartingCity,
  about: AboutYou,
  vibe: WeekendVibe,
  budget: Budget,
  home: Home,
  planning: Planning,
  top3: Top3,
  compare: Compare,
  place: PlaceDetails,
  decide: Decide,
  plan: WeekendPlan,
  saved: SavedTrip,
  trips: MyTrips,
  explore: Explore,
  gem: GemDetails,
  reel: ReelCheck,
  sharereel: ShareReel,
  me: Me,
};
