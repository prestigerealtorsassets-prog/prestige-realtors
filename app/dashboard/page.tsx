"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import {
  Wallet,
  Bitcoin,
  TrendingUp,
  Gift,
  ArrowDownToLine,
  ArrowUpFromLine,
  Users,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  Receipt,
} from "lucide-react";

type Stock = { symbol: string; company: string; price: string; change: string; pct: string; up: boolean };

export default function DashboardHome() {
  const { user } = useAuth();
  const [activePlans, setActivePlans] = useState(0);
  const [recentTxs, setRecentTxs] = useState<{ id: string; type: string; amount: number; method: string; status: string; date: string }[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/dashboard/overview", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setActivePlans(data.activePlans || 0);
        setRecentTxs(data.recentTxs || []);
      });
    fetch("/api/stocks")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (data?.stocks?.length) setStocks(data.stocks); });
  }, [user]);

  const fmt = (n: number) => `$${(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const mainBalance = (user?.balance || 0) + (user?.cryptoBalance || 0);

  const balanceCards = [
    { label: "Fiat Balance", value: fmt(user?.balance || 0), icon: Wallet, accent: "text-blue-400" },
    { label: "Crypto Balance", value: fmt(user?.cryptoBalance || 0), icon: Bitcoin, accent: "text-orange-400" },
    { label: "Total Profit", value: fmt(user?.totalProfit || 0), icon: TrendingUp, accent: "text-emerald-400" },
    { label: "Bonus", value: fmt(user?.bonus || 0), icon: Gift, accent: "text-purple-400" },
    { label: "Total Deposit", value: fmt(user?.totalDeposit || 0), icon: ArrowDownToLine, accent: "text-cyan-400" },
    { label: "Total Withdrawal", value: fmt(user?.totalWithdrawal || 0), icon: ArrowUpFromLine, accent: "text-pink-400" },
    { label: "Referral Bonus", value: fmt(user?.referralBonus || 0), icon: Users, accent: "text-brand-gold" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-white text-lg font-semibold">Account Overview</h2>
        <p className="text-white/60 text-[13px] mt-0.5">Personal Account</p>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {balanceCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="bg-brand-card rounded-xl p-4 border border-white/[0.06]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/60 text-[11px] font-medium">{card.label}</span>
              <card.icon size={15} className={card.accent} />
            </div>
            <p className="text-white text-base sm:text-lg font-bold truncate">{card.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Stock Market */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]">
          <h3 className="text-white font-semibold text-[14px]">Stock Market Prices</h3>
          <span className="text-emerald-400 text-[10px] font-semibold border border-emerald-500/50 px-2.5 py-1 rounded-md">
            ● Live
          </span>
        </div>

        {stocks.length === 0 ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex justify-between animate-pulse">
                <div className="h-4 bg-white/[0.05] rounded w-16" />
                <div className="h-4 bg-white/[0.05] rounded w-24" />
                <div className="h-4 bg-white/[0.05] rounded w-16" />
              </div>
            ))}
          </div>
        ) : (
          <>
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-white/[0.04]">
                <th className="text-left text-white/60 font-medium px-5 py-2.5">Symbol</th>
                <th className="text-left text-white/60 font-medium px-5 py-2.5">Company</th>
                <th className="text-right text-white/60 font-medium px-5 py-2.5">Price</th>
                <th className="text-right text-white/60 font-medium px-5 py-2.5">Change</th>
                <th className="text-right text-white/60 font-medium px-5 py-2.5">% Change</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((s) => (
                <tr key={s.symbol} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3 text-brand-gold font-semibold">{s.symbol}</td>
                  <td className="px-5 py-3 text-white/70">{s.company}</td>
                  <td className="px-5 py-3 text-white font-medium text-right">{s.price}</td>
                  <td className={`px-5 py-3 text-right font-medium ${s.up ? "text-emerald-400" : "text-red-400"}`}>
                    <span className="inline-flex items-center justify-end gap-1">
                      {s.up ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      {s.change}
                    </span>
                  </td>
                  <td className={`px-5 py-3 text-right font-medium ${s.up ? "text-emerald-400" : "text-red-400"}`}>
                    {s.pct}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-white/[0.04]">
          {stocks.map((s) => (
            <div key={s.symbol} className="px-4 py-3 flex items-center justify-between">
              <div>
                <span className="text-brand-gold font-semibold text-[13px]">{s.symbol}</span>
                <p className="text-white/55 text-[11px]">{s.company}</p>
              </div>
              <div className="text-right">
                <p className="text-white font-medium text-[13px]">{s.price}</p>
                <p className={`text-[11px] font-medium ${s.up ? "text-emerald-400" : "text-red-400"}`}>
                  {s.pct}
                </p>
              </div>
            </div>
          ))}
        </div>
          </>
        )}
      </motion.div>

      {/* Active Plans + Recent Transactions */}
      <div className="grid lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-semibold text-[14px]">Active Plans</h3>
            <span className="text-white/55 text-[12px]">{activePlans} active</span>
          </div>
          {activePlans > 0 ? (
            <a
              href="/dashboard/my-plans"
              className="flex items-center justify-between p-3 rounded-lg bg-brand-gold/[0.06] border border-brand-gold/10 hover:border-brand-gold/20 transition-colors"
            >
              <span className="text-brand-gold text-[13px] font-medium">View my plans</span>
              <ArrowRight size={14} className="text-brand-gold" />
            </a>
          ) : (
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-full bg-white/[0.03] flex items-center justify-center mx-auto mb-3">
                <TrendingUp size={20} className="text-white/40" />
              </div>
              <p className="text-white/55 text-[12px] mb-4">No active investment plans</p>
              <a
                href="/dashboard/trading-plans"
                className="inline-flex items-center gap-2 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold text-[12px] px-5 py-2.5 rounded-lg transition-colors"
              >
                Buy a Plan
                <ArrowRight size={13} />
              </a>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-semibold text-[14px]">Recent Transactions</h3>
            <a href="/dashboard/transactions" className="text-brand-gold text-[12px] font-medium hover:text-brand-gold-light transition-colors">
              View all
            </a>
          </div>
          {recentTxs.length > 0 ? (
            <div className="space-y-2">
              {recentTxs.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                  <div>
                    <p className="text-white text-[12px] font-medium">{t.type}</p>
                    <p className="text-white/55 text-[11px]">{t.method}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-semibold text-[12px]">${t.amount.toLocaleString()}</p>
                    <p className={`text-[10px] capitalize ${t.status === "approved" ? "text-emerald-400" : t.status === "rejected" ? "text-red-400" : "text-yellow-400"}`}>{t.status}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-12 h-12 rounded-full bg-white/[0.03] flex items-center justify-center mx-auto mb-3">
                <Receipt size={20} className="text-white/40" />
              </div>
              <p className="text-white/55 text-[12px]">No transactions yet</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
