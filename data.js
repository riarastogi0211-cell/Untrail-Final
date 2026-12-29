/* data.js — static dummy data for every screen. */

export const brand = {
  name: "untrail",
  tagline: "Find your weekend.",
  pitch: "Your weekend, planned in 60 seconds.",
};

/* Splash timeline (ms). Total intro ≈ 2000ms, then it settles. */
export const splashTimeline = {
  roadStart: 160,
  roadEnd: 760,
  pinStart: 840,
  pinEnd: 1220,
  wordmarkStart: 1240,
  wordmarkEnd: 1620,
  taglineStart: 1560,
  taglineEnd: 1960,
  settle: 2000,
  handoff: 2500, // when the splash auto-advances to Welcome
};

/* ---------------- Flow 2 · Onboarding ---------------- */

export const welcome = {
  heading: "Your weekend, planned in 60 seconds",
  bullets: [
    { icon: "rupee", text: "Real prices and timings from your city" },
    { icon: "calendar", text: "Only places that work for 2–3 days" },
    { icon: "chat", text: "Share the plan with friends on WhatsApp" },
  ],
  hero: "welcome-hero.jpg",
};

export const popularCities = [
  { id: "delhi", name: "Delhi NCR", sub: "Delhi, Gurugram, Noida" },
  { id: "bengaluru", name: "Bengaluru", sub: "Karnataka" },
  { id: "mumbai", name: "Mumbai", sub: "Maharashtra" },
  { id: "indore", name: "Indore", sub: "Madhya Pradesh" },
];

export const getawayOptions = [
  { id: "weekends", icon: "calendar", title: "Weekends", sub: "Fri night to Sunday" },
  { id: "college", icon: "cap", title: "College breaks", sub: "Exam & semester gaps" },
  { id: "flex", icon: "clock", title: "Flexible weekdays", sub: "Mid-week works too" },
  { id: "varies", icon: "sliders", title: "It varies", sub: "I pick dates each time" },
];

export const aboutHint =
  "We’ll plan Friday-night departures and flag long weekends, so you need 0 leaves.";

export const companyOptions = ["Solo", "Partner", "Friends", "Family"];

export const vibeOptions = [
  { id: "hills", label: "Hills & mountains", img: "hills.png" },
  { id: "beaches", label: "Beaches & lakes", img: "beaches.png" },
  { id: "cafes", label: "Cafés & food", img: "cafes.png" },
  { id: "heritage", label: "Heritage & forts", img: "heritage.png" },
  { id: "adventure", label: "Adventure & treks", img: "adventure.png" },
  { id: "chill", label: "Chill & stay-in", img: "chill.png" },
  { id: "waterfalls", label: "Waterfalls & forests", img: "waterfalls.png" },
  { id: "spiritual", label: "Spiritual & temples", img: "spiritual.png" },
];
export const VIBE_LIMIT = 3;

export const budgetOptions = ["Under ₹3k", "₹3–6k", "₹6–10k", "₹10k+"];
export const budgetHint =
  "Most people from Delhi spend ₹3–6k each on a 2-day hill trip — that covers bus, stay and food.";
export const transportOptions = ["Bus", "Train", "Flight", "Own car"];
export const offbeatOptions = ["Famous spots", "A mix", "Mostly hidden gems"];

/* ---------------- Flow 3 · Profile → Home → Planning ---------------- */

export const home = {
  location: "Delhi NCR",
  greeting: "Good evening, Aarav",
  title: "Where to this weekend?",
  composerPlaceholder: "Describe a weekend or paste a reel link",
  tryAsking: ["Check a reel", "Long weekend, 0 leaves", "Under 5h from Delhi", "Waterfalls & forests"],
  gems: [
    { id: "chakrata", name: "Chakrata", meta: "7h · ₹3,500 each", img: "waterfalls.png" },
    { id: "kanatal", name: "Kanatal", meta: "7h · ₹3,900 each", img: "adventure.png" },
    { id: "mukteshwar", name: "Mukteshwar", meta: "8h · ₹4,200 each", img: "beaches.png" },
  ],
  nudge: {
    title: "Long weekend in 10 days",
    sub: "Fri 31 Oct – Sun 2 Nov · 0 leaves needed",
  },
  picks: [
    { id: "kasauli", name: "Kasauli", meta: "5h · ₹3,800 · sunny", weather: "16°C sunny", img: "hills.png" },
    { id: "tijara", gem: true, name: "Tijara Fort", meta: "3h · ₹3,200 · heritage", weather: "26°C sunny", img: "heritage.png" },
    { id: "lansdowne", name: "Lansdowne", meta: "6h · ₹3,200 · lake walks", weather: "19°C light rain", icon: "cloudRain", img: "beaches.png" },
  ],
  tabs: [
    { id: "home", label: "Home", icon: "home" },
    { id: "explore", label: "Explore", icon: "compass" },
    { id: "trips", label: "Trips", icon: "suitcase" },
    { id: "profile", label: "Profile", icon: "user" },
  ],
};

export const planning = {
  title: "Finding your weekend",
  steps: [
    "46 bus & train routes checked",
    "Weather checked in 18 places",
    "Reading 2,300 traveller reviews…",
  ],
  footer: "Usually 2–3 hours of research. Here, about 20 seconds.",
};

/* ---------------- Flow 4 · Pick a weekend & decide with your group ---------------- */

export const top3 = {
  statusNote: "18 places checked · every top 3 includes a hidden gem",
  filters: [
    { label: "Cheaper", order: ["lansdowne", "chakrata", "kasauli"], note: "Lowest cost first" },
    { label: "Closer", order: ["kasauli", "lansdowne", "chakrata"], note: "Shortest travel first" },
    { label: "More offbeat", order: ["chakrata", "lansdowne", "kasauli"], note: "Fewest visitors first" },
  ],
  places: [
    {
      id: "kasauli",
      name: "Kasauli",
      img: "hills.png",
      badge: { tone: "brand", label: "Best match" },
      transport: { icon: "bus", text: "Bus · 5h overnight · ₹3,800 each" },
      weather: { icon: "sun", text: "16°C sunny · crowd low" },
      note: "Quiet cafés, {budget}, back by Sun 10 pm",
    },
    {
      id: "lansdowne",
      name: "Lansdowne",
      img: "beaches.png",
      badge: { tone: "neutral", label: "Cheapest", icon: "rupee" },
      transport: { icon: "bus", text: "Bus · 6h overnight · ₹3,200 each" },
      weather: { icon: "cloudRain", text: "19°C, light rain Sat · crowd medium" },
      note: "Lowest cost, lake walks, fewer cafés",
    },
    {
      id: "chakrata",
      name: "Chakrata",
      img: "waterfalls.png",
      badge: { tone: "gem", label: "Hidden gem", icon: "sparkle" },
      transport: { icon: "bus", text: "Bus + cab · 7h · ₹3,500 each" },
      weather: { icon: "sun", text: "14°C sunny · crowd very low" },
      note: "Pine forests and falls, far fewer crowds",
    },
  ],
};

const comparePlaces = {
  kasauli: { id: "kasauli", name: "Kasauli", img: "hills.png", badge: { tone: "brand", label: "Best match" } },
  lansdowne: { id: "lansdowne", name: "Lansdowne", img: "beaches.png", badge: { tone: "neutral", label: "Cheapest", icon: "rupee" } },
  chakrata: { id: "chakrata", name: "Chakrata", img: "waterfalls.png", badge: { tone: "gem", label: "Hidden gem", icon: "sparkle" } },
};

/* One entry per pair you can pick in Top 3 (Figma: 11 Compare + its two variants). */
export const comparePairs = {
  "kasauli|lansdowne": {
    a: comparePlaces.kasauli, b: comparePlaces.lansdowne,
    rows: [
      { label: "Cost each", a: "₹3,800", b: "₹3,200", win: "b" },
      { label: "Travel", a: "5h bus", b: "6h bus", win: "a" },
      { label: "Weather", a: "16°C sunny", b: "Light rain", win: "a" },
      { label: "Crowd", a: "Low", b: "Medium", win: null },
      { label: "Stay a night", a: "₹700", b: "₹600", win: "b" },
    ],
    take: "Pick Kasauli if you want cafés and an easy bus. Pick Lansdowne if budget matters more than food.",
  },
  "kasauli|chakrata": {
    a: comparePlaces.kasauli, b: comparePlaces.chakrata,
    rows: [
      { label: "Cost each", a: "₹3,800", b: "₹3,500", win: "b" },
      { label: "Travel", a: "5h bus", b: "7h bus + cab", win: "a" },
      { label: "Weather", a: "16°C sunny", b: "14°C sunny", win: null },
      { label: "Crowd", a: "Low", b: "Very low", win: "b" },
      { label: "Stay a night", a: "₹700", b: "₹550", win: "b" },
    ],
    take: "Pick Kasauli for cafés and an easier bus. Pick Chakrata for pine forests and almost no crowds.",
  },
  "lansdowne|chakrata": {
    a: comparePlaces.lansdowne, b: comparePlaces.chakrata,
    rows: [
      { label: "Cost each", a: "₹3,200", b: "₹3,500", win: "a" },
      { label: "Travel", a: "6h bus", b: "7h bus + cab", win: "a" },
      { label: "Weather", a: "Light rain", b: "14°C sunny", win: "b" },
      { label: "Crowd", a: "Medium", b: "Very low", win: "b" },
      { label: "Stay a night", a: "₹600", b: "₹550", win: "b" },
    ],
    take: "Pick Lansdowne to save money and an hour of travel. Pick Chakrata for better weather and real quiet.",
  },
};
export const compare = comparePairs["kasauli|lansdowne"];

export const placeDetails = {
  id: "kasauli",
  tag: { label: "Best match", icon: "sparkle" },
  cta: "Save & share",
  name: "Kasauli, Himachal",
  distance: "290 km from Delhi NCR · about 5h 30m by road",
  slides: [
    "hills.png",
    "cafes.png",
    "chill.png",
    "kasauli-4.png",
  ],
  reasons: [
    { budget: true, title: "Fits your ₹3–6k budget", sub: "₹3,800 each for bus, stay and food" },
    { title: "Quiet cafés, like your vibe", sub: "Mall Road has 6 cafés, most open by 9 am" },
    { title: "Back by Sunday 10 pm", sub: "Overnight bus both ways, 0 leaves needed" },
  ],
  review: {
    initials: "RS",
    handle: "@riya.wanders",
    quote:
      "“Mall Road is packed after 5 pm — walk Gilbert Trail in the morning instead. Bus was on time.”",
    meta: "Went 4 days ago · from Delhi · 3 friends",
  },
  route: { distance: "290 km · 5h 30m drive", via: "Delhi NCR → Kasauli via NH 44", from: "Delhi NCR", to: "Kasauli" },
  transport: [
    { icon: "bus", title: "Overnight Volvo · Kashmere Gate", sub: "10:30 pm → 4:00 am · 5h 30m", price: "₹850" },
    { icon: "train", title: "Kalka Shatabdi · New Delhi", sub: "7:40 am → 11:45 am · then 1h cab", price: "₹1,050" },
    { icon: "car", title: "Drive via NH 44", sub: "6h 10m · tolls ~₹450", price: "₹2,400" },
  ],
  stay: { name: "Pine View homestay", sub: "2 nights · 1.2 km from Mall Road", price: "₹1,400", priceSub: "/ night · fits budget", img: "chill.png" },
  price: "₹3,800 / person",
  priceSub: "₹15,200 for 4 · see breakdown",
};

/* Figma: 12 Place details · Lansdowne */
export const placeDetailsLansdowne = {
  id: "lansdowne",
  tag: { label: "Cheapest", icon: "rupee" },
  cta: "Save to Trips",
  name: "Lansdowne, Uttarakhand",
  distance: "250 km from Delhi NCR · about 6h by road",
  slides: [
    "beaches.png",
    "spiritual.png",
    "chill.png",
    "kasauli-4.png",
  ],
  reasons: [
    { title: "Cheapest of your 3 picks", sub: "₹3,200 each for bus, stay and food" },
    { title: "Lake walks & a quiet cantonment", sub: "Bhulla Lake and Tip-n-Top, both walkable" },
    { title: "Light rain on Saturday", sub: "Indoor café plan ready if it pours" },
  ],
  review: {
    initials: "RS",
    handle: "@riya.wanders",
    quote: "“Bhulla Lake is calm early morning. Evenings get misty — carry a light rain jacket.”",
    meta: "Went 4 days ago · from Delhi · 3 friends",
  },
  route: { distance: "250 km · 6h drive", via: "Delhi NCR → Lansdowne via Kotdwar", from: "Delhi NCR", to: "Lansdowne" },
  transport: [
    { icon: "bus", title: "Overnight bus · Kashmere Gate", sub: "10:00 pm → 4:00 am · 6h", price: "₹750" },
    { icon: "train", title: "Garhwal Express · to Kotdwar", sub: "10:30 pm → 5:20 am · then 1h cab", price: "₹1,050" },
    { icon: "car", title: "Drive via Meerut & Kotdwar", sub: "6h · tolls ~₹350", price: "₹2,400" },
  ],
  stay: { name: "Lake View cottage", sub: "2 nights · 400 m from Bhulla Lake", price: "₹1,200", priceSub: "/ night · fits budget", img: "chill.png" },
  price: "₹3,200 / person",
  priceSub: "₹12,800 for 4 · see breakdown",
};

export const groupShare = {
  title: "Ask your group on WhatsApp",
  body: "We write the message for you. Friends just reply in the chat — no app or login needed.",
  preview: {
    heading: "Weekend plan · reply A or B",
    lines: [
      "A) Kasauli — ₹3,800 each · 5h bus · sunny",
      "B) Lansdowne — ₹3,200 each · 6h bus · light rain",
      "Reply by tonight, 9 pm",
    ],
    link: "untrail.app/t/k7x2",
  },
  toggles: [
    { id: "cost", label: "Show cost per person", on: true },
    { id: "replyby", label: "Add a reply-by time", on: true },
  ],
};

export const decide = {
  title: "Did your group decide?",
  body: "Tell us what you picked on WhatsApp and we’ll finish the plan.",
  options: [
    { id: "kasauli", name: "Kasauli", sub: "Riya and Kabir voted A" },
    { id: "lansdowne", name: "Lansdowne", sub: "Cheaper, Neha’s pick" },
    { id: "undecided", name: "Not decided yet", sub: "Remind the group instead" },
  ],
  hint: "Not decided? We’ll send a gentle reminder with the same link.",
};

/* ---------------- Flow 5 · The plan, swaps & your trips ---------------- */

export const weekendPlan = {
  refine: ["More relaxed", "Add food", "Cheaper stay"],
  // Quick-suggestion chips fill the Ask AI bar with these prompts (same order as refine)
  aiPrompts: ["make Saturday more relaxed", "add more food stops", "find a cheaper stay"],
};

export const savedTrip = {
  tip: "Planned in 2 min 10 s — that usually takes 10–15 tabs and an evening.",
};

export const myTrips = {
  rain: { title: "Rain likely Sat evening", sub: "An indoor café plan is ready", cta: "Use rain plan" },
  waiting: { title: "Lansdowne vs Chakrata", sub: "Asked on WhatsApp · 1 day ago", cta: "We picked" },
  drafts: [{ title: "Rishikesh · long weekend", sub: "Plan 70% ready · resume where you left", img: "spiritual.png" }],
  ideasNote: "Places you've hearted or saved from reels. We'll tell you when one fits a free weekend.",
  ideas: [
    { id: "kasol", name: "Kasol, Himachal", sub: "11h from Delhi · best Mar–Jun", tag: { tone: "warning", icon: "calendar", label: "Best for a long weekend" }, img: "adventure.png", long: true,
      facts: [["bus", "Travel", "11h overnight bus"], ["rupee", "Cost", "₹4,900 each"], ["sun", "Weather", "14°C sunny"]], why: "Riverside cafés and easy walks to Chalal. Too far for a normal weekend, right for three days." },
    { id: "gokarna", name: "Gokarna, Karnataka", sub: "Flight + 3h cab · best Oct–Mar", tag: { tone: "warning", icon: "alertTriangle", label: "Long weekend only" }, img: "gokarna.png", long: true,
      facts: [["clockLine", "Travel", "Flight to Goa + 3h cab"], ["rupee", "Cost", "₹11,500 each"], ["sun", "Weather", "31°C clear"]], why: "Quiet beaches joined by a cliff walk. The flight takes most of the budget, so give it three days." },
    { id: "chakrata", name: "Chakrata, Uttarakhand", sub: "7h from Delhi · very few crowds", tag: { tone: "gem", icon: "sparkle", label: "Hidden gem" }, img: "waterfalls.png" },
    { id: "landour", name: "Landour, Mussoorie", sub: "7h from Delhi · cafés & walks", tag: { tone: "success", icon: "check", label: "Doable this weekend" }, img: "cafes.png",
      facts: [["bus", "Travel", "7h bus + cab"], ["rupee", "Cost", "₹4,100 each"], ["sun", "Weather", "13°C clear"]], why: "The quiet side of Mussoorie. Bakeries, bookshops and a flat loop walk through the deodars." },
  ],
  past: [{ title: "Neemrana Fort · Sep", sub: "Rate it & add photos — helps the next traveller", img: "heritage.png" }],
  empty: {
    title: "No trip ideas yet",
    body: "Tap the heart on any place, or share a reel from Instagram to untrail. It will wait here until a free weekend fits.",
    cta: "Explore places",
    link: "How to save a reel from Instagram",
  },
};

/* ---------------- Flow 6 · Explore, reels & profile ---------------- */

/* Hidden-gems feed (Explore). Chakrata is from the Figma; others are plausible samples. */
export const gems = [
  {
    id: "chakrata", name: "Chakrata, Uttarakhand", short: "Chakrata", img: "waterfalls.png",
    hours: 7, price: 3500, doable: true,
    travel: "7h by bus or car · ₹3,500 each", weather: "14°C sunny · very few crowds",
    take: "Pine forests and Tiger Falls — about 40 visitors a week, vs 2,000+ in Mussoorie.",
    by: "@riya.wanders · verified trip · 4 days ago",
    distance: "320 km from Delhi NCR · about 7h by road",
    vs: "Mussoorie",
    rows: [
      { label: "Visitors / week", a: "~40", b: "2,000+", win: "a" },
      { label: "Cost each", a: "₹3,500", b: "₹4,800", win: "a" },
      { label: "Travel", a: "7h", b: "6h", win: "b" },
      { label: "Roads", a: "Narrow, slow", b: "Good", win: "b" },
    ],
    route: { distance: "320 km · 7h drive", via: "Delhi NCR → Chakrata via Dehradun" },
    review: { initials: "RS", handle: "@riya.wanders", quote: "“Start for Tiger Falls by 10, the last stretch is a 20-minute walk down. Carry cash, ATMs are rare.”", meta: "Went 4 days ago · from Delhi · 3 friends" },
    gallery: ["waterfalls.png", "adventure.png", "hills.png", "chill.png"],
  },
  {
    id: "kanatal", name: "Kanatal, Uttarakhand", short: "Kanatal", img: "adventure.png",
    hours: 7, price: 3900, doable: true,
    travel: "7h by car · ₹3,900 each", weather: "11°C clear · quiet on weekends",
    take: "Ridge camps facing the snow peaks and the Surkanda Devi trek — without Mussoorie's traffic.",
    by: "@trailsbyneha · verified trip · 1 week ago",
    distance: "300 km from Delhi NCR · about 7h by road",
    vs: "Mussoorie",
    rows: [
      { label: "Visitors / week", a: "~150", b: "2,000+", win: "a" },
      { label: "Cost each", a: "₹3,900", b: "₹4,800", win: "a" },
      { label: "Travel", a: "7h", b: "6h", win: "b" },
      { label: "Stays", a: "Camps, cottages", b: "Hotels", win: null },
    ],
    route: { distance: "300 km · 7h drive", via: "Delhi NCR → Kanatal via Rishikesh" },
    review: { initials: "NK", handle: "@trailsbyneha", quote: "“Sunrise from the ridge camp was the best part. Carry a warm layer — it drops to 4°C at night.”", meta: "Went 1 week ago · from Gurugram · 4 friends" },
    gallery: ["adventure.png", "hills.png", "kasauli-4.png", "chill.png"],
  },
  {
    id: "mukteshwar", name: "Mukteshwar, Uttarakhand", short: "Mukteshwar", img: "beaches.png",
    hours: 8, price: 4200, doable: false,
    travel: "8h by bus · ₹4,200 each", weather: "12°C sunny · crowd low",
    take: "Orchards, a 350-year-old temple and Chauli ki Jali cliffs — stays under ₹1,500 a night.",
    by: "@kabir.outdoors · verified trip · 6 days ago",
    distance: "345 km from Delhi NCR · about 8h by road",
    vs: "Nainital",
    rows: [
      { label: "Visitors / week", a: "~300", b: "5,000+", win: "a" },
      { label: "Cost each", a: "₹4,200", b: "₹4,500", win: "a" },
      { label: "Travel", a: "8h", b: "7h", win: "b" },
      { label: "Stays", a: "Homestays", b: "Hotels", win: null },
    ],
    route: { distance: "345 km · 8h drive", via: "Delhi NCR → Mukteshwar via Haldwani" },
    review: { initials: "KS", handle: "@kabir.outdoors", quote: "“Book the overnight Volvo to Haldwani — the cab up the hill takes another 2.5 hours.”", meta: "Went 6 days ago · from Noida · 2 friends" },
    gallery: ["beaches.png", "spiritual.png", "hills.png", "chill.png"],
  },
  {
    id: "tijara", name: "Tijara Fort, Rajasthan", short: "Tijara", img: "heritage.png",
    hours: 3, price: 3200, doable: true,
    travel: "3h by car · ₹3,200 each", weather: "26°C sunny · crowd low",
    take: "A restored hill fort with terraced gardens — the closest quiet getaway from Delhi.",
    by: "@meera.goes · verified trip · 3 days ago",
    distance: "110 km from Delhi NCR · about 3h by road",
    vs: "Neemrana",
    rows: [
      { label: "Visitors / week", a: "~120", b: "1,500+", win: "a" },
      { label: "Cost each", a: "₹3,200", b: "₹5,500", win: "a" },
      { label: "Travel", a: "3h", b: "2.5h", win: "b" },
      { label: "Vibe", a: "Quiet, slow", b: "Busy", win: "a" },
    ],
    route: { distance: "110 km · 3h drive", via: "Delhi NCR → Tijara via NH 48" },
    review: { initials: "MG", handle: "@meera.goes", quote: "“Go for the sunset from the top terrace. Weekday rates are almost half.”", meta: "Went 3 days ago · from Delhi · 4 friends" },
    gallery: ["heritage.png", "kasauli-4.png", "cafes.png", "chill.png"],
  },
];

export const reelCheck = {
  sampleLink: "instagram.com/reel/C8xQ2wLp3",
  found: {
    name: "Kasol, Himachal", reels: 3,
    rows: [
      { icon: "clockLine", label: "Travel", value: "11h overnight bus", warn: true },
      { icon: "rupee", label: "Cost", value: "₹4,900 each" },
      { icon: "sun", label: "Weather", value: "14°C sunny" },
      { icon: "users", label: "Crowd", value: "Very low" },
    ],
    hint: "Too far for two days. The long weekend on 31 Oct gives you enough time, with 0 leaves.",
  },
};

export const profilePage = {
  name: "Aarav Sharma",
  initials: "AS",
  freeWeekends: { title: "Your free weekends", sub: "We’ll ping you 10 days before each one" },
  rows: [
    { id: "prefs", icon: "sliders", title: "Weekend preferences", sub: "Vibe, budget, how offbeat" },
    { id: "city", icon: "mapPin", title: "Starting city", sub: "Delhi NCR" },
    { id: "notifs", icon: "bell", title: "Notifications", sub: "Long weekends, weather changes" },
    { id: "help", icon: "info", title: "Help & feedback", sub: "Tell us what to improve" },
  ],
};

/* Defaults mirror the Figma "selected" states so the wizard starts valid. */
export const onboardingDefaults = {
  startCity: null,
  getaway: "weekends",
  company: "Friends",
  vibes: ["hills", "cafes"],
  budget: "₹3–6k",
  transport: ["Bus", "Train"],
  offbeat: "A mix",
};
