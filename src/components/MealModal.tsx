"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "./AppProvider";
import { DELIVERY_WINDOWS, PICKUP_POINTS, batchInfo, mealById, restaurantById } from "@/lib/data";
import { inr, rid, today } from "@/lib/utils";
import type { Mode } from "@/lib/types";

export default function MealModal({ mealId, kind, date: d0, slot: s0, onClose }: {
  mealId: string; kind: "order" | "schedule"; date?: string; slot?: string; onClose: () => void;
}) {
  const { act, d } = useApp();
  const router = useRouter();
  const m = mealById(mealId)!;
  const r = restaurantById(m.restaurantId)!;
  const [mode, setMode] = useState<Mode>("pickup");
  const [loc, setLoc] = useState(PICKUP_POINTS[0]);
  const [win, setWin] = useState(DELIVERY_WINDOWS[1]);
  const [time, setTime] = useState(s0 && /^\d\d:\d\d$/.test(s0) ? s0 : "13:30");
  const [date, setDate] = useState(d0 || today());
  const [busy, setBusy] = useState(false);
  const [reqId] = useState(rid);
  const b = batchInfo(win);

  async function submit() {
    setBusy(true);
    const slot = mode === "delivery" ? win : time;
    const res = kind === "order"
      ? await act("order", { mealId, mode, slot, pickupLocation: loc, requestId: reqId })
      : await act("schedule", { mealId, mode, slot, date, pickupLocation: loc });
    setBusy(false);
    if (!res.ok) return;
    onClose();
    if (kind === "order") router.push(`/orders/${res.data.orderId}`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-3xl bg-white p-5 md:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div>
          <p className="text-lg font-extrabold">{kind === "order" ? "Redeem 1 credit" : "Schedule this meal"}</p>
          <p className="muted">{m.emoji} {m.name} · {r.name} · {inr(m.price)}</p>
          {kind === "order" && <p className="muted">Balance: {d?.balance ?? 0} credits → {(d?.balance ?? 0) - 1} after confirming.</p>}
          {kind === "schedule" && <p className="muted">Scheduling does not use a credit. A credit is used only when you confirm the order.</p>}
        </div>
        {kind === "schedule" && (<div><label className="label">Date</label><input type="date" className="input" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></div>)}
        <div className="flex gap-2">
          {(["pickup", "delivery"] as Mode[]).map((x) => (
            <button key={x} className={`chip flex-1 py-2 ${mode === x ? "chip-on" : ""}`} onClick={() => setMode(x)}>{x === "pickup" ? "Campus pickup" : "Scheduled delivery"}</button>
          ))}
        </div>
        {mode === "pickup" ? (
          <>
            <div><label className="label">Pickup location</label>
              <select className="input" value={loc} onChange={(e) => setLoc(e.target.value)}>{PICKUP_POINTS.map((p) => <option key={p}>{p}</option>)}</select></div>
            <div><label className="label">Pickup time</label><input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          </>
        ) : (
          <>
            <div><label className="label">Delivery window</label>
              <select className="input" value={win} onChange={(e) => setWin(e.target.value)}>{DELIVERY_WINDOWS.map((w) => <option key={w}>{w}</option>)}</select></div>
            <p className="rounded-xl bg-brand-soft p-3 text-xs text-ink/80">
              Illustrative batching: ~{b.n} students on campus ordering in this window could share one run, about {inr(b.batched)} per order vs {inr(b.individual)} individually. Delivery within the window is not guaranteed; no live operational data is used.
            </p>
          </>
        )}
        <div className="flex gap-2 pt-1">
          <button className="btn-ghost flex-1" onClick={onClose}>Cancel</button>
          <button className="btn flex-1" disabled={busy} onClick={submit}>{busy ? "Working…" : kind === "order" ? "Confirm order (simulated)" : "Save to schedule"}</button>
        </div>
      </div>
    </div>
  );
}