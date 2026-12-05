"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Gate, useApp } from "@/components/AppProvider";
import MealCard from "@/components/MealCard";
import MealModal from "@/components/MealModal";
import FoodImage from "@/components/FoodImage";
import { restaurantImage } from "@/lib/images";
import { MEALS, RESTAURANTS, compatible, mealById, restaurantById } from "@/lib/data";
import { fmtDate, fmtDateTime, inr } from "@/lib/utils";

function Inner() {
  const { db, d } = useApp();
  const [g, setG] = useState("Hello");
  const [modal, setModal] = useState<{ id: string; kind: "order" | "schedule" } | null>(null);
  useEffect(() => { const h = new Date().getHours(); setG(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"); }, []);
  const s = db!.student!;
  const sub = db!.subscription;
  const total = d!.purchased || 1;
  const picks = MEALS.filter((m) => compatible(s.diet, m) && m.price <= s.budget && !db!.rejected.includes(m.id)).sort((a, b) => Number(b.popular) - Number(a.popular) || b.protein - a.protein).slice(0, 3);
  const upcoming = db!.scheduled.filter((x) => ["planned", "paused"].includes(x.status)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const recent = db!.orders.slice(0, 4);
  const near = [...RESTAURANTS].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 3);

  return (
    <div className="space-y-5">
      <h1 className="h1">{g}, {s.name}! 👋</h1>
      {d!.notices.map((n) => <div key={n} className="rounded-xl bg-yellow-50 p-3 text-sm text-yellow-900">🔔 {n}</div>)}
      {sub && d!.plan ? (
        <div className="card border-0 bg-ink text-white">
          <p className="text-xs font-semibold text-white/70">Your MealLoop membership · {d!.plan.name}{d!.paused ? " · PAUSED" : ""}</p>
          <p className="mt-1 text-4xl font-extrabold">{d!.balance} <span className="text-base font-semibold text-white/70">credits remaining</span></p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full bg-brand" style={{ width: `${Math.min(100, (d!.balance / total) * 100)}%` }} /></div>
          <p className="mt-2 text-sm text-white/80">{d!.redeemed} used of {d!.purchased} · valid until {fmtDate(sub.validUntil)} ({d!.daysLeft} days left)</p>
          <p className="text-sm text-white/80">Estimated savings: {inr(d!.savings)} <span className="text-white/50">(estimate, see assumptions)</span></p>
          <Link href="/restaurants" className="btn mt-4">Explore Meals</Link>
        </div>
      ) : (
        <div className="card text-center"><p className="font-bold">No active membership</p><p className="muted">Pick a pass to get meal credits.</p><Link href="/plans" className="btn mt-3">View plans</Link></div>
      )}

      <section><h2 className="mb-2 font-bold">Today's recommended meals <span className="tag">demo ranking</span></h2>
        <div className="grid gap-3 sm:grid-cols-3">{picks.map((m) => <MealCard key={m.id} meal={m} onOrder={() => setModal({ id: m.id, kind: "order" })} onSchedule={() => setModal({ id: m.id, kind: "schedule" })} />)}</div></section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card"><h2 className="mb-2 font-bold">Upcoming scheduled meals</h2>
          {upcoming.length ? upcoming.map((u) => <p key={u.id} className="border-t border-ink/10 py-2 text-sm first:border-0">{mealById(u.mealId)?.name}<br /><span className="muted">{u.date} · {u.slot} · {u.status}</span></p>) : <p className="muted">Nothing scheduled. <Link className="text-brand" href="/schedule">Plan a meal</Link></p>}</section>
        <section className="card"><h2 className="mb-2 font-bold">Recent redemptions</h2>
          {recent.length ? recent.map((o) => <p key={o.id} className="border-t border-ink/10 py-2 text-sm first:border-0">{mealById(o.mealId)?.name}<br /><span className="muted">{fmtDateTime(o.at)} · {o.status}</span></p>) : <p className="muted">No redemptions yet.</p>}</section>
      </div>

      <section><h2 className="mb-2 font-bold">Nearby partner restaurants <span className="tag">fictional</span></h2>
        <div className="grid gap-3 sm:grid-cols-3">{near.map((r) => (
          <Link key={r.id} href={`/restaurants/${r.id}`} className="card flex items-center gap-3 hover:ring-2 hover:ring-brand"><div className="w-16 shrink-0"><FoodImage src={restaurantImage(r.id)} emoji={r.emoji} alt={r.name} className="h-16 !text-3xl" /></div><div><p className="font-bold">{r.name}</p><p className="muted">{r.distanceKm} km · {r.prepMins} min · ★{r.rating} (demo)</p></div></Link>))}</div></section>
      {modal && <MealModal mealId={modal.id} kind={modal.kind} onClose={() => setModal(null)} />}
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }