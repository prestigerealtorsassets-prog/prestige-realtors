"use client";

import { useState, useRef, useEffect } from "react";
import { Globe2, ChevronDown, Check } from "lucide-react";
import { LOCALES, type Locale } from "@/lib/locales";
import { useLocale } from "@/contexts/LocaleContext";

const FLAG_MAP: Record<string, string> = {
  en: "🇬🇧",
  es: "🇪🇸",
  fr: "🇫🇷",
  pt: "🇧🇷",
  ru: "🇷🇺",
  ar: "🇸🇦",
  de: "🇩🇪",
};

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = LOCALES.find((l) => l.code === locale) || LOCALES[0];

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 text-white/65 hover:text-white transition-colors rounded-lg px-2.5 py-2 hover:bg-white/[0.04]"
        aria-label={t("Language")}
      >
        <Globe2 size={15} className="shrink-0" />
        {!compact && <span className="text-[12px]">{t("Language")}</span>}
        <span className="text-[12px] font-medium text-white/80">{current.label}</span>
        <ChevronDown
          size={13}
          className={`text-white/40 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 z-[100] w-48 bg-brand-navy border border-white/[0.1] rounded-xl overflow-hidden shadow-2xl shadow-black/50">
          <div className="px-3 py-2 border-b border-white/[0.06]">
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">
              {t("Language")}
            </p>
          </div>
          <div className="py-1 max-h-[280px] overflow-y-auto">
            {LOCALES.map((item) => {
              const active = item.code === locale;
              return (
                <button
                  key={item.code}
                  onClick={() => {
                    setLocale(item.code as Locale);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-brand-gold/[0.08] text-brand-gold"
                      : "text-white/70 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="text-[14px] leading-none shrink-0">{FLAG_MAP[item.code] || "🌐"}</span>
                  <span className="text-[12px] font-medium flex-1">{item.label}</span>
                  {active && <Check size={13} className="text-brand-gold shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
