"use client";
import { useState } from "react";
import { Gate, useApp } from "@/components/AppProvider";
import { MEALS, RESTAURANTS, mealById } from "@/lib/data";

function Inner() {
  const { db } = useApp();
  const [rid, setRid] = useState("r1");
  const rest = RESTAURANTS.find((r) => r.id === rid)!;
  const meals = MEALS.filter((m) => m.restaurantId === rid);
  const seed = Number(rid.slice(1));
  const slots = ["12:00", "13:00", "14:00", "19:30", "20:30", "21:30"];
  const base = slots.map((_, i) => 6 + ((seed * 7 + i * 5) % 14));
  const sched = db!.scheduled.filter((s) => ["planned", "paused"].includes(s.status) && mealById(s.mealId)?.restaurantId === rid);
  const live = db!.orders.filter((o) => o.restaurantId === rid && o.status === "confirmed");
  const forecast = base.map((b, i) => b + sched.filter((s) => s.slot.slice(0, 2) === slots[i].slice(0, 2)).length);
  const total = forecast.reduce((a, b) => a + b, 0);
  const w = meals.map((m, i) => (m.popular ? 3 : 1 + (i % 2)));
  const sw = w.reduce((a, b) => a + b, 0);
  const max = Math.max(...forecast);
  return (
    <div className="space-y-4">
      <div><h1 className="h1">Restaurant partner dashboard</h1><p className="muted">Demo data plus your own scheduled/confirmed orders. Forecast is a simple illustration, not a real model.</p></div>
      <select className="input max-w-xs" value={rid} onChange={(e) => setRid(e.target.value)}>{RESTAURANTS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["MealLoop orders today (demo)", 24 + seed * 3 + live.length], ["Participating students (demo)", 60 + seed * 11], ["Upcoming scheduled", sched.length + 8 + seed], ["Forecast portions today", total]].map(([l, v]) => <div key={l as string} className="card"><p className="muted">{l}</p><p className="text-3xl font-extrabold">{v}</p></div>)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card"><p className="mb-2 font-bold">Expected demand by time slot</p>
          <div className="flex h-40 items-end gap-2">{forecast.map((v, i) => (<div key={i} className="flex flex-1 flex-col items-center justify-end gap-1"><span className="text-xs font-semibold">{v}</span><div className="w-full rounded-t-lg bg-brand" style={{ height: `${(v / max) * 100}%` }} /><span className="text-[10px] text-ink/60">{slots[i]}</span></div>))}</div></div>
        <div className="card"><p className="mb-2 font-bold">Estimated preparation (incl. 10% buffer)</p>
          {meals.map((m, i) => <div key={m.id} className="flex justify-between border-t border-ink/10 py-2 text-sm first:border-0"><span>{m.emoji} {m.name}{m.popular && <span className="tag ml-1">popular</span>}</span><span className="font-bold">{Math.ceil((total * w[i]) / sw * 1.1)} portions</span></div>)}</div>
      </div>
      <p className="text-xs text-ink/50">How this helps {rest.name}: advance scheduled meals give earlier demand signals, so kitchens can plan inventory and staffing by slot. Numbers here are illustrative.</p>
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }