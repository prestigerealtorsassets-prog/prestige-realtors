"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface ProfitEntry {
  id: string;
  plan_name: string;
  amount: number;
  note: string;
  created_at: string;
}

export default function ProfitHistoryPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<ProfitEntry[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/profit-history", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (data?.entries) setEntries(data.entries as ProfitEntry[]); });
  }, [user]);

  const total = entries.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <div><h2 className="text-white text-lg font-semibold">ROI / Profit History</h2><p className="text-white/60 text-[13px] mt-0.5">Track all profit credited to your account</p></div>
      {entries.length > 0 && (
        <div className="bg-brand-card rounded-xl border border-white/[0.06] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5"><TrendingUp size={16} className="text-emerald-400" /><span className="text-white/60 text-[13px]">Total Profit Earned</span></div>
          <span className="text-emerald-400 font-bold text-lg">${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      )}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden">
        {entries.length > 0 ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead><tr className="border-b border-white/[0.04]">
                  <th className="text-left text-white/60 font-medium px-5 py-3">Plan</th>
                  <th className="text-left text-white/60 font-medium px-5 py-3">Note</th>
                  <th className="text-right text-white/60 font-medium px-5 py-3">Amount</th>
                  <th className="text-right text-white/60 font-medium px-5 py-3">Date</th>
                </tr></thead>
                <tbody>
                  {entries.map((e) => (
                    <tr key={e.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3 text-white font-medium">{e.plan_name}</td>
                      <td className="px-5 py-3 text-white/60">{e.note || "—"}</td>
                      <td className="px-5 py-3 text-right text-emerald-400 font-semibold">+${e.amount.toLocaleString()}</td>
                      <td className="px-5 py-3 text-right text-white/60">{new Date(e.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden divide-y divide-white/[0.04]">
              {entries.map((e) => (
                <div key={e.id} className="p-4 flex items-center justify-between">
                  <div><p className="text-white text-[13px] font-medium">{e.plan_name}</p><p className="text-white/55 text-[11px]">{e.note || new Date(e.created_at).toLocaleDateString()}</p></div>
                  <div className="text-right"><p className="text-emerald-400 font-semibold text-[13px]">+${e.amount.toLocaleString()}</p><p className="text-white/40 text-[10px]">{new Date(e.created_at).toLocaleDateString()}</p></div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-14">
            <div className="w-12 h-12 rounded-full bg-white/[0.03] flex items-center justify-center mx-auto mb-3"><Clock size={20} className="text-white/40" /></div>
            <p className="text-white/55 text-[12px]">No profit history yet</p>
            <p className="text-white/40 text-[11px] mt-1">Profit is credited by admin when your plan earns returns</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
