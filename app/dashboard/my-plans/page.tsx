"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Briefcase, ArrowRight, TrendingUp, Clock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface Plan {
  id: string;
  user_id: string;
  plan_name: string;
  amount: number;
  payment_method: string;
  duration: string;
  profit: string;
  status: "active" | "completed" | "cancelled";
  created_at: string;
}

export default function MyPlansPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/plans", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.plans) setPlans(data.plans as Plan[]);
      });
  }, [user]);

  const statusColor: Record<string, string> = {
    active: "text-emerald-400 border border-emerald-500/50",
    completed: "text-blue-400 border border-blue-500/50",
    cancelled: "text-red-400 border border-red-500/50",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">My Investment Plans</h2>
        <p className="text-white/60 text-[13px] mt-0.5">Track your active and past investments</p>
      </div>

      {plans.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-brand-card rounded-xl border border-white/[0.06] p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-brand-gold/10 flex items-center justify-center">
                    <TrendingUp size={16} className="text-brand-gold" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[13px]">{p.plan_name}</p>
                    <p className="text-white/55 text-[11px]">{p.duration}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md capitalize ${statusColor[p.status] || statusColor.active}`}>
                  {p.status}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[12px]">
                  <span className="text-white/55">Invested</span>
                  <span className="text-white font-semibold">${Number(p.amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-white/55">Monthly Profit</span>
                  <span className="text-emerald-400 font-medium">{p.profit}</span>
                </div>
                <div className="flex justify-between text-[12px]">
                  <span className="text-white/55">Paid via</span>
                  <span className="text-white/70 capitalize">{p.payment_method === "balance" ? "Fiat" : "Crypto"}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-white/40 text-[11px]">
                <Clock size={11} />
                {new Date(p.created_at).toLocaleDateString()}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] p-10 text-center"
        >
          <div className="w-14 h-14 rounded-full bg-white/[0.03] flex items-center justify-center mx-auto mb-4">
            <Briefcase size={22} className="text-white/40" />
          </div>
          <p className="text-white/55 text-[13px] mb-5">No active investment plans yet</p>
          <a
            href="/dashboard/trading-plans"
            className="inline-flex items-center gap-2 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold text-[12px] px-5 py-2.5 rounded-lg transition-colors"
          >
            Buy a Plan
            <ArrowRight size={13} />
          </a>
        </motion.div>
      )}
    </div>
  );
}
