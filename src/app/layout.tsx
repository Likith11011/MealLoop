import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Figtree } from "next/font/google";
import type { ReactNode } from "react";
import AppProvider from "@/components/AppProvider";
import Nav from "@/components/Nav";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  title: "MealLoop – by Swiggy (concept prototype)",
  description: "Flexible prepaid meal credits for college students. Competition concept prototype.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={figtree.className}>
        <AppProvider>
          <Nav />
          <main className="mx-auto max-w-5xl px-4 pb-6 pt-5">{children}</main>
          <footer className="mx-auto max-w-5xl px-4 pb-28 pt-2 text-center text-xs text-muted md:pb-8">
            Concept prototype, not an official Swiggy product. Food photos from Wikimedia Commons. <Link href="/credits" className="underline hover:text-ink">Photo credits</Link>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}