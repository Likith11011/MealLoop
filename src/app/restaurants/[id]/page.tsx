"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Clock, MapPin, Star } from "lucide-react";
import { Gate } from "@/components/AppProvider";
import MealCard from "@/components/MealCard";
import MealModal from "@/components/MealModal";
import FoodImage from "@/components/FoodImage";
import { MEALS, restaurantById } from "@/lib/data";
import { restaurantImage } from "@/lib/images";

function Inner() {
  const { id } = useParams<{ id: string }>();
  const r = restaurantById(id);
  const [modal, setModal] = useState<{ id: string; kind: "order" | "schedule" } | null>(null);
  if (!r) return <div className="card">Restaurant not found. <Link className="text-brand-dark underline" href="/restaurants">Back</Link></div>;
  const menu = MEALS.filter((m) => m.restaurantId === r.id);
  return (
    <div className="space-y-4">
      <Link href="/restaurants" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-dark"><ArrowLeft size={16} /> All restaurants</Link>
      <div className="card overflow-hidden p-0">
        <FoodImage src={restaurantImage(r.id)} emoji={r.emoji} alt={r.name} className="h-48 !rounded-b-none !rounded-t-2xl md:h-64" />
        <div className="p-4">
          <h1 className="h1">{r.name}</h1>
          <p className="muted">{r.cuisine}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-charcoal">
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1"><Star size={13} /> {r.rating} (demo)</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1"><MapPin size={13} /> {r.distanceKm} km from campus</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1"><Clock size={13} /> ~{r.prepMins} min prep</span>
          </div>
          <p className="mt-3 text-xs text-muted">Fictional demo partner, not a real Swiggy partner. Menu availability is not live.</p>
        </div>
      </div>
      <h2 className="font-extrabold">MealLoop menu <span className="tag">{menu.length} meals</span></h2>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">{menu.map((m) => <MealCard key={m.id} meal={m} onOrder={() => setModal({ id: m.id, kind: "order" })} onSchedule={() => setModal({ id: m.id, kind: "schedule" })} />)}</div>
      {modal && <MealModal mealId={modal.id} kind={modal.kind} onClose={() => setModal(null)} />}
    </div>
  );
}
export default function Page() { return <Gate><Inner /></Gate>; }