import { MEALS, compatible, mealById, restaurantById } from "./data";
import type { DB, Meal } from "./types";
import { balance } from "./store";

export interface Rec { mealId: string; reason: string; slot: string; date: string }
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
const pad = (n: number) => String(n).padStart(2, "0");

function parseTime(h: string, m: string | undefined, ap: string | undefined) {
  let hh = Number(h);
  if (ap === "pm" && hh < 12) hh += 12;
  if (ap === "am" && hh === 12) hh = 0;
  if (!ap && hh < 8) hh += 12;
  return hh * 60 + Number(m || 0);
}

export function recommend(db: DB, query: string) {
  const s = db.student;
  const q = query.toLowerCase();
  const credits = balance(db);
  let cap = s?.budget ?? 120;
  const under = q.match(/under\s*(?:₹|rs\.?)?\s*(\d+)/);
  const week = q.match(/(?:₹|rs\.?)\s*([\d,]+)[^.]*week/);
  let capNote = `your ₹${cap} meal budget`;
  if (under) { cap = Number(under[1]); capNote = `₹${cap}`; }
  else if (week) { const total = Number(week[1].replace(/,/g, "")); cap = Math.max(60, Math.round(total / 14)); capNote = `about ₹${cap} per meal (₹${total} spread over ~14 meals)`; }
  const dm = q.match(/(\d+)\s*days?/) || q.match(/\b(one|two|three|four|five|six|seven)\s*days?/);
  const days = dm ? (WORDS[dm[1]] ?? Number(dm[1])) : 3;
  const wantProtein = /protein/.test(q);
  const wantVeg = /vegetarian|\bveg\b/.test(q) && !/non[- ]?veg/.test(q);
  let baseMin = 13 * 60 + 30;
  const until = q.match(/until\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  const after = q.match(/after\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (after) baseMin = parseTime(after[1], after[2], after[3]);
  else if (until) baseMin = parseTime(until[1], until[2], until[3]) + 30;
  const slot = `${pad(Math.floor(baseMin / 60) % 24)}:${pad(baseMin % 60)}`;

  const recent: Record<string, number> = {};
  db.orders.filter((o) => o.status !== "cancelled").forEach((o) => (recent[o.mealId] = (recent[o.mealId] || 0) + 1));

  const pool = MEALS.filter((m) =>
    (!s || compatible(s.diet, m)) && (!wantVeg || m.diet === "veg" || m.diet === "vegan") &&
    m.price <= cap && !db.rejected.includes(m.id));
  const want = Math.min(days, credits > 0 ? credits : days, 5);
  const picks: Meal[] = [];
  const usedRest = new Set<string>(); const usedCat = new Set<string>();
  while (picks.length < want && picks.length < pool.length) {
    const scored = pool.filter((m) => !picks.includes(m)).map((m) => ({
      m, sc: m.protein * (wantProtein ? 2 : 0.5) + (m.popular ? 5 : 0) - (recent[m.id] || 0) * 8
        - (usedRest.has(m.restaurantId) ? 6 : 0) - (usedCat.has(m.category) ? 4 : 0) - m.price * 0.05
        + (s?.prefs.some((p) => m.category.toLowerCase().includes(p.toLowerCase().split(" ")[0])) ? 4 : 0),
    })).sort((a, b) => b.sc - a.sc);
    const best = scored[0].m;
    picks.push(best); usedRest.add(best.restaurantId); usedCat.add(best.category);
  }
  const recs: Rec[] = picks.map((m, i) => {
    const d = new Date(Date.now() + (i + 1) * 864e5).toISOString().slice(0, 10);
    const bits = [`₹${m.price}, within ${capNote}`];
    if (m.protein >= 20) bits.push(`${m.protein}g protein`);
    if (m.popular) bits.push("popular with students (demo data)");
    if (!recent[m.id]) bits.push("new for you, adds variety");
    return { mealId: m.id, reason: bits.join(" · "), slot, date: d };
  });
  const notes: string[] = [];
  if (credits === 0) notes.push("You have no MealLoop credits right now; these are suggestions only.");
  else if (want < days) notes.push(`You have ${credits} credit${credits > 1 ? "s" : ""}, so I planned ${want} meal${want > 1 ? "s" : ""}.`);
  const message = recs.length
    ? `Here ${recs.length === 1 ? "is 1 pick" : `are ${recs.length} picks`} from the demo menu dataset (filtered by ${s?.diet ?? "your"} diet, ${capNote}). Nothing is ordered until you confirm. Live availability is not checked. ${notes.join(" ")}`
    : "No meals matched those constraints. Try a higher budget or fewer filters.";
  return { message, recs };
}

export async function polish(message: string, recs: Rec[]) {
  const key = process.env.GROQ_API_KEY;
  if (!key || !recs.length) return null;
  try {
    const list = recs.map((r) => {
      const m = mealById(r.mealId)!;
      return `${m.name} at ${restaurantById(m.restaurantId)!.name} (₹${m.price})`;
    }).join("; ");
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        max_tokens: 200,
        temperature: 0.6,
        messages: [
          { role: "system", content: "You write short, friendly intros for a college student meal planner. Mention only the meals provided. Never claim live availability. Never claim an order was placed." },
          { role: "user", content: `Write a friendly 2-sentence intro for these meal picks.\nPicks: ${list}\nContext: ${message}` },
        ],
      }),
    });
    if (!res.ok) return null;
    const j = await res.json();
    return (j.choices?.[0]?.message?.content as string) || null;
  } catch { return null; }
}