"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Crown, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";
import { useRouter } from "next/navigation";

interface PlanProduct {
  id: string;
  name: string;
  description: string;
  features: string[];
  roi: number;
  roiPeriod: string;
  minDeposit: number;
  maxDeposit: number;
  badge: string;
}

export default function Plans() {
  const { user } = useAuth();
  const { locale, t } = useLocale();
  const router = useRouter();
  const [plans, setPlans] = useState<PlanProduct[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`/api/plan-products?locale=${locale}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load plans");
        return res.json();
      })
      .then((data: { products: PlanProduct[] }) => {
        if (active) {
          setPlans(data.products);
          setLoadError(false);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setLoadError(true);
          setLoading(false);
        }
      });

    return () => { active = false; };
  }, [locale]);

  const handleGetStarted = (planId: string) => {
    if (user) {
      router.push(`/dashboard/trading-plans?plan=${encodeURIComponent(planId)}`);
    } else {
      router.push("/register");
    }
  };

  return (
    <section id="plans" className="py-28 bg-brand-dark">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Asymmetric header */}
        <div className="grid lg:grid-cols-[2fr_1fr] gap-8 items-end mb-20">
          <motion.h2
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight"
          >
            {t("Choose Your")} <br className="hidden lg:block" />
            <span className="gradient-text">{t("Growth Path")}</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-white/55 text-[14px] leading-relaxed lg:text-right"
          >
            {t("All plans include secure transactions, real-time reporting, and 24/7 expert support.")}
          </motion.p>
        </div>

        {/* Cards — floating, not bordered box */}
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={`relative rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col transition-colors duration-300 ${
                p.badge === "featured"
                  ? "bg-brand-card ring-2 ring-brand-gold lg:-mt-4 lg:-mb-4"
                  : "bg-brand-card hover:bg-[#181e28]"
              }`}
            >
              {p.badge === "featured" && (
                <span className="absolute -top-3 left-6 sm:left-8 flex items-center gap-1.5 bg-brand-gold text-brand-dark text-[11px] font-bold uppercase tracking-wider px-4 py-1.5 rounded-full">
                  <Crown size={10} /> {t("Most Popular")}
                </span>
              )}

              <p className="text-white/55 text-xs font-semibold uppercase tracking-[0.2em] mb-6">{p.name}</p>
              {p.description && <p className="text-white/55 text-[13px] leading-relaxed -mt-4 mb-5">{p.description}</p>}

              <div className="mb-2">
                <span className="font-display text-[3rem] sm:text-[3.8rem] font-bold text-white leading-none">{p.roi}%</span>
                <span className="text-white/55 text-sm ml-1">/ {t(p.roiPeriod)}</span>
              </div>
              <p className="text-white/55 text-[12px] mb-8">
                ${p.minDeposit.toLocaleString()} — {p.maxDeposit > 0 ? `$${p.maxDeposit.toLocaleString()}` : t("Unlimited")}
              </p>

              <ul className="space-y-3.5 mb-10 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-[13px] text-white/60">
                    <Check size={14} className={`shrink-0 mt-0.5 ${p.badge === "featured" ? "text-brand-gold" : "text-brand-gold/60"}`} />
                    {t(f)}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleGetStarted(p.id)}
                className={`flex items-center justify-center gap-2 font-semibold py-4 rounded-full text-sm transition-all duration-300 group w-full ${
                  p.badge === "featured"
                    ? "bg-brand-gold hover:bg-brand-gold-light text-brand-dark"
                    : "bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white"
                }`}
              >
                {user ? t("Invest Now") : t("Get Started")}
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>
        {loadError && (
          <p role="status" className="text-center text-red-300 text-sm mt-8">
            {t("Investment plans could not be loaded. Please try again later.")}
          </p>
        )}
        {!loading && !loadError && plans.length === 0 && (
          <p role="status" className="text-center text-white/55 text-sm mt-8">
            {t("Investment plans are being updated. Please check back soon.")}
          </p>
        )}
      </div>
    </section>
  );
}
