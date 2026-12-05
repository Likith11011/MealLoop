"use client";
import { useState } from "react";
import { Gate, useApp } from "@/components/AppProvider";
import MealModal from "@/components/MealModal";
import { MEALS, mealById, restaurantById } from "@/lib/data";
import type { Day } from "@/lib/types";
import { today } from "@/lib/utils";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const addMin = (t: string, m: number) => { const [h, mi] = t.split(":").map(Number); const x = h * 60 + mi + m; return `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

function Inner() {
  const { db, act, toast } = useApp();
  const [tt, setTt] = useState<Record<string, Day>>(db!.timetable);
  const [pick, setPick] = useState(MEALS[0].id);
  const [modal, setModal] = useState<{ id: string; kind: "schedule" } | null>(null);
  const set = (d: string, k: keyof Day, v: string) => setTt((p) => ({ ...p, [d]: { ...p[d], [k]: v } }));
  const items = [...db!.scheduled].sort((a, b) => a.date.localeCompare(b.date) || a.slot.localeCompare(b.slot));
  const badge: Record<string, string> = { planned: "bg-blue-100 text-blue-700", paused: "bg-yellow-100 text-yellow-800", skipped: "bg-ink/10 text-ink/70", cancelled: "bg-red-100 text-red-700", confirmed: "bg-green-100 text-green-700" };

  return (
    <div className="space-y-4">
      <div><h1 className="h1">Smart scheduling</h1><p className="muted">Suggestions only. Nothing is ordered until you press Confirm &amp; redeem.</p></div>
      <div className="card overflow-x-auto">
        <div className="mb-2 flex items-center justify-between"><p className="font-bold">Weekly timetable</p>
          <div className="flex gap-2"><button className="btn-ghost" onClick={() => setTt((p) => Object.fromEntries(DAYS.map((d) => [d, { ...p[d], lunch: addMin(p[d].classEnd, 30) }])))}>Suggest lunch windows</button><button className="btn" onClick={async () => { const r = await act("timetable", { timetable: tt }); if (r.ok) toast("Timetable saved"); }}>Save</button></div></div>
        <table className="w-full text-sm"><thead><tr className="text-left text-xs text-ink/60"><th>Day</th><th>Classes end</th><th>Lunch</th><th>Dinner</th></tr></thead>
          <tbody>{DAYS.map((d) => (<tr key={d} className="border-t border-ink/10"><td className="py-1.5 font-semibold">{d}</td>{(["classEnd", "lunch", "dinner"] as (keyof Day)[]).map((k) => <td key={k}><input type="time" className="input !w-28 !py-1.5" value={tt[d][k]} onChange={(e) => set(d, k, e.target.value)} /></td>)}</tr>))}</tbody></table>
        <p className="muted mt-2">"Suggest lunch windows" sets lunch 30 minutes after classes end.</p>
      </div>
      <div className="card flex flex-wrap items-end gap-2">
        <div className="min-w-[220px] flex-1"><label className="label">Schedule a meal</label>
          <select className="input" value={pick} onChange={(e) => setPick(e.target.value)}>{MEALS.map((m) => <option key={m.id} value={m.id}>{m.name} · {restaurantById(m.restaurantId)!.name}</option>)}</select></div>
        <button className="btn" onClick={() => setModal({ id: pick, kind: "schedule" })}>Choose date &amp; time</button>
      </div>
      <div className="card"><p className="mb-2 font-bold">Planned meals</p>
        {items.length ? items.map((s) => {
          const m = mealById(s.mealId)!;
          const open = s.status === "planned" || s.status === "paused";
          return (
            <div key={s.id} className="flex flex-wrap items-center gap-2 border-t border-ink/10 py-2 first:border-0">
              <div className="min-w-[180px] flex-1"><p className="text-sm font-semibold">{m.emoji} {m.name}</p><p className="muted">{s.date} · {s.slot} · {s.mode}</p></div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge[s.status]}`}>{s.status}</span>
              {open && <>
                <button className="btn" disabled={s.status === "paused"} onClick={() => act("order", { mealId: s.mealId, mode: s.mode, slot: s.slot, pickupLocation: s.pickupLocation, scheduleId: s.id }).then((r) => r.ok && toast("Order confirmed. 1 credit redeemed."))}>Confirm &amp; redeem</button>
                <button className="btn-ghost" onClick={() => act("skip", { id: s.id }).then((r) => r.ok && toast("Skipped. No credit deducted."))}>Skip</button>
                <button className="btn-ghost" onClick={() => act("cancelSchedule", { id: s.id })}>Remove</button></>}
            </div>);
        }) : <p className="muted">Nothing planned yet. Scheduled dates start from {today()}.</p>}
      </div>
      {modal && <MealModal mealId={modal.id} kind="schedule" onClose={() => setModal(null)} />}
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }