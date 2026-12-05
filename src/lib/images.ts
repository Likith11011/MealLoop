import data from "./images.json";
import { MEALS, mealById } from "./data";

type Img = { src: string; title: string; credit: string; license: string; page: string };
const imgs = data as Record<string, Img>;

const HERO: Record<string, string[]> = {
  r1: ["m2", "m3", "m1", "m4"],
  r2: ["m5", "m6", "m7", "m8"],
  r3: ["m10", "m9", "m11", "m12"],
  r4: ["m13", "m14", "m16", "m15"],
  r5: ["m17", "m18", "m19", "m20"],
  r6: ["m21", "m22", "m23", "m24"],
};

export const mealImage = (id: string) => imgs[id]?.src;
export const restaurantImage = (rid: string) => {
  const pick = (HERO[rid] || []).find((m) => imgs[m]) || MEALS.find((x) => x.restaurantId === rid && imgs[x.id])?.id;
  return pick ? imgs[pick].src : undefined;
};
export const allCredits = () =>
  Object.entries(imgs).map(([id, v]) => ({ id, name: mealById(id)?.name ?? id, ...v }));