/* plans.js — sample itineraries, one per place you can pick.
 * `cost` is per person. A plan's price is always the sum of its stops + LOCAL,
 * so swaps, AI edits and the cost breakdown can never disagree.
 */

export const LOCAL = 50; // autos, water, small things

/* The weekends you can plan for (prototype "today" is Tue 21 Oct). */
export const weekends = [
  { id: "this", chip: "This weekend", range: "Fri 24 – Sun 26 Oct", inDays: "In 3 days" },
  { id: "next", chip: "Next weekend", range: "Fri 31 Oct – Sun 2 Nov", inDays: "In 10 days", note: "Long weekend" },
  { id: "nov7", chip: "7–9 Nov", range: "Fri 7 – Sun 9 Nov", inDays: "In 17 days" },
  { id: "nov14", chip: "14–16 Nov", range: "Fri 14 – Sun 16 Nov", inDays: "In 24 days" },
  { id: "nov21", chip: "21–23 Nov", range: "Fri 21 – Sun 23 Nov", inDays: "In 31 days" },
];

const out = (time, title, sub, cost, icon = "bus") => ({ id: "bus-out", type: "travel", icon, time, title, sub, cost });
const back = (time, title, sub, cost, icon = "bus") => ({ id: "bus-back", type: "travel", icon, time, title, sub, cost });
const stay = (time, name, cost) => ({ id: "checkin", type: "stay", icon: "bed", time, title: `Check in · ${name}`, cost });
const act = (id, kind, icon, time, title, sub, cost) => ({ id, type: "activity", kind, icon, time, title, sub, cost });

export const plans = {
  kasauli: {
    name: "Kasauli", img: "hills.png", weather: "sunny", hours: "5h bus", stayName: "Pine View homestay",
    leave: "Leave by 9:45 pm Fri · ISBT Kashmere Gate", travelLine: "Overnight bus Fri 10:30 pm",
    days: [
      { label: "FRI NIGHT", stops: [out("10:30 pm", "Overnight bus", "Kashmere Gate · 5h · ₹850", 850)] },
      { label: "SATURDAY", stops: [
        stay("6:00 am", "Pine View", 1400),
        act("morning", "fun", "walk", "10:00 am", "Gilbert Trail walk", "2 hrs · free · easy", 0),
        act("lunch", "food", "food", "1:30 pm", "Lunch on Mall Road", "≈ ₹400 per person", 400),
        act("evening", "fun", "sun", "5:30 pm", "Sunset at Sunset Point", "1 hr · free · 20 min walk", 0),
      ] },
      { label: "SUNDAY", stops: [
        act("breakfast", "food", "coffee", "9:00 am", "Breakfast at a Mall Road café", "≈ ₹250 per person", 250),
        back("4:00 pm", "Bus back to Delhi", "Reach Kashmere Gate by 10 pm · ₹850", 850),
      ] },
    ],
    cafe: "Café hop on Upper Mall",
    stays: [
      { name: "Pine View", cost: 1400, note: "1.2 km from Mall Road" },
      { name: "Hilltop Hostel", cost: 1000, note: "Private room, shared kitchen" },
      { name: "Colonial House", cost: 2600, note: "Heritage rooms, valley view" },
    ],
    outs: [
      { time: "10:30 pm", title: "Overnight bus", sub: "Kashmere Gate · 5h · ₹850", cost: 850, icon: "bus" },
      { time: "9:45 pm", title: "Semi-sleeper bus", sub: "Kashmere Gate · 6h · ₹650", cost: 650, icon: "bus" },
      { time: "9:30 pm", title: "Overnight train + cab", sub: "New Delhi → Kalka · 7h · ₹1,050", cost: 1050, icon: "train" },
    ],
    swaps: [
      { title: "Heritage walk & brewery", sub: "2 hrs · ₹200 each", cost: 200, icon: "walk", kind: "fun", img: "heritage.png", note: { solo: "Easy to join alone", other: "Popular with friend groups" } },
      { title: "Church & Mall Road walk", sub: "1.5 hrs · free", cost: 0, icon: "walk", kind: "fun", img: "cafes.png", note: "Easy, great for photos" },
      { title: "Picnic at Monkey Point", sub: "2 hrs · ₹100 each", cost: 100, icon: "sun", kind: "fun", img: "hills.png", note: "Quiet views, carry snacks" },
    ],
  },
  lansdowne: {
    name: "Lansdowne", img: "beaches.png", weather: "light rain", hours: "6h bus", stayName: "Lake View cottage",
    leave: "Leave by 9:15 pm Fri · ISBT Kashmere Gate", travelLine: "Overnight bus Fri 10:00 pm",
    days: [
      { label: "FRI NIGHT", stops: [out("10:00 pm", "Overnight bus", "Kashmere Gate · 6h · ₹750", 750)] },
      { label: "SATURDAY", stops: [
        stay("6:30 am", "Lake View", 1200),
        act("morning", "fun", "walk", "10:00 am", "Bhulla Lake walk", "1.5 hrs · free · easy", 0),
        act("lunch", "food", "food", "1:30 pm", "Lunch in Sadar Bazaar", "≈ ₹250 per person", 250),
        act("evening", "fun", "sun", "5:15 pm", "Tip-n-Top viewpoint", "1 hr · free · 25 min walk", 0),
      ] },
      { label: "SUNDAY", stops: [
        act("breakfast", "food", "coffee", "9:00 am", "Breakfast by the lake", "≈ ₹200 per person", 200),
        back("3:30 pm", "Bus back to Delhi", "Reach Kashmere Gate by 10 pm · ₹750", 750),
      ] },
    ],
    cafe: "Tea stop near St Mary’s Church",
    stays: [
      { name: "Lake View", cost: 1200, note: "400 m from Bhulla Lake" },
      { name: "Oak Hostel", cost: 800, note: "Private room, common lounge" },
      { name: "Fairydale House", cost: 2400, note: "Old bungalow, pine garden" },
    ],
    outs: [
      { time: "10:00 pm", title: "Overnight bus", sub: "Kashmere Gate · 6h · ₹750", cost: 750, icon: "bus" },
      { time: "9:30 pm", title: "Semi-sleeper bus", sub: "Anand Vihar · 7h · ₹550", cost: 550, icon: "bus" },
      { time: "10:15 pm", title: "Overnight train + cab", sub: "Delhi → Kotdwar · 8h · ₹950", cost: 950, icon: "train" },
    ],
    swaps: [
      { title: "Regimental museum visit", sub: "1 hr · ₹100 each", cost: 100, icon: "walk", kind: "fun", img: "heritage.png", note: "Indoors, good if it rains" },
      { title: "Forest walk to Tarkeshwar", sub: "2 hrs · free", cost: 0, icon: "walk", kind: "fun", img: "spiritual.png", note: "Quiet temple in a cedar grove" },
      { title: "Boating on Bhulla Lake", sub: "45 min · ₹150 each", cost: 150, icon: "sun", kind: "fun", img: "beaches.png", note: "Best before noon" },
    ],
  },
  chakrata: {
    name: "Chakrata", img: "waterfalls.png", weather: "sunny", hours: "7h bus + cab", stayName: "Deodar homestay",
    leave: "Leave by 8:15 pm Fri · ISBT Kashmere Gate", travelLine: "Overnight bus + cab Fri 9:00 pm",
    days: [
      { label: "FRI NIGHT", stops: [out("9:00 pm", "Overnight bus + shared cab", "Kashmere Gate · 7h · ₹700", 700)] },
      { label: "SATURDAY", stops: [
        stay("6:00 am", "Deodar", 1100),
        act("morning", "fun", "walk", "10:00 am", "Tiger Falls walk", "3 hrs · ₹300 with guide", 300),
        act("lunch", "food", "food", "2:00 pm", "Pahadi lunch at the market", "≈ ₹450 per person", 450),
        act("evening", "fun", "sun", "5:15 pm", "Sunset at Deoban", "1.5 hrs · free", 0),
      ] },
      { label: "SUNDAY", stops: [
        act("breakfast", "food", "coffee", "8:30 am", "Breakfast at the homestay", "≈ ₹200 per person", 200),
        back("2:30 pm", "Cab + bus back to Delhi", "Reach Kashmere Gate by 10 pm · ₹700", 700),
      ] },
    ],
    cafe: "Chai and maggi at Chilmiri Neck",
    stays: [
      { name: "Deodar", cost: 1100, note: "Family-run, pine views" },
      { name: "Camp Kanasar", cost: 800, note: "Tents with bedding" },
      { name: "Forest Rest House", cost: 1900, note: "Old rest house, big lawn" },
    ],
    outs: [
      { time: "9:00 pm", title: "Overnight bus + shared cab", sub: "Kashmere Gate · 7h · ₹700", cost: 700, icon: "bus" },
      { time: "8:30 pm", title: "Overnight train + cab", sub: "Delhi → Dehradun · 9h · ₹950", cost: 950, icon: "train" },
      { time: "9:30 pm", title: "Private cab", sub: "Door to door · 7h · ₹1,900", cost: 1900, icon: "car" },
    ],
    swaps: [
      { title: "Kanasar deodar forest", sub: "2 hrs · free", cost: 0, icon: "walk", kind: "fun", img: "waterfalls.png", note: "Trees that are centuries old" },
      { title: "Chilmiri Neck viewpoint", sub: "1 hr · free", cost: 0, icon: "sun", kind: "fun", img: "adventure.png", note: "Easy walk, wide views" },
      { title: "Village walk with a local", sub: "2 hrs · ₹200 each", cost: 200, icon: "walk", kind: "fun", img: "hills.png", note: "Meet the people who live here" },
    ],
  },
};

/* Works for any place, any slot. */
export const sharedSwaps = [
  { title: "Sleep in + café breakfast", sub: "Relaxed · ₹200 each", cost: 200, icon: "coffee", kind: "food", img: "chill.png", note: "Best after an overnight bus" },
  { title: "Rest at the homestay", sub: "Free time", cost: 0, icon: "bed", kind: "fun", img: "chill.png", note: "Recharge before the evening" },
];

/* Per-person cost split for places without a full plan. */
export const costSplits = {
  kanatal: { travel: 1600, stay: 1400, food: 850 },
  mukteshwar: { travel: 1700, stay: 1500, food: 950 },
  tijara: { travel: 800, stay: 1800, food: 550 },
};
