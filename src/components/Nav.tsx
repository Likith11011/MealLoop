"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bot, Compass, Home, Receipt, Repeat, Wallet } from "lucide-react";

const TOP = [
  ["/dashboard", "Home"], ["/restaurants", "Explore"], ["/planner", "AI Planner"], ["/schedule", "Schedule"],
  ["/plans", "Plans"], ["/wallet", "Wallet"], ["/orders", "Orders"], ["/savings", "Savings"],
  ["/partner", "Partner"], ["/business", "Business"],
];
const BOTTOM = [
  ["/dashboard", "Home", Home], ["/restaurants", "Explore", Compass], ["/planner", "Planner", Bot],
  ["/wallet", "Wallet", Wallet], ["/orders", "Orders", Receipt],
] as const;

export default function Nav() {
  const path = usePathname();
  const [mcp, setMcp] = useState<{ mode: string; label: string; detail: string; tools: string[] } | null>(null);
  useEffect(() => { fetch("/api/mcp").then((r) => r.json()).then(setMcp).catch(() => {}); }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2.5">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand"><Repeat size={18} strokeWidth={2.5} className="text-white" /></span>
            <span className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight text-ink">MealLoop</span>
              <span className="block text-[10px] font-medium text-muted">by Swiggy · concept</span>
            </span>
          </Link>
          <nav className="no-scrollbar flex flex-1 gap-1 overflow-x-auto">
            {TOP.map(([h, l]) => (
              <Link key={h} href={h} className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${path === h ? "bg-cream text-brand-dark" : "text-charcoal hover:text-brand-dark"}`}>{l}</Link>
            ))}
          </nav>
          {mcp && (
            <span title={`${mcp.detail}${mcp.tools.length ? " Tools: " + mcp.tools.join(", ") : ""}`}
              className={`hidden whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline ${mcp.mode === "reachable" ? "bg-success/10 text-success" : "bg-surface text-muted"}`}>
              MCP: {mcp.mode === "reachable" ? "reachable" : "simulated"}
            </span>
          )}
        </div>
        <div className="bg-cream py-1 text-center text-[11px] font-medium text-brand-dark">Prototype: fictional restaurants, demo data, simulated payments and verification.</div>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-line bg-white py-2 md:hidden">
        {BOTTOM.map(([h, l, Icon]) => (
          <Link key={h} href={h} className={`flex flex-col items-center gap-0.5 px-2 text-[11px] font-semibold ${path === h ? "text-brand-dark" : "text-muted"}`}>
            <Icon size={20} strokeWidth={path === h ? 2.6 : 2} />{l}
          </Link>
        ))}
      </nav>
    </>
  );
}