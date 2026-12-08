"use client";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "./Logo";

const links = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Plans", href: "#plans" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isLoading } = useAuth();
  const { t } = useLocale();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-brand-dark/95 backdrop-blur-xl shadow-2xl shadow-black/40"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between h-20">
        <a href="#hero" className="flex items-center gap-3 group">
          <Logo size={42} />
          <div className="hidden sm:block leading-tight">
            <p className="text-white font-semibold text-[15px] tracking-wide">Prestige Realtors</p>
            <p className="text-brand-gold/70 text-[10px] font-medium tracking-[0.18em] uppercase">Assets</p>
          </div>
        </a>

        <ul className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                className="relative px-4 py-2 text-[13px] font-medium text-white/60 hover:text-white transition-colors duration-200"
              >
                {t(l.label)}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher compact />
          {!isLoading && (
            user ? (
              <a
                href={dashboardHref}
                className="text-[13px] font-semibold text-brand-dark bg-brand-gold hover:bg-brand-gold-light transition-colors px-5 py-2.5 rounded-lg"
              >
                {t("Dashboard")}
              </a>
            ) : (
              <>
                <a href="/login" className="text-[13px] font-medium text-white/60 hover:text-white transition-colors px-4 py-2">
                  {t("Sign In")}
                </a>
                <a href="/register" className="text-[13px] font-semibold text-brand-dark bg-brand-gold hover:bg-brand-gold-light transition-colors px-5 py-2.5 rounded-lg">
                  {t("Get Started")}
                </a>
              </>
            )
          )}
        </div>

        <button className="md:hidden text-white/70 hover:text-white p-1" onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden bg-brand-dark/98 backdrop-blur-xl px-6 py-8 flex flex-col gap-1">
          <div className="mb-3">
            <LanguageSwitcher />
          </div>
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="text-white/60 hover:text-white text-base py-3 transition-colors"
            >
              {t(l.label)}
            </a>
          ))}
          <div className="flex flex-col gap-3 pt-6">
            {!isLoading && (
              user ? (
                <a href={dashboardHref} className="text-center bg-brand-gold text-brand-dark font-semibold py-3.5 rounded-lg text-sm">
                  {t("Dashboard")}
                </a>
              ) : (
                <>
                  <a href="/login" className="text-center text-white/60 py-3 text-sm">{t("Sign In")}</a>
                  <a href="/register" className="text-center bg-brand-gold text-brand-dark font-semibold py-3.5 rounded-lg text-sm">{t("Get Started")}</a>
                </>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
