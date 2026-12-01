"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Accessibility, X } from "lucide-react";

const KEY = "sk_a11y";
type Size = "normal" | "lg" | "xl";
type Prefs = { textSize: Size; highContrast: boolean; highlightLinks: boolean };
const defaults: Prefs = { textSize: "normal", highContrast: false, highlightLinks: false };
const sizeLabel: Record<Size, string> = { normal: "רגיל", lg: "גדול", xl: "גדול מאוד" };
const order: Size[] = ["normal", "lg", "xl"];

function apply(p: Prefs) {
  const el = document.documentElement;
  for (const c of ["a11y-text-lg", "a11y-text-xl", "a11y-high-contrast", "a11y-highlight-links"])
    el.classList.remove(c);
  if (p.textSize === "lg") el.classList.add("a11y-text-lg");
  if (p.textSize === "xl") el.classList.add("a11y-text-xl");
  if (p.highContrast) el.classList.add("a11y-high-contrast");
  if (p.highlightLinks) el.classList.add("a11y-highlight-links");
}

function persist(p: Prefs) {
  localStorage.setItem(KEY, JSON.stringify(p));
  apply(p);
}

export default function AccessibilityMenu() {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState<Prefs>(defaults);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      const next = saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
      setP(next);
      apply(next);
    } catch {
      apply(defaults);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  const set = (next: Prefs) => {
    setP(next);
    persist(next);
  };
  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };
  const focus =
    "focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#4A0D1E]";
  const row = `w-full text-right px-3 py-2 rounded-md text-sm mt-2 ${focus}`;

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="תפריט נגישות"
        aria-expanded={open}
        aria-controls="a11y-panel"
        className={`fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full px-4 py-3 text-white shadow-lg bg-[#4A0D1E] ${focus}`}
      >
        <Accessibility size={22} aria-hidden />
        <span className="text-sm font-medium hidden sm:inline">נגישות</span>
      </button>
      {open && (
        <div
          id="a11y-panel"
          role="dialog"
          aria-label="הגדרות נגישות"
          dir="rtl"
          lang="he"
          className="fixed bottom-20 left-4 z-50 w-72 rounded-xl bg-white border border-cream-200 shadow-xl p-4 text-charcoal-800"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading text-lg font-semibold">הגדרות נגישות</h2>
            <button type="button" onClick={close} aria-label="סגירת תפריט נגישות" className={`p-1 rounded-md ${focus}`}>
              <X size={20} aria-hidden />
            </button>
          </div>
          <button
            type="button"
            className={`${row} bg-cream-100 hover:bg-cream-200 mt-0`}
            onClick={() => set({ ...p, textSize: order[(order.indexOf(p.textSize) + 1) % order.length] })}
          >
            גודל טקסט: {sizeLabel[p.textSize]}
          </button>
          <button
            type="button"
            aria-pressed={p.highContrast}
            className={`${row} ${p.highContrast ? "bg-[#4A0D1E] text-white" : "bg-cream-100 hover:bg-cream-200"}`}
            onClick={() => set({ ...p, highContrast: !p.highContrast })}
          >
            ניגודיות גבוהה
          </button>
          <button
            type="button"
            aria-pressed={p.highlightLinks}
            className={`${row} ${p.highlightLinks ? "bg-[#4A0D1E] text-white" : "bg-cream-100 hover:bg-cream-200"}`}
            onClick={() => set({ ...p, highlightLinks: !p.highlightLinks })}
          >
            הדגשת קישורים
          </button>
          <button type="button" className={`${row} border border-cream-300`} onClick={() => { localStorage.removeItem(KEY); set(defaults); apply(defaults); }}>
            איפוס הגדרות
          </button>
          <Link href="/accessibility" onClick={close} className={`${row} block text-center text-burgundy-700 underline`}>
            הצהרת נגישות
          </Link>
        </div>
      )}
    </>
  );
}