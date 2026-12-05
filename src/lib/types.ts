export type Diet = "Vegetarian" | "Non-Vegetarian" | "Eggetarian" | "Vegan";
export type MealDiet = "veg" | "egg" | "nonveg" | "vegan";
export type Mode = "pickup" | "delivery";

export interface Restaurant {
  id: string; name: string; cuisine: string; rating: number;
  prepMins: number; distanceKm: number; emoji: string; tint: string;
}
export interface Meal {
  id: string; restaurantId: string; name: string; price: number;
  diet: MealDiet; protein: number; category: string; popular: boolean; emoji: string;
}
export interface Plan {
  id: string; name: string; credits: number; price: number;
  validityDays: number; rolloverMax: number; perks: string[];
}
export interface Student {
  name: string; email: string; college: string; campus: string; phone: string;
  diet: Diet; budget: number; prefs: string[]; verified: boolean; verifiedVia: string;
}
export interface Subscription {
  planId: string; startedAt: string; validUntil: string; paused: boolean;
  pausedAt?: string; pauseDaysUsed: number; creditValue: number;
}
export interface LedgerEntry {
  id: string; type: "purchase" | "redeem" | "refund" | "expire" | "rollover";
  credits: number; amount?: number; ref?: string; note: string; at: string;
}
export interface Scheduled {
  id: string; mealId: string; date: string; slot: string; mode: Mode;
  pickupLocation?: string; status: "planned" | "paused" | "skipped" | "cancelled" | "confirmed";
  createdAt: string;
}
export interface Order {
  id: string; mealId: string; restaurantId: string; mode: Mode; slot: string;
  pickupLocation?: string; code: string; status: "confirmed" | "completed" | "cancelled";
  price: number; creditValue: number; requestId?: string; scheduleId?: string; at: string;
}
export interface Day { classEnd: string; lunch: string; dinner: string }
export interface DB {
  student: Student | null; subscription: Subscription | null; ledger: LedgerEntry[];
  scheduled: Scheduled[]; orders: Order[]; timetable: Record<string, Day>; rejected: string[];
}
export interface Derived {
  balance: number; purchased: number; redeemed: number; skipped: number;
  active: boolean; expired: boolean; paused: boolean; daysLeft: number;
  plan: Plan | null; notices: string[]; savings: number; spend: number;
  topCategory: string; topRestaurant: string;
  byCategory: Record<string, number>; byRestaurant: Record<string, number>; usagePct: number;
}