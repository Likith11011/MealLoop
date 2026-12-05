"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Gate } from "@/components/AppProvider";
import MealCard from "@/components/MealCard";
import MealModal from "@/components/MealModal";
import FoodImage from "@/components/FoodImage";
import { MEALS, RESTAURANTS, restaurantById } from "@/lib/data";
import { restaurantImage } from "@/lib/images";

const FILTERS: [string, string][] = [["u80", "Under ₹80"], ["u100", "Under ₹100"], ["u120", "Under ₹120"], ["veg", "Vegetarian"], ["nonveg", "Non-vegetarian"], ["protein", "High protein"], ["popular", "Popular"], ["closest", "Closest restaurants"]];

function Inner() {
  const [q, setQ] = useState("");
  const [on, setOn] = useState<string[]>([]);
  const [modal, setModal] = useState<{ id: string; kind: "order" | "schedule" } | null>(null);
  const row = useRef<HTMLDivElement>(null);
  const toggle = (k: string) => setOn((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  const scroll = (dir: number) => row.current?.scrollBy({ left: dir * 480, behavior: "smooth" });

  let meals = MEALS.filter((m) => {
    const r = restaurantById(m.restaurantId)!;
    if (q && !`${m.name} ${r.name} ${m.category} ${r.cuisine}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (on.includes("u80") && m.price > 80) return false;
    if (on.includes("u100") && m.price > 100) return false;
    if (on.includes("u120") && m.price > 120) return false;
    if (on.includes("veg") && !(m.diet === "veg" || m.diet === "vegan")) return false;
    if (on.includes("nonveg") && m.diet !== "nonveg") return false;
    if (on.includes("protein") && m.protein < 20) return false;
    if (on.includes("popular") && !m.popular) return false;
    if (on.includes("closest") && r.distanceKm > 0.6) return false;
    return true;
  });
  if (on.includes("closest")) meals = [...meals].sort((a, b) => restaurantById(a.restaurantId)!.distanceKm - restaurantById(b.restaurantId)!.distanceKm);

  const sorted = [...RESTAURANTS].sort((a, b) => a.distanceKm - b.distanceKm);

  return (
    <div className="space-y-4">
      <div><h1 className="h1">Explore meals</h1><p className="muted">Fictional demonstration partners near campus. Prices, ratings and availability are demo data.</p></div>
      <input className="input" placeholder="Search meals, restaurants, cuisines…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">{FILTERS.map(([k, l]) => <button key={k} className={`chip ${on.includes(k) ? "chip-on" : ""}`} onClick={() => toggle(k)}>{l}</button>)}</div>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-extrabold">Restaurants near campus <span className="tag">{sorted.length} fictional partners</span></h2>
          <div className="hidden gap-2 md:flex">
            <button aria-label="Scroll restaurants left" className="btn-ghost !p-2" onClick={() => scroll(-1)}><ChevronLeft size={18} /></button>
            <button aria-label="Scroll restaurants right" className="btn-ghost !p-2" onClick={() => scroll(1)}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div ref={row} className="scroll-x flex snap-x gap-3 pb-3">
          {sorted.map((r) => (
            <Link key={r.id} href={`/restaurants/${r.id}`} className="card w-56 shrink-0 snap-start bg-cream transition-shadow hover:shadow-lift hover:ring-2 hover:ring-brand">
              <FoodImage src={restaurantImage(r.id)} emoji={r.emoji} alt={r.name} className="mb-2 h-28" />
              <p className="font-bold text-ink">{r.name}</p>
              <p className="muted">{r.cuisine} · {r.distanceKm} km</p>
              <p className="muted">★{r.rating} (demo) · {r.prepMins} min</p>
            </Link>
          ))}
        </div>
      </section>

      {meals.length ? (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">{meals.map((m) => <MealCard key={m.id} meal={m} onOrder={() => setModal({ id: m.id, kind: "order" })} onSchedule={() => setModal({ id: m.id, kind: "schedule" })} />)}</div>
      ) : <div className="card text-center"><p className="font-bold">No meals match</p><p className="muted">Try removing a filter.</p><button className="btn-ghost mt-2" onClick={() => { setOn([]); setQ(""); }}>Clear filters</button></div>}
      {modal && <MealModal mealId={modal.id} kind={modal.kind} onClose={() => setModal(null)} />}
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }