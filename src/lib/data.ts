import type { Diet, Meal, Plan, Restaurant } from "./types";

export const CONFIG = {
  individualOverhead: 45,
  expiryWarnDays: 5,
  maxPauseDays: 10,
  individualDeliveryFee: 35,
  batchRunCost: 300,
};

export const PLANS: Plan[] = [
  { id: "starter", name: "Starter Pass", credits: 5, price: 449, validityDays: 15, rolloverMax: 0,
    perks: ["All partner restaurants", "Skip planned meals anytime", "Pause up to 10 days", "No rollover"] },
  { id: "smart", name: "Smart Pass", credits: 10, price: 899, validityDays: 30, rolloverMax: 2,
    perks: ["All partner restaurants", "Skip planned meals anytime", "Pause up to 10 days", "Roll over up to 2 credits"] },
  { id: "value", name: "Value Pass", credits: 20, price: 1699, validityDays: 30, rolloverMax: 4,
    perks: ["All partner restaurants", "Skip planned meals anytime", "Pause up to 10 days", "Roll over up to 4 credits"] },
];

export const COLLEGES = ["Alliance University, Bengaluru", "Demo Institute of Technology", "Sample State University"];
export const CAMPUSES = ["Main Campus", "North Campus", "City Campus"];
export const FOOD_PREFS = ["South Indian", "North Indian", "Rice bowls", "Paneer", "Chicken", "Healthy", "High protein", "Wraps & rolls", "Spicy", "Light meals"];
export const PICKUP_POINTS = ["Main Gate Kiosk", "Hostel Block A Lobby", "Library Canteen Counter"];
export const DELIVERY_WINDOWS = ["12:30–13:00", "13:30–14:00", "14:30–15:00", "19:30–20:00", "20:30–21:00"];
export const WINDOW_LOAD: Record<string, number> = {
  "12:30–13:00": 18, "13:30–14:00": 26, "14:30–15:00": 9, "19:30–20:00": 21, "20:30–21:00": 30,
};

export const RESTAURANTS: Restaurant[] = [
  { id: "r1", name: "Campus Kitchen", cuisine: "North Indian", rating: 4.2, prepMins: 15, distanceKm: 0.2, emoji: "🍛", tint: "from-orange-100 to-amber-50" },
  { id: "r2", name: "Healthy Bowl Co.", cuisine: "Healthy bowls", rating: 4.4, prepMins: 18, distanceKm: 0.6, emoji: "🥗", tint: "from-green-100 to-lime-50" },
  { id: "r3", name: "South Spice Kitchen", cuisine: "South Indian", rating: 4.3, prepMins: 12, distanceKm: 0.4, emoji: "🥞", tint: "from-yellow-100 to-orange-50" },
  { id: "r4", name: "Daily Thali House", cuisine: "Thali", rating: 4.1, prepMins: 20, distanceKm: 0.9, emoji: "🍱", tint: "from-red-100 to-orange-50" },
  { id: "r5", name: "Protein Plate", cuisine: "High protein", rating: 4.5, prepMins: 22, distanceKm: 1.1, emoji: "💪", tint: "from-sky-100 to-indigo-50" },
  { id: "r6", name: "Urban Bites", cuisine: "Wraps & rolls", rating: 4.0, prepMins: 14, distanceKm: 0.5, emoji: "🌯", tint: "from-rose-100 to-orange-50" },
];

const M = (id: string, restaurantId: string, name: string, price: number, diet: Meal["diet"], protein: number, category: string, popular: boolean, emoji: string): Meal =>
  ({ id, restaurantId, name, price, diet, protein, category, popular, emoji });

export const MEALS: Meal[] = [
  M("m1", "r1", "Rajma Chawal Combo", 85, "veg", 16, "North Indian Thali", true, "🍛"),
  M("m2", "r1", "Paneer Butter Masala + 2 Roti", 110, "veg", 22, "Paneer", true, "🧀"),
  M("m3", "r1", "Chicken Curry Rice Bowl", 115, "nonveg", 28, "Chicken", false, "🍗"),
  M("m4", "r1", "Egg Bhurji Roll", 70, "egg", 14, "Wraps & Rolls", false, "🌯"),
  M("m5", "r2", "Quinoa Veggie Bowl", 119, "vegan", 15, "Healthy", false, "🥗"),
  M("m6", "r2", "Grilled Paneer Salad Bowl", 125, "veg", 26, "High-Protein Veg", false, "🥙"),
  M("m7", "r2", "Sprouts & Chana Bowl", 79, "vegan", 18, "High-Protein Veg", true, "🥣"),
  M("m8", "r2", "Grilled Chicken Rice Bowl", 129, "nonveg", 34, "Chicken", false, "🍗"),
  M("m9", "r3", "Mini Meals (Sambar Rice + Curd Rice)", 75, "veg", 11, "South Indian", true, "🍚"),
  M("m10", "r3", "Masala Dosa Combo", 65, "veg", 8, "South Indian", true, "🥞"),
  M("m11", "r3", "Idli Vada Plate", 55, "veg", 9, "South Indian", false, "🍘"),
  M("m12", "r3", "Lemon Rice + Egg Curry", 90, "egg", 17, "South Indian", false, "🍋"),
  M("m13", "r4", "Veg Thali (Dal, Sabzi, 3 Roti, Rice)", 99, "veg", 18, "North Indian Thali", true, "🍱"),
  M("m14", "r4", "Deluxe Paneer Thali", 119, "veg", 24, "Paneer", false, "🍱"),
  M("m15", "r4", "Chicken Thali", 125, "nonveg", 30, "Chicken", false, "🍗"),
  M("m16", "r4", "Dal Tadka Rice", 72, "veg", 13, "Rice Bowl", false, "🍲"),
  M("m17", "r5", "Soya Chunk Protein Bowl", 105, "veg", 32, "High-Protein Veg", true, "💪"),
  M("m18", "r5", "Paneer Tikka Wrap", 99, "veg", 24, "Wraps & Rolls", false, "🌯"),
  M("m19", "r5", "Egg White Omelette Plate", 89, "egg", 22, "High-Protein Veg", false, "🍳"),
  M("m20", "r5", "Chicken Tikka Wrap", 109, "nonveg", 30, "Wraps & Rolls", false, "🌯"),
  M("m21", "r6", "Veg Kathi Roll", 69, "veg", 10, "Wraps & Rolls", true, "🌯"),
  M("m22", "r6", "Chole Rice Bowl", 79, "veg", 14, "Rice Bowl", false, "🍛"),
  M("m23", "r6", "Schezwan Egg Fried Rice", 95, "egg", 16, "Rice Bowl", false, "🍳"),
  M("m24", "r6", "Butter Chicken Rice Bowl", 119, "nonveg", 29, "Chicken", false, "🍗"),
];

export const planById = (id: string) => PLANS.find((p) => p.id === id);
export const mealById = (id: string) => MEALS.find((m) => m.id === id);
export const restaurantById = (id: string) => RESTAURANTS.find((r) => r.id === id);

export function compatible(diet: Diet, m: Meal) {
  if (diet === "Vegan") return m.diet === "vegan";
  if (diet === "Vegetarian") return m.diet === "veg" || m.diet === "vegan";
  if (diet === "Eggetarian") return m.diet !== "nonveg";
  return true;
}

export function batchInfo(window: string) {
  const n = WINDOW_LOAD[window] ?? 6;
  return { n, batched: Math.round(CONFIG.batchRunCost / n), individual: CONFIG.individualDeliveryFee };
}