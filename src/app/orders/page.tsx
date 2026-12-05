"use client";
import Link from "next/link";
import { Gate, useApp } from "@/components/AppProvider";
import { mealById, restaurantById } from "@/lib/data";
import { fmtDateTime, inr } from "@/lib/utils";
import FoodImage from "@/components/FoodImage";
import { mealImage } from "@/lib/images";

function Inner() {
  const { db, act, toast } = useApp();
  const badge: Record<string, string> = { confirmed: "bg-blue-100 text-blue-700", completed: "bg-green-100 text-green-700", cancelled: "bg-red-100 text-red-700" };
  return (
    <div className="space-y-4">
      <h1 className="h1">Order history</h1>
      {db!.orders.length ? db!.orders.map((o) => {
        const m = mealById(o.mealId)!;
        return (
          <div key={o.id} className="card flex flex-wrap items-center gap-3">
            <div className="w-16 shrink-0"><FoodImage src={mealImage(m.id)} emoji={m.emoji} alt={m.name} className="h-16 !text-3xl" /></div>
            <div className="min-w-[200px] flex-1"><Link href={`/orders/${o.id}`} className="font-bold hover:text-brand">{m.name}</Link>
              <p className="muted">{restaurantById(o.restaurantId)?.name} · {o.mode} · {o.slot} · {fmtDateTime(o.at)}</p><p className="muted">Code {o.code} · menu value {inr(o.price)} · 1 credit</p></div>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge[o.status]}`}>{o.status}</span>
            {o.status === "confirmed" && <>
              <button className="btn-ghost" onClick={() => act("collect", { id: o.id })}>Mark collected (demo)</button>
              <button className="btn-ghost" onClick={() => act("cancelOrder", { id: o.id }).then((r) => r.ok && toast("Order cancelled. 1 credit refunded."))}>Cancel &amp; refund</button></>}
          </div>);
      }) : <div className="card text-center"><p className="font-bold">No orders yet</p><Link href="/restaurants" className="btn mt-2">Explore meals</Link></div>}
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }