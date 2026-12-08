"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  HandCoins,
} from "lucide-react";
import type { User } from "@/contexts/AuthContext";

interface Deposit {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  method: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingDeposits: 0,
    pendingWithdrawals: 0,
    totalDeposited: 0,
    totalWithdrawn: 0,
    activePlans: 0,
    pendingLoans: 0,
    recentDeposits: [] as Deposit[],
    recentUsers: [] as User[],
  });

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStats(data);
      });
  }, []);

  const statCards = [
    { label: "Total Users", value: stats.totalUsers.toString(), icon: Users, accent: "text-brand-gold" },
    { label: "Pending Deposits", value: stats.pendingDeposits.toString(), icon: ArrowDownToLine, accent: "text-yellow-400" },
    { label: "Pending Withdrawals", value: stats.pendingWithdrawals.toString(), icon: ArrowUpFromLine, accent: "text-orange-400" },
    { label: "Active Plans", value: stats.activePlans.toString(), icon: TrendingUp, accent: "text-purple-400" },
    { label: "Total Deposited", value: `$${stats.totalDeposited.toLocaleString()}`, icon: DollarSign, accent: "text-emerald-400" },
    { label: "Loan & Joint Requests", value: stats.pendingLoans.toString(), icon: HandCoins, accent: "text-cyan-400" },
  ];

  const statusBadge = (status: string) => {
    const map: Record<string, { icon: typeof Clock; cls: string; label: string }> = {
      pending: { icon: Clock, cls: "text-yellow-400", label: "Pending" },
      approved: { icon: CheckCircle2, cls: "text-emerald-400", label: "Approved" },
      rejected: { icon: XCircle, cls: "text-red-400", label: "Rejected" },
    };
    const s = map[status];
    if (!s) return null;
    return (
      <span className={`flex items-center gap-1 ${s.cls} text-[11px] font-medium`}>
        <s.icon size={11} /> {s.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Admin Dashboard</h2>
        <p className="text-white/60 text-[13px] mt-1">Platform overview and management</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((card, i) => (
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

      <div className="grid lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]">
            <h3 className="text-white font-semibold text-[14px]">Recent Deposits</h3>
            <Link href="/admin/deposits" className="text-brand-gold text-[12px] font-medium hover:text-brand-gold-light transition-colors flex items-center gap-1">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          {stats.recentDeposits.length > 0 ? (
            <div className="divide-y divide-white/[0.04]">
              {stats.recentDeposits.map((d) => (
                <div key={d.id} className="px-5 py-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-white text-[13px] font-medium truncate">{d.userName}</p>
                    <p className="text-white/55 text-[11px]">{d.method} · {new Date(d.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="text-white font-semibold text-[13px]">${d.amount.toLocaleString()}</p>
                    {statusBadge(d.status)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <ArrowDownToLine size={20} className="text-white/40 mx-auto mb-2" />
              <p className="text-white/55 text-[12px]">No deposits yet</p>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]">
            <h3 className="text-white font-semibold text-[14px]">Recent Users</h3>
            <Link href="/admin/users" className="text-brand-gold text-[12px] font-medium hover:text-brand-gold-light transition-colors flex items-center gap-1">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          {stats.recentUsers.length > 0 ? (
            <div className="divide-y divide-white/[0.04]">
              {stats.recentUsers.map((u) => (
                <div key={u.id} className="px-5 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[10px] shrink-0">
                    {u.firstName[0]}{u.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-[13px] font-medium truncate">{u.firstName} {u.lastName}</p>
                    <p className="text-white/55 text-[11px] truncate">{u.email}</p>
                  </div>
                  <span className="text-white/55 text-[11px] shrink-0">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <Users size={20} className="text-white/40 mx-auto mb-2" />
              <p className="text-white/55 text-[12px]">No users yet</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
