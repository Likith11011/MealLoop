"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, PauseCircle, Sparkles } from "lucide-react";
import { useApp } from "@/components/AppProvider";

export default function Landing() {
  const { act, db } = useApp();
  const router = useRouter();
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-cream p-6 md:p-12">
        <p className="mb-4 inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-dark">Concept prototype for Swiggy Food for Thought 2.0 · not an official Swiggy product</p>
        <h1 className="text-4xl font-extrabold tracking-tight text-ink md:text-6xl">Meal<span className="text-brand">Loop</span></h1>
        <p className="mt-2 text-xl font-bold text-charcoal">Your Meals. Your Credits. Your Schedule.</p>
        <p className="mt-3 max-w-xl text-muted">Flexible prepaid meal credits across multiple restaurants near campus. Skip, pause and plan meals around your timetable, without the rigidity of a hostel mess.</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/onboarding" className="btn px-6 py-3 text-base">Get started</Link>
          <button className="btn-ghost px-6 py-3 text-base" onClick={async () => { const r = await act("seedDemo"); if (r.ok) router.push("/dashboard"); }}>Open demo account (Likith)</button>
          {db?.student && <button className="px-3 py-3 text-sm font-semibold text-muted underline hover:text-ink" onClick={() => act("reset")}>Reset all data</button>}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          [Sparkles, "Plan with AI", "Tell the planner your budget, diet and timetable. It suggests meals from the partner menus, and never orders without you."],
          [PauseCircle, "Skip or pause freely", "Skipping a planned meal costs nothing. Pause your pass for holidays and get the days back, up to a limit."],
          [CalendarCheck, "Pickup or batched delivery", "Collect on campus or choose a shared delivery window. All economics here are assumptions, not Swiggy data."],
        ].map(([Icon, t, b]: any) => (
          <div key={t} className="card"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cream text-brand"><Icon size={20} /></span><p className="mt-3 font-bold">{t}</p><p className="muted mt-1">{b}</p></div>
        ))}
      </section>

      <section className="card">
        <p className="mb-3 text-lg font-extrabold">How it works</p>
        <ol className="grid gap-3 text-sm md:grid-cols-5">
          {["Verify as a student (simulated)", "Pick a pass: 5, 10 or 20 meals", "Ask the AI planner or browse partners", "Schedule, pick up or get batched delivery", "Track credits, savings and skips"].map((s, i) => (
            <li key={s} className="flex gap-2 text-charcoal"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>{s}</li>
          ))}
        </ol>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink p-5 text-white">
        <div><p className="text-lg font-extrabold">Skip a meal without losing the credit</p><p className="text-sm text-white/70">Planned meals only use a credit when you confirm them.</p></div>
        <Link href="/plans" className="btn">See plans</Link>
      </section>
    </div>
  );
}