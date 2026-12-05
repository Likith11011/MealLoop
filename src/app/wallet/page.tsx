"use client";
import Link from "next/link";
import { Gate, useApp } from "@/components/AppProvider";
import { CONFIG } from "@/lib/data";
import { fmtDate, fmtDateTime } from "@/lib/utils";

function Inner() {
  const { db, d, act, toast } = useApp();
  const sub = db!.subscription;
  const stats = [["Purchased", d!.purchased], ["Available", d!.balance], ["Redeemed", d!.redeemed], ["Expiring soon", d!.daysLeft <= CONFIG.expiryWarnDays && d!.active ? d!.balance : 0]];
  const color: Record<string, string> = { purchase: "text-green-700", refund: "text-green-700", redeem: "text-red-600", expire: "text-red-600", rollover: "text-ink/60" };
  return (
    <div className="space-y-4">
      <h1 className="h1">Meal wallet</h1>
      {d!.notices.map((n) => <div key={n} className="rounded-xl bg-yellow-50 p-3 text-sm text-yellow-900">🔔 {n}</div>)}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([l, v]) => <div key={l as string} className="card"><p className="muted">{l}</p><p className="text-3xl font-extrabold">{v}</p></div>)}</div>
      {sub ? (
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <div><p className="font-bold">{d!.plan?.name} · valid until {fmtDate(sub.validUntil)}</p><p className="muted">Pause days used: {sub.pauseDaysUsed}/{CONFIG.maxPauseDays} · Rollover: up to {d!.plan?.rolloverMax} credits on renewal</p></div>
          {sub.paused
            ? <button className="btn" onClick={async () => { const r = await act("resume"); if (r.ok) toast(`Resumed. Validity extended by ${r.data.extendedDays} day(s).`); }}>Resume membership</button>
            : <button className="btn-ghost" onClick={async () => { const r = await act("pause"); if (r.ok) toast("Membership paused. Planned meals are on hold."); }}>Pause membership</button>}
        </div>
      ) : <div className="card"><p>No membership yet.</p><Link href="/plans" className="btn mt-2">View plans</Link></div>}
      <div className="card text-sm">
        <p className="font-bold">Skip vs cancel</p>
        <p className="muted"><b>Skip</b> removes a planned meal before it is confirmed. No credit was used, so nothing is lost. <b>Cancel order</b> applies to an already confirmed order: the credit is refunded once, if the meal has not been collected.</p>
      </div>
      <div className="card overflow-x-auto"><p className="mb-2 font-bold">Credit ledger</p>
        <table className="w-full text-sm"><thead><tr className="text-left text-xs text-ink/60"><th className="py-1">When</th><th>Entry</th><th className="text-right">Credits</th></tr></thead>
          <tbody>{[...db!.ledger].reverse().map((e) => (
            <tr key={e.id} className="border-t border-ink/10"><td className="py-2 pr-2 whitespace-nowrap">{fmtDateTime(e.at)}</td><td>{e.note}</td><td className={`text-right font-bold ${color[e.type]}`}>{e.credits > 0 ? "+" : ""}{e.credits}</td></tr>))}</tbody></table>
        {!db!.ledger.length && <p className="muted py-3">No transactions yet.</p>}
      </div>
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }