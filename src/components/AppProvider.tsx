"use client";
import Link from "next/link";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { DB, Derived } from "@/lib/types";
import { derive, emptyDb, handle, normalize } from "@/lib/store";

type Res = { ok: boolean; error?: string; data?: any };
type Ctx = {
  db: DB | null; d: Derived | null; ready: boolean;
  act: (type: string, payload?: any) => Promise<Res>;
  toast: (msg: string, err?: boolean) => void;
};
const C = createContext<Ctx>(null as any);
export const useApp = () => useContext(C);
const KEY = "mealloop:v1";

export default function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB | null>(null);
  const [d, setD] = useState<Derived | null>(null);
  const [ready, setReady] = useState(false);
  const [t, setT] = useState<{ m: string; err?: boolean } | null>(null);
  const ref = useRef<DB>(emptyDb());

  const toast = useCallback((m: string, err?: boolean) => {
    setT({ m, err });
    setTimeout(() => setT(null), 3500);
  }, []);

  const commit = (next: DB) => {
    ref.current = next;
    setDb(next);
    setD(derive(next));
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  useEffect(() => {
    let loaded = emptyDb();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) loaded = normalize(JSON.parse(raw));
    } catch {}
    ref.current = loaded;
    setDb(loaded);
    setD(derive(loaded));
    setReady(true);
  }, []);

  const act = useCallback(async (type: string, payload: any = {}): Promise<Res> => {
    try {
      const r = handle(ref.current, type, payload);
      if (r.ok) commit(r.db);
      else toast(r.error || "Something went wrong.", true);
      return { ok: r.ok, error: (r as any).error, data: r.data };
    } catch {
      toast("Unexpected error. Please try again.", true);
      return { ok: false, error: "unexpected" };
    }
  }, [toast]);

  return (
    <C.Provider value={{ db, d, ready, act, toast }}>
      {children}
      {t && (
        <div className={`fixed bottom-24 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg md:bottom-8 ${t.err ? "bg-red-600" : "bg-ink"}`}>
          {t.m}
        </div>
      )}
    </C.Provider>
  );
}

export function Gate({ children }: { children: ReactNode }) {
  const { db, ready } = useApp();
  if (!ready) return <div className="p-10 text-center text-ink/60">Loading…</div>;
  if (!db?.student)
    return (
      <div className="card mx-auto mt-10 max-w-md text-center">
        <p className="text-lg font-bold">Join MealLoop first</p>
        <p className="muted mt-1">Complete a quick onboarding or open the demo account.</p>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/onboarding" className="btn">Start onboarding</Link>
          <Link href="/" className="btn-ghost">Home</Link>
        </div>
      </div>
    );
  return <>{children}</>;
}