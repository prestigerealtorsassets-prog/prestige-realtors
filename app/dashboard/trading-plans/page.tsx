"use client";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";
import { useToast } from "@/components/ui/Toast";

interface PlanProduct {
  id: string;
  name: string;
  roi: number;
  roiPeriod: string;
  duration: number;
  durationUnit: string;
  minDeposit: number;
  maxDeposit: number;
}

const quickAmounts = [100, 250, 500, 1000, 1500, 2000];

function TradingPlansContent() {
  const { user, refreshUser } = useAuth();
  const { locale, t } = useLocale();
  const { addToast } = useToast();
  const searchParams = useSearchParams();
  const [plans, setPlans] = useState<PlanProduct[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"balance" | "crypto">("balance");
  const [done, setDone] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/plan-products?locale=${locale}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load plans");
        return res.json();
      })
      .then((data: { products: PlanProduct[] }) => {
        if (!active) return;
        const availablePlans = data.products;
        setPlans(availablePlans);
        const requestedId = searchParams.get("plan");
        setSelectedPlanId(
          availablePlans.some((item) => item.id === requestedId)
            ? requestedId || ""
            : availablePlans[0]?.id || ""
        );
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoadingPlans(false);
      });

    return () => { active = false; };
  }, [locale, searchParams]);

  const plan = plans.find((item) => item.id === selectedPlanId);
  const val = parseFloat(amount) || 0;
  const availableBalance = paymentMethod === "balance" ? (user?.balance || 0) : (user?.cryptoBalance || 0);

  const handleInvest = async () => {
    if (!plan) return;
    if (!val || val < plan.minDeposit) { addToast(`${t("Minimum deposit for this plan is")} $${plan.minDeposit.toLocaleString()}`, "error"); return; }
    if (plan.maxDeposit > 0 && val > plan.maxDeposit) { addToast(`${t("Maximum deposit for this plan is")} $${plan.maxDeposit.toLocaleString()}`, "error"); return; }
    if (val > availableBalance) { addToast(t("Insufficient balance"), "error"); return; }

    const res = await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId: plan.id, amount: val, paymentMethod, locale }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data.error || t("Failed to create plan"), "error");
      return;
    }
    await refreshUser();
    setDone(true);
    addToast(`${t("Invested")} $${val.toLocaleString()} ${t("in")} ${plan.name}`, "success");
  };

  if (loadingPlans) {
    return     <div className="py-16 text-center text-white/55 text-sm">{t("Loading investment plans...")}</div>;
  }

  if (loadError || !plan) {
    return (
      <div role="status" className="py-16 text-center text-white/55 text-sm">
        {loadError
          ? t("Investment plans could not be loaded. Please try again later.")
          : t("No active investment plans are available right now.")}
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-6">
        <div><h2 className="text-white text-lg font-semibold">{t("Trading Plans")}</h2></div>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="max-w-md bg-brand-card rounded-xl border border-white/[0.06] p-8 text-center space-y-4"
        >
          <div className="w-14 h-14 rounded-full bg-emerald-400/10 flex items-center justify-center mx-auto"><CheckCircle2 size={26} className="text-emerald-400" /></div>
          <div>
            <h3 className="text-white font-semibold text-lg mb-1.5">{t("Investment Active!")}</h3>
            <p className="text-white/60 text-[13px]">{t("You invested")} <strong className="text-white">${val.toLocaleString()}</strong> {t("in")} <strong className="text-white">{plan.name}</strong>.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => { setDone(false); setAmount(""); }} className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:text-white transition-all">{t("Invest More")}</button>
            <Link href="/dashboard/my-plans" className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold bg-brand-gold hover:bg-brand-gold-light text-brand-dark transition-colors text-center">{t("My Plans")}</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-white text-lg font-semibold">{t("Trading Plans")}</h2><p className="text-white/60 text-[13px] mt-0.5">{t("Choose a plan and invest")}</p></div>
      <div className="grid lg:grid-cols-[1fr_300px] gap-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-brand-card rounded-xl border border-white/[0.06] p-5 space-y-5">
          <div>
            <label className="text-white/60 text-[12px] font-medium mb-2 block">{t("Select Plan")}</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {plans.map((p) => (
                <button key={p.id} onClick={() => setSelectedPlanId(p.id)}
                  className={`p-3 rounded-xl border text-center transition-all text-[12px] font-medium ${selectedPlanId === p.id ? "border-brand-gold/30 bg-brand-gold/[0.08] text-brand-gold" : "border-white/[0.06] text-white/60 hover:border-white/[0.1]"}`}
                >{p.name}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-white/60 text-[12px] font-medium mb-2 block">{t("Quick Amount")}</label>
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map((a) => (
                <button key={a} onClick={() => setAmount(String(a))}
                  className={`px-3.5 py-2 rounded-lg border text-[12px] font-medium transition-all ${amount === String(a) ? "border-brand-gold/30 bg-brand-gold/[0.08] text-brand-gold" : "border-white/[0.08] text-white/60 hover:border-brand-gold/30 hover:text-brand-gold"}`}
                >${a.toLocaleString()}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-white/60 text-[12px] font-medium mb-2 block">{t("Amount")}</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55">$</span>
              <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-9 pr-4 py-3.5 text-white text-lg font-medium placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
              />
            </div>
            <p className="text-white/55 text-[11px] mt-1.5">{t("Min")}: ${plan.minDeposit.toLocaleString()} · {t("Max")}: {plan.maxDeposit > 0 ? `$${plan.maxDeposit.toLocaleString()}` : t("Unlimited")}</p>
          </div>
          <div>
            <label className="text-white/60 text-[12px] font-medium mb-2 block">{t("Pay From")}</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(["balance", "crypto"] as const).map((m) => {
                const bal = m === "balance" ? (user?.balance || 0) : (user?.cryptoBalance || 0);
                return (
                  <button key={m} onClick={() => setPaymentMethod(m)}
                    className={`p-3 rounded-xl border text-left transition-all ${paymentMethod === m ? "border-brand-gold/30 bg-brand-gold/[0.06]" : "border-white/[0.06] hover:border-white/[0.1]"}`}
                  >
                    <p className={`text-[12px] font-medium ${paymentMethod === m ? "text-brand-gold" : "text-white/60"}`}>{m === "balance" ? t("Fiat Balance") : t("Crypto Balance")}</p>
                    <p className="text-white font-semibold text-[13px] mt-0.5">${bal.toLocaleString()}</p>
                  </button>
                );
              })}
            </div>
          </div>
          <button onClick={handleInvest} className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3.5 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2">
            {t("Invest Now")} <ArrowRight size={15} />
          </button>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-brand-card rounded-xl border border-white/[0.06] p-5 h-fit">
          <h3 className="text-white font-semibold text-[14px] mb-4">{t("Plan Details")}</h3>
          <div className="space-y-3">
            {[
              { label: "Plan", value: plan.name },
              { label: t("Duration"), value: `${plan.duration} ${t(plan.durationUnit)}` },
              { label: t("ROI"), value: `${plan.roi}% ${t(plan.roiPeriod)}` },
              { label: t("Min Deposit"), value: `$${plan.minDeposit.toLocaleString()}` },
              { label: t("Max Deposit"), value: plan.maxDeposit > 0 ? `$${plan.maxDeposit.toLocaleString()}` : t("Unlimited") },
            ].map((row) => (
              <div key={row.label} className="flex justify-between text-[13px]">
                <span className="text-white/55">{row.label}</span>
                <span className="text-brand-gold font-medium">{row.value}</span>
              </div>
            ))}
            <div className="border-t border-white/[0.06] pt-3 flex justify-between text-[13px]">
              <span className="text-white/55">{t("You invest")}</span>
              <span className="text-white font-bold">{val > 0 ? `$${val.toLocaleString()}` : "—"}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function TradingPlansPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-brand-gold/30 border-t-brand-gold rounded-full animate-spin" /></div>}>
      <TradingPlansContent />
    </Suspense>
  );
}
