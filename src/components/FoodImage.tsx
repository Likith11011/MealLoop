"use client";
import { useState } from "react";

export default function FoodImage({ src, emoji, alt, className = "h-28" }: {
  src?: string; emoji: string; alt: string; className?: string;
}) {
  const [bad, setBad] = useState(false);
  if (!src || bad)
    return <div className={`flex items-center justify-center rounded-xl bg-cream text-5xl ${className}`}>{emoji}</div>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={`w-full rounded-xl object-cover ${className}`} />
  );
}