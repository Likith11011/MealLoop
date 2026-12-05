"use client";
import { useState } from "react";
import { inr } from "@/lib/utils";

export default function Business() {
  const [v, setV] = useState({ students: 5000, meals: 9, price: 90, payout: 68, delShare: 40, delCost: 17, promo: 4, gateway: 2 });
  const set = (k: string, x: number) => setV((p) => ({ ...p, [k]: x }));
  const orders = v.students * v.meals;
  const rev = orders * v.price;
  const pay = orders * v.payout;
  const del = orders * (v.delShare / 100) * v.delCost;
  const promo = orders * v.promo;
  const gw = rev * (v.gateway / 100);
  const margin = rev - pay - del - promo - gw;
  const rows: [string, number][] = [["Membership revenue", rev], ["Restaurant payout", -pay], ["Delivery cost (batched)", -del], ["Discounts & promos", -promo], ["Payment costs", -gw], ["Contribution margin", margin]];
  const F: [string, string][] = [["students", "Active students"], ["meals", "Avg meals redeemed / student / month"], ["price", "Revenue per credit (₹)"], ["payout", "Restaurant payout per meal (₹)"], ["delShare", "% orders delivered"], ["delCost", "Batched delivery cost per order (₹)"], ["promo", "Discounts per meal (₹)"], ["gateway", "Payment cost (% of revenue)"]];
  return (
    <div className="space-y-4">
      <div><h1 className="h1">Business impact (illustrative)</h1>
        <p className="rounded-xl bg-yellow-50 p-3 text-sm text-yellow-900">All figures are assumptions you can change. They are simulated projections, not Swiggy performance data.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card grid grid-cols-2 gap-3">{F.map(([k, l]) => <div key={k}><label className="label">{l}</label><input className="input" type="number" value={(v as any)[k]} onChange={(e) => set(k, Number(e.target.value))} /></div>)}</div>
        <div className="card"><p className="mb-2 font-bold">Monthly unit economics</p>
          {rows.map(([l, n], i) => <div key={l} className={`flex justify-between border-t border-ink/10 py-2 text-sm first:border-0 ${i === rows.length - 1 ? "font-extrabold" : ""}`}><span>{l}</span><span className={n < 0 ? "text-red-600" : ""}>{n < 0 ? "−" : ""}{inr(Math.abs(n))}</span></div>)}
          <p className="muted mt-2">Meals redeemed: {orders.toLocaleString("en-IN")} / month · Margin per meal: {inr(margin / Math.max(1, orders))}</p></div>
      </div>
      <p className="text-xs text-ink/50">Commission, restaurant discounts and breakage are not modelled separately. Adjust payout and promo values to explore them.</p>
    </div>
  );
}