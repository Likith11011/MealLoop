"use client";
import Link from "next/link";
import type { Meal } from "@/lib/types";
import { restaurantById } from "@/lib/data";
import { mealImage } from "@/lib/images";
import { inr } from "@/lib/utils";
import FoodImage from "./FoodImage";

const DIET: Record<string, string> = { veg: "bg-green-600", vegan: "bg-green-600", egg: "bg-yellow-500", nonveg: "bg-red-600" };

export default function MealCard({ meal, reason, onOrder, onSchedule, children }: {
  meal: Meal; reason?: string; onOrder?: () => void; onSchedule?: () => void; children?: React.ReactNode;
}) {
  const r = restaurantById(meal.restaurantId)!;
  return (
    <div className="card flex flex-col gap-2 p-3 transition-shadow hover:shadow-lift">
      <FoodImage src={mealImage(meal.id)} emoji={meal.emoji} alt={meal.name} className="h-32" />
      <div className="flex items-start gap-2">
        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm ${DIET[meal.diet]}`} title={meal.diet} />
        <div className="min-w-0">
          <p className="font-bold leading-tight text-ink">{meal.name}</p>
          <Link href={`/restaurants/${r.id}`} className="text-xs text-muted hover:text-brand-dark">{r.name} · {r.prepMins} min prep</Link>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-extrabold text-ink">{inr(meal.price)}</span>
        <span className="tag">1 MealLoop credit</span>
        {meal.protein >= 20 && <span className="tag">{meal.protein}g protein</span>}
        {meal.popular && <span className="tag">Popular</span>}
      </div>
      {reason && <p className="text-xs text-muted">Why: {reason}</p>}
      {(onOrder || onSchedule) && (
        <div className="mt-auto flex gap-2 pt-1">
          {onOrder && <button className="btn flex-1" onClick={onOrder}>Redeem</button>}
          {onSchedule && <button className="btn-ghost flex-1" onClick={onSchedule}>Schedule</button>}
        </div>
      )}
      {children}
    </div>
  );
}