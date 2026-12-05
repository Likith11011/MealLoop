"use client";
import { Gate, useApp } from "@/components/AppProvider";
import { CONFIG, restaurantById } from "@/lib/data";
import { inr } from "@/lib/utils";

function Bars({ data }: { data: [string, number][] }) {
  const max = Math.max(1, ...data.map((x) => x[1]));
  return <div className="space-y-2">{data.length ? data.map(([k, v]) => (
    <div key={k}><div className="flex justify-between text-xs"><span>{k}</span><span className="font-semibold">{v}</span></div><div className="h-2 rounded-full bg-ink/10"><div className="h-2 rounded-full bg-brand" style={{ width: `${(v / max) * 100}%` }} /></div></div>
  )) : <p className="muted">No data yet.</p>}</div>;
}

function Inner() {
  const { d } = useApp();
  const cards = [["Credits purchased", d!.purchased], ["Meals redeemed", d!.redeemed], ["Meals skipped", d!.skipped], ["Usage", `${d!.usagePct}%`], ["Spent on passes", inr(d!.spend)], ["Estimated savings", inr(d!.savings)]];
  const cat = Object.entries(d!.byCategory).sort((a, b) => b[1] - a[1]) as [string, number][];
  const rest = Object.entries(d!.byRestaurant).map(([k, v]) => [restaurantById(k)?.name || k, v] as [string, number]).sort((a, b) => b[1] - a[1]);
  return (
    <div className="space-y-4">
      <h1 className="h1">Savings &amp; analytics</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{cards.map(([l, v]) => <div key={l as string} className="card"><p className="muted">{l}</p><p className="text-2xl font-extrabold">{v}</p></div>)}</div>
      <div className="card text-sm"><p className="font-bold">How savings are estimated</p>
        <p className="muted">Estimated savings = menu price + an assumed {inr(CONFIG.individualOverhead)} delivery/fees on an individual order − what a credit cost you. This is an estimate, not verified financial savings. Verified savings would need reconciliation against real payments, which this prototype does not have.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card"><p className="mb-1 font-bold">Most frequent cuisine: <span className="text-brand">{d!.topCategory}</span></p><Bars data={cat} /></div>
        <div className="card"><p className="mb-1 font-bold">Most popular restaurant: <span className="text-brand">{restaurantById(d!.topRestaurant)?.name || "—"}</span></p><Bars data={rest} /></div>
      </div>
      <div className="card"><p className="mb-2 font-bold">Membership usage</p><div className="h-3 rounded-full bg-ink/10"><div className="h-3 rounded-full bg-brand" style={{ width: `${Math.min(100, d!.usagePct)}%` }} /></div><p className="muted mt-1">{d!.redeemed} of {d!.purchased} credits used</p></div>
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }