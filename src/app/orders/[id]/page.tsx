"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Gate, useApp } from "@/components/AppProvider";
import { mealById, restaurantById } from "@/lib/data";
import { fmtDateTime } from "@/lib/utils";
import FoodImage from "@/components/FoodImage";
import { mealImage } from "@/lib/images";

function Inner() {
  const { id } = useParams<{ id: string }>();
  const { db, d } = useApp();
  const o = db!.orders.find((x) => x.id === id);
  if (!o) return <div className="card">Order not found. <Link className="text-brand" href="/orders">All orders</Link></div>;
  const m = mealById(o.mealId)!;
  return (
    <div className="mx-auto max-w-md space-y-4 text-center">
      <div className="card space-y-2">
        <p className="text-5xl">{o.status === "cancelled" ? "❌" : "✅"}</p>
        <h1 className="h1">{o.status === "cancelled" ? "Order cancelled" : "Order confirmed"}</h1>
        <FoodImage src={mealImage(m.id)} emoji={m.emoji} alt={m.name} className="h-40" />
        <p className="font-semibold">{m.name}</p>
        <p className="muted">{restaurantById(o.restaurantId)?.name} · {fmtDateTime(o.at)}</p>
        <div className="rounded-2xl bg-brand-soft p-4">
          <p className="text-xs font-semibold text-brand-dark">{o.mode === "pickup" ? "Pickup code" : "Delivery code"}</p>
          <p className="text-4xl font-extrabold tracking-widest">{o.code}</p>
          <p className="muted mt-1">{o.mode === "pickup" ? `${o.pickupLocation} at ${o.slot}` : `Delivery window ${o.slot} (estimate only, no live operational data)`}</p>
        </div>
        <p className="text-sm">1 credit redeemed · {d!.balance} remaining</p>
        <p className="text-xs text-ink/50">Simulated order. Nothing was placed with Swiggy and no payment was made.</p>
      </div>
      <div className="flex gap-2"><Link href="/orders" className="btn-ghost flex-1">Order history</Link><Link href="/dashboard" className="btn flex-1">Dashboard</Link></div>
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }