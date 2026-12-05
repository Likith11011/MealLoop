import { CONFIG, DELIVERY_WINDOWS, PICKUP_POINTS, PLANS, mealById, planById } from "./data";
import type { DB, Day, Derived, Order, Subscription } from "./types";

class Err extends Error {}
const fail = (m: string): never => { throw new Err(m); };
const DAY = 864e5;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;
const iso = (t: number = Date.now()) => new Date(t).toISOString();
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export function emptyDb(): DB {
  const timetable: Record<string, Day> = {};
  DAYS.forEach((d) => (timetable[d] = d === "Tue"
    ? { classEnd: "14:00", lunch: "14:30", dinner: "20:30" }
    : { classEnd: "13:00", lunch: "13:30", dinner: "20:00" }));
  return { student: null, subscription: null, ledger: [], scheduled: [], orders: [], timetable, rejected: [] };
}

export function normalize(raw: any): DB {
  const base = emptyDb();
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.ledger)) return base;
  return {
    ...base, ...raw,
    scheduled: Array.isArray(raw.scheduled) ? raw.scheduled : [],
    orders: Array.isArray(raw.orders) ? raw.orders : [],
    rejected: Array.isArray(raw.rejected) ? raw.rejected : [],
    timetable: raw.timetable && typeof raw.timetable === "object" ? raw.timetable : base.timetable,
  };
}

export const balance = (db: DB) => db.ledger.reduce((s, e) => s + e.credits, 0);
const isExpired = (s: Subscription) => new Date(s.validUntil).getTime() < Date.now();

function seedDemo(): DB {
  const db = emptyDb();
  const t = Date.now();
  const at = (d: number) => iso(t - d * DAY);
  const plan = planById("smart")!;
  db.student = {
    name: "Likith", email: "likith@student.demo.ac.in", college: "Alliance University, Bengaluru",
    campus: "Main Campus", phone: "9876543210", diet: "Vegetarian", budget: 110,
    prefs: ["South Indian", "High protein"], verified: true, verifiedVia: "College email (simulated)",
  };
  db.subscription = {
    planId: plan.id, startedAt: at(6), validUntil: iso(t + (plan.validityDays - 6) * DAY),
    paused: false, pauseDaysUsed: 0, creditValue: plan.price / plan.credits,
  };
  db.ledger.push({ id: uid("l"), type: "purchase", credits: plan.credits, amount: plan.price, note: "Smart Pass purchased (simulated payment)", at: at(6) });
  ([["m10", 5, "pickup", "13:30"], ["m13", 4, "delivery", "13:30–14:00"], ["m17", 3, "pickup", "14:30"], ["m21", 1, "pickup", "13:45"]] as const).forEach(([mid, d, mode, slot]) => {
    const m = mealById(mid)!;
    const id = uid("o");
    db.orders.unshift({
      id, mealId: mid, restaurantId: m.restaurantId, mode, slot,
      pickupLocation: mode === "pickup" ? PICKUP_POINTS[0] : undefined,
      code: "ML-" + Math.floor(1000 + Math.random() * 9000), status: "completed",
      price: m.price, creditValue: plan.price / plan.credits, at: at(d),
    });
    db.ledger.push({ id: uid("l"), type: "redeem", credits: -1, ref: id, note: `Redeemed: ${m.name}`, at: at(d) });
  });
  db.scheduled.push({
    id: uid("s"), mealId: "m15", date: iso(t - 2 * DAY).slice(0, 10), slot: "20:00", mode: "delivery",
    status: "skipped", createdAt: at(3),
  });
  return db;
}

function need(db: DB) { return db.student || fail("Complete onboarding first."); }
function activeSub(db: DB): Subscription {
  const s = db.subscription;
  if (!s) return fail("No active membership. Buy a MealLoop pass to get meal credits.");
  if (isExpired(s)) return fail(`Your pass expired on ${s.validUntil.slice(0, 10)}. Buy a new pass to continue.`);
  return s;
}

function run(db: DB, type: string, p: any): any {
  switch (type) {
    case "seedDemo": Object.assign(db, seedDemo()); return {};
    case "reset": Object.assign(db, emptyDb()); return {};

    case "onboard": {
      const name = String(p.name || "").trim();
      if (name.length < 2) fail("Enter your full name.");
      if (!/^\S+@\S+\.\S+$/.test(String(p.email || "").trim())) fail("Enter a valid email address.");
      if (!p.college) fail("Select your college.");
      if (!p.campus) fail("Select your campus.");
      if (!/^[6-9]\d{9}$/.test(String(p.phone || ""))) fail("Enter a valid 10-digit Indian mobile number.");
      if (!["Vegetarian", "Non-Vegetarian", "Eggetarian", "Vegan"].includes(p.diet)) fail("Choose a dietary preference.");
      const budget = Number(p.budget);
      if (!(budget >= 50 && budget <= 300)) fail("Meal budget must be between ₹50 and ₹300.");
      const mail = /\.(edu|ac\.in|edu\.in)$/i.test(String(p.email).trim());
      const sid = String(p.studentId || "").trim();
      if (!mail && sid.length < 5) fail("Simulated verification: use a college email (.edu / .ac.in) or enter a student ID of 5+ characters.");
      db.student = {
        name, email: String(p.email).trim(), college: p.college, campus: p.campus, phone: String(p.phone),
        diet: p.diet, budget, prefs: Array.isArray(p.prefs) ? p.prefs : [],
        verified: true, verifiedVia: mail ? "College email (simulated)" : "Student ID (simulated)",
      };
      return {};
    }

    case "purchase": {
      need(db);
      const plan = PLANS.find((x) => x.id === p.planId) || fail("Unknown plan.");
      const old = db.subscription;
      if (old && !isExpired(old)) fail("You already have an active pass. Use your credits first, or buy a new pass after it expires.");
      const left = balance(db);
      if (left > 0) {
        const keep = Math.min(left, plan.rolloverMax);
        if (left - keep > 0) db.ledger.push({ id: uid("l"), type: "expire", credits: -(left - keep), note: `${left - keep} unused credit(s) expired`, at: iso() });
        if (keep > 0) db.ledger.push({ id: uid("l"), type: "rollover", credits: 0, note: `${keep} credit(s) rolled over (max ${plan.rolloverMax} on ${plan.name})`, at: iso() });
      }
      const t = Date.now();
      db.subscription = { planId: plan.id, startedAt: iso(t), validUntil: iso(t + plan.validityDays * DAY), paused: false, pauseDaysUsed: 0, creditValue: plan.price / plan.credits };
      db.ledger.push({ id: uid("l"), type: "purchase", credits: plan.credits, amount: plan.price, note: `${plan.name} purchased (simulated payment, no money charged)`, at: iso(t) });
      return { planId: plan.id };
    }

    case "pause": {
      const s = activeSub(db);
      if (s.paused) fail("Membership is already paused.");
      if (s.pauseDaysUsed >= CONFIG.maxPauseDays) fail(`You have used all ${CONFIG.maxPauseDays} pause days on this pass.`);
      s.paused = true; s.pausedAt = iso();
      db.scheduled.forEach((x) => { if (x.status === "planned") x.status = "paused"; });
      return {};
    }
    case "resume": {
      const s = activeSub(db);
      if (!s.paused) fail("Membership is not paused.");
      const days = Math.max(1, Math.ceil((Date.now() - new Date(s.pausedAt!).getTime()) / DAY));
      const credit = Math.min(days, CONFIG.maxPauseDays - s.pauseDaysUsed);
      s.validUntil = iso(new Date(s.validUntil).getTime() + credit * DAY);
      s.pauseDaysUsed += credit; s.paused = false; s.pausedAt = undefined;
      db.scheduled.forEach((x) => { if (x.status === "paused") x.status = "planned"; });
      return { extendedDays: credit };
    }

    case "schedule": {
      need(db);
      const m = mealById(p.mealId) || fail("Meal not found.");
      if (!p.date || p.date < iso().slice(0, 10)) fail("Choose today or a future date.");
      if (!["pickup", "delivery"].includes(p.mode)) fail("Choose pickup or delivery.");
      if (p.mode === "delivery" ? !DELIVERY_WINDOWS.includes(p.slot) : !HHMM.test(String(p.slot))) fail("Choose a valid time slot.");
      if (db.scheduled.some((x) => x.date === p.date && x.slot === p.slot && ["planned", "paused"].includes(x.status))) fail("You already have a meal planned in that slot.");
      db.scheduled.push({ id: uid("s"), mealId: m.id, date: p.date, slot: p.slot, mode: p.mode, pickupLocation: p.pickupLocation || PICKUP_POINTS[0], status: db.subscription?.paused ? "paused" : "planned", createdAt: iso() });
      return {};
    }
    case "skip": {
      const s = db.scheduled.find((x) => x.id === p.id) || fail("Scheduled meal not found.");
      if (s.status === "confirmed") fail("This meal is already confirmed as an order. Cancel the order instead.");
      if (!["planned", "paused"].includes(s.status)) fail("Only planned meals can be skipped.");
      s.status = "skipped"; return {};
    }
    case "cancelSchedule": {
      const s = db.scheduled.find((x) => x.id === p.id) || fail("Scheduled meal not found.");
      if (!["planned", "paused"].includes(s.status)) fail("Only planned meals can be removed.");
      s.status = "cancelled"; return {};
    }

    case "order": {
      need(db);
      const sub = activeSub(db);
      if (sub.paused) fail("Membership is paused. Resume it to redeem credits.");
      if (p.requestId) {
        const dup = db.orders.find((o) => o.requestId === p.requestId);
        if (dup) return { orderId: dup.id, duplicate: true };
      }
      if (balance(db) < 1) fail("Insufficient meal credits (0 left). Buy a new pass to continue.");
      const m = mealById(p.mealId) || fail("Meal not found.");
      if (!["pickup", "delivery"].includes(p.mode)) fail("Choose pickup or delivery.");
      if (p.mode === "pickup") {
        if (!PICKUP_POINTS.includes(p.pickupLocation)) fail("Choose a pickup location.");
        if (!HHMM.test(String(p.slot))) fail("Choose a pickup time.");
      } else if (!DELIVERY_WINDOWS.includes(p.slot)) fail("Choose a delivery window.");
      let sched;
      if (p.scheduleId) {
        sched = db.scheduled.find((x) => x.id === p.scheduleId) || fail("Scheduled meal not found.");
        if (db.orders.some((o) => o.scheduleId === sched.id && o.status !== "cancelled")) fail("A credit was already redeemed for this scheduled meal.");
        if (sched.status !== "planned") fail(`This meal is ${sched.status} and cannot be redeemed.`);
      }
      const id = uid("o");
      const order: Order = {
        id, mealId: m.id, restaurantId: m.restaurantId, mode: p.mode, slot: p.slot,
        pickupLocation: p.mode === "pickup" ? p.pickupLocation : undefined,
        code: (p.mode === "pickup" ? "ML-" : "ML-D") + Math.floor(1000 + Math.random() * 9000),
        status: "confirmed", price: m.price, creditValue: sub.creditValue,
        requestId: p.requestId, scheduleId: p.scheduleId, at: iso(),
      };
      db.orders.unshift(order);
      db.ledger.push({ id: uid("l"), type: "redeem", credits: -1, ref: id, note: `Redeemed: ${m.name}`, at: iso() });
      if (sched) sched.status = "confirmed";
      return { orderId: id };
    }
    case "cancelOrder": {
      const o = db.orders.find((x) => x.id === p.id) || fail("Order not found.");
      if (o.status === "cancelled") fail("This order is already cancelled and refunded.");
      if (o.status === "completed") fail("Collected or delivered orders cannot be cancelled.");
      o.status = "cancelled";
      db.ledger.push({ id: uid("l"), type: "refund", credits: 1, ref: o.id, note: `Credit refunded: order ${o.code} cancelled`, at: iso() });
      const s = db.scheduled.find((x) => x.id === o.scheduleId);
      if (s) s.status = "cancelled";
      return {};
    }
    case "collect": {
      const o = db.orders.find((x) => x.id === p.id) || fail("Order not found.");
      if (o.status !== "confirmed") fail("Only confirmed orders can be marked collected.");
      o.status = "completed"; return {};
    }
    case "timetable": {
      const t: Record<string, Day> = {};
      for (const d of DAYS) {
        const v = p.timetable?.[d];
        if (!v || ![v.classEnd, v.lunch, v.dinner].every((x: string) => HHMM.test(x))) fail(`Invalid times for ${d}.`);
        t[d] = { classEnd: v.classEnd, lunch: v.lunch, dinner: v.dinner };
      }
      db.timetable = t; return {};
    }
    case "reject": {
      if (p.mealId && !db.rejected.includes(p.mealId)) db.rejected.push(p.mealId);
      return {};
    }
    default: return fail("Unknown action.");
  }
}

export function handle(db: DB, type: string, payload: any) {
  const work: DB = JSON.parse(JSON.stringify(db));
  try {
    const data = run(work, type, payload || {});
    return { ok: true as const, data, db: work, derived: derive(work) };
  } catch (e) {
    if (e instanceof Err) return { ok: false as const, error: e.message, data: undefined, db, derived: derive(db) };
    throw e;
  }
}

export function derive(db: DB): Derived {
  const sub = db.subscription;
  const bal = balance(db);
  const expired = !!sub && isExpired(sub);
  const daysLeft = sub ? Math.max(0, Math.ceil((new Date(sub.validUntil).getTime() - Date.now()) / DAY)) : 0;
  const plan = sub ? planById(sub.planId) || null : null;
  const live = db.orders.filter((o) => o.status !== "cancelled");
  const purchased = db.ledger.filter((e) => e.type === "purchase").reduce((s, e) => s + e.credits, 0);
  const byCategory: Record<string, number> = {};
  const byRestaurant: Record<string, number> = {};
  let savings = 0;
  live.forEach((o) => {
    const m = mealById(o.mealId);
    if (!m) return;
    byCategory[m.category] = (byCategory[m.category] || 0) + 1;
    byRestaurant[o.restaurantId] = (byRestaurant[o.restaurantId] || 0) + 1;
    savings += o.price + CONFIG.individualOverhead - o.creditValue;
  });
  const top = (r: Record<string, number>) => Object.entries(r).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
  const notices: string[] = [];
  if (sub && !expired && bal > 0 && daysLeft <= CONFIG.expiryWarnDays)
    notices.push(`${bal} credit${bal > 1 ? "s" : ""} expire in ${daysLeft} day${daysLeft === 1 ? "" : "s"}. Up to ${plan?.rolloverMax ?? 0} can roll over if you renew.`);
  if (sub && !expired && bal === 1) notices.push("Only 1 meal credit left.");
  if (sub && !expired && bal === 0) notices.push("No credits left. Buy a new pass to keep ordering.");
  if (expired && bal > 0) notices.push(`Your pass expired with ${bal} unused credit(s). Renew to roll over up to ${plan?.rolloverMax ?? 0}.`);
  if (sub?.paused) notices.push("Membership is paused. Credits cannot be redeemed until you resume.");
  return {
    balance: bal, purchased, redeemed: live.length,
    skipped: db.scheduled.filter((s) => s.status === "skipped").length,
    active: !!sub && !expired, expired, paused: !!sub?.paused, daysLeft, plan, notices,
    savings, spend: db.ledger.filter((e) => e.type === "purchase").reduce((s, e) => s + (e.amount || 0), 0),
    topCategory: top(byCategory), topRestaurant: top(byRestaurant), byCategory, byRestaurant,
    usagePct: purchased ? Math.round((live.length / purchased) * 100) : 0,
  };
}