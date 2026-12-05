"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { CAMPUSES, COLLEGES, FOOD_PREFS } from "@/lib/data";

export default function Onboarding() {
  const { act } = useApp();
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", studentId: "", college: COLLEGES[0], campus: CAMPUSES[0], phone: "", diet: "Vegetarian", budget: 100, prefs: [] as string[] });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.MouseEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    const r = await act("onboard", f);
    setBusy(false);
    if (r.ok) router.push("/dashboard"); else setErr(r.error || "Please check the form.");
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div><h1 className="h1">Welcome to MealLoop</h1><p className="muted">Tell us a little about you. Takes under a minute.</p></div>
      <div className="card space-y-3">
        <div><label className="label">Full name</label><input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><label className="label">Email</label><input className="input" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="you@college.ac.in" /></div>
        <div><label className="label">Phone</label><input className="input" inputMode="numeric" maxLength={10} value={f.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} placeholder="10-digit mobile" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">College</label><select className="input" value={f.college} onChange={(e) => set("college", e.target.value)}>{COLLEGES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Campus</label><select className="input" value={f.campus} onChange={(e) => set("campus", e.target.value)}>{CAMPUSES.map((c) => <option key={c}>{c}</option>)}</select></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Diet</label><select className="input" value={f.diet} onChange={(e) => set("diet", e.target.value)}>{["Vegetarian", "Non-Vegetarian", "Eggetarian", "Vegan"].map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="label">Budget per meal (₹)</label><input className="input" type="number" min={50} max={300} value={f.budget} onChange={(e) => set("budget", Number(e.target.value))} /></div>
        </div>
        <div><label className="label">Food preferences</label>
          <div className="flex flex-wrap gap-2">{FOOD_PREFS.map((p) => (
            <button key={p} type="button" className={`chip ${f.prefs.includes(p) ? "chip-on" : ""}`} onClick={() => set("prefs", f.prefs.includes(p) ? f.prefs.filter((x) => x !== p) : [...f.prefs, p])}>{p}</button>
          ))}</div></div>
        <div className="rounded-xl bg-brand-soft p-3">
          <p className="text-xs font-bold text-brand-dark">Student verification (simulated, prototype only)</p>
          <p className="text-xs text-ink/70">Passes if you use a .edu / .ac.in email, or enter any student ID of 5+ characters. No real verification happens.</p>
          <input className="input mt-2" placeholder="Student ID (optional if college email)" value={f.studentId} onChange={(e) => set("studentId", e.target.value)} />
        </div>
        {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
        <button className="btn w-full" disabled={busy} onClick={submit}>{busy ? "Verifying…" : "Verify & continue"}</button>
      </div>
    </div>
  );
}