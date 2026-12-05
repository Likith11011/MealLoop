"use client";
import { useEffect, useRef, useState } from "react";
import { Gate, useApp } from "@/components/AppProvider";
import MealCard from "@/components/MealCard";
import MealModal from "@/components/MealModal";
import { mealById } from "@/lib/data";
import type { Rec } from "@/lib/planner";

type Msg = { role: "user" | "ai"; text: string; recs?: Rec[]; source?: string };
const SUGGEST = [
  "I have ₹1,000 for food this week. Suggest affordable vegetarian meals.",
  "Suggest high-protein vegetarian meals under ₹110.",
  "I have classes until 2 PM. Suggest lunch options after 2:30 PM.",
  "I want to avoid eating the same meal repeatedly.",
  "I have three MealLoop credits left. Help me plan my meals for the next three days.",
];

function Inner() {
  const { act, d, db } = useApp();
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "ai", text: "Hi! Tell me your budget, diet or timetable and I'll suggest meals from the partner menus. I never order without your confirmation." }]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [decision, setDecision] = useState<Record<string, "accepted" | "rejected">>({});
  const [modal, setModal] = useState<{ id: string; kind: "order" | "schedule"; date?: string; slot?: string } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setMsgs((m) => [...m, { role: "user", text }]); setQ(""); setBusy(true);
    try {
      const r = await fetch("/api/planner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: text, db }) });
      const j = await r.json();
      setMsgs((m) => [...m, r.ok ? { role: "ai", text: j.message, recs: j.recs, source: j.source } : { role: "ai", text: j.error || "Something went wrong." }]);
    } catch { setMsgs((m) => [...m, { role: "ai", text: "Network error. Please try again." }]); }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      <div><h1 className="h1">AI Meal Planner</h1><p className="muted">{d!.balance} credits available. Picks come only from the demo menu dataset; live availability is not checked.</p></div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">{SUGGEST.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s.length > 46 ? s.slice(0, 46) + "…" : s}</button>)}</div>
      <div className="space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <div className={`max-w-full rounded-2xl p-3 text-sm ${m.role === "user" ? "bg-brand text-white" : "card"}`}>
              <p className="whitespace-pre-line">{m.text}</p>
              {m.source && <p className="mt-1 text-[11px] text-ink/50">{m.source === "simulated-engine" ? "Simulated recommendation engine" : "Wording by Groq; picks from demo dataset"}</p>}
              {m.recs && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {m.recs.map((r) => {
                    const meal = mealById(r.mealId)!;
                    const st = decision[r.mealId + i];
                    return st === "rejected" ? <div key={r.mealId} className="rounded-xl border border-dashed p-3 text-xs text-ink/50">Rejected: {meal.name}</div> : (
                      <MealCard key={r.mealId} meal={meal} reason={r.reason}>
                        {st === "accepted" ? (
                          <div className="flex gap-2"><button className="btn flex-1" onClick={() => setModal({ id: meal.id, kind: "order" })}>Redeem now</button><button className="btn-ghost flex-1" onClick={() => setModal({ id: meal.id, kind: "schedule", date: r.date, slot: r.slot })}>Schedule {r.date.slice(5)}</button></div>
                        ) : (
                          <div className="flex gap-2"><button className="btn flex-1" onClick={() => setDecision((x) => ({ ...x, [r.mealId + i]: "accepted" }))}>Accept</button><button className="btn-ghost flex-1" onClick={() => { setDecision((x) => ({ ...x, [r.mealId + i]: "rejected" })); act("reject", { mealId: r.mealId }); }}>Reject</button></div>
                        )}
                      </MealCard>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
        {busy && <div className="card w-fit text-sm text-ink/60">Planning…</div>}
        <div ref={end} />
      </div>
      <div className="sticky bottom-20 flex gap-2 md:bottom-4">
        <input className="input shadow" placeholder="e.g. High-protein vegetarian under ₹110" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(q)} />
        <button className="btn" disabled={busy || !q.trim()} onClick={() => send(q)}>Send</button>
      </div>
      {modal && <MealModal mealId={modal.id} kind={modal.kind} date={modal.date} slot={modal.slot} onClose={() => setModal(null)} />}
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }