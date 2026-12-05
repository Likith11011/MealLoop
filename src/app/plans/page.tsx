"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gate, useApp } from "@/components/AppProvider";
import { PLANS } from "@/lib/data";
import type { Plan } from "@/lib/types";
import { inr } from "@/lib/utils";

function Inner() {
  const { act, toast, d } = useApp();
  const router = useRouter();
  const [sel, setSel] = useState<Plan | null>(null);
  const [pay, setPay] = useState("UPI");
  const [busy, setBusy] = useState(false);

  async function buy() {
    setBusy(true);
    const r = await act("purchase", { planId: sel!.id });
    setBusy(false);
    if (r.ok) { toast(`${sel!.credits} credits added to your wallet`); setSel(null); router.push("/wallet"); }
    else setSel(null);
  }
  return (
    <div className="space-y-4">
      <div><h1 className="h1">MealLoop plans</h1><p className="muted">Illustrative prices (experimental assumptions, editable in src/lib/data.ts). No real money is charged.</p></div>
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.id} className={`card flex flex-col ${p.id === "smart" ? "ring-2 ring-brand" : ""}`}>
            {p.id === "smart" && <span className="tag mb-2 w-fit">Demo journey pick</span>}
            <p className="text-lg font-extrabold">{p.name}</p>
            <p className="text-3xl font-extrabold">{inr(p.price)}</p>
            <p className="muted">{p.credits} meals · {inr(p.price / p.credits)} per meal · {p.validityDays} days</p>
            <ul className="my-3 space-y-1 text-sm">{p.perks.map((x) => <li key={x}>✓ {x}</li>)}</ul>
            <button className="btn mt-auto" disabled={d?.active} onClick={() => setSel(p)}>{d?.active ? "Active pass in use" : "Choose plan"}</button>
          </div>
        ))}
      </div>
      {sel && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center" onClick={() => setSel(null)}>
          <div className="w-full max-w-md space-y-3 rounded-t-3xl bg-white p-5 md:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-lg font-extrabold">Checkout (simulated)</p>
            <p className="text-sm">{sel.name} · {sel.credits} credits · {inr(sel.price)}</p>
            <div className="flex gap-2">{["UPI", "Card", "Netbanking"].map((x) => <button key={x} className={`chip flex-1 py-2 ${pay === x ? "chip-on" : ""}`} onClick={() => setPay(x)}>{x}</button>)}</div>
            <p className="rounded-xl bg-brand-soft p-3 text-xs">Prototype: no payment details are collected and no money is charged.</p>
            <div className="flex gap-2"><button className="btn-ghost flex-1" onClick={() => setSel(null)}>Cancel</button><button className="btn flex-1" disabled={busy} onClick={buy}>{busy ? "Processing…" : `Pay ${inr(sel.price)} (demo)`}</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }