"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowDownToLine, ArrowUpFromLine, Clock, CheckCircle2, XCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface TxRow {
  id: string;
  type: "Deposit" | "Withdrawal" | "Transfer";
  amount: number;
  method: string;
  status: string;
  date: string;
}

const statusBadge = (status: string) => {
  const map: Record<string, { icon: typeof Clock; cls: string; border: string }> = {
    pending: { icon: Clock, cls: "text-yellow-400", border: "border-yellow-500/50" },
    approved: { icon: CheckCircle2, cls: "text-emerald-400", border: "border-emerald-500/50" },
    rejected: { icon: XCircle, cls: "text-red-400", border: "border-red-500/50" },
  };
  const s = map[status] || map.pending;
  return <span className={`inline-flex items-center gap-1 ${s.cls} border ${s.border} px-2 py-0.5 rounded-md text-[11px] font-medium capitalize`}><s.icon size={11} /> {status}</span>;
};

export default function TransactionsPage() {
  const { user } = useAuth();
  const [txs, setTxs] = useState<TxRow[]>([]);
  const [filter, setFilter] = useState<"all" | "Deposit" | "Withdrawal" | "Transfer">("all");

  useEffect(() => {
    if (!user) return;
    fetch("/api/transactions", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.txs) setTxs(data.txs as TxRow[]);
      });
  }, [user]);

  const filtered = filter === "all" ? txs : txs.filter((t) => t.type === filter);
  const typeIcon = (type: string) => {
    if (type === "Deposit") return <ArrowDownToLine size={14} className="text-emerald-400" />;
    if (type === "Withdrawal") return <ArrowUpFromLine size={14} className="text-pink-400" />;
    return <ArrowUpFromLine size={14} className="text-blue-400" />;
  };

  return (
    <div className="space-y-6">
      <div><h2 className="text-white text-lg font-semibold">Transaction History</h2><p className="text-white/60 text-[13px] mt-0.5">All your deposits and withdrawals</p></div>
      <div className="flex flex-wrap gap-2">
        {(["all", "Deposit", "Withdrawal", "Transfer"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all capitalize ${filter === f ? "bg-brand-gold/10 text-brand-gold border border-brand-gold/20" : "bg-white/[0.03] text-white/60 border border-white/[0.06] hover:text-white"}`}
          >{f}</button>
        ))}
      </div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden">
        {filtered.length > 0 ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-white/[0.04]">
                    <th className="text-left text-white/60 font-medium px-5 py-3">Type</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Method</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Amount</th>
                    <th className="text-center text-white/60 font-medium px-5 py-3">Status</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr key={t.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3"><div className="flex items-center gap-2">{typeIcon(t.type)}<span className="text-white font-medium">{t.type}</span></div></td>
                      <td className="px-5 py-3 text-white/70">{t.method}</td>
                      <td className="px-5 py-3 text-right text-white font-semibold">${t.amount.toLocaleString()}</td>
                      <td className="px-5 py-3 text-center">{statusBadge(t.status)}</td>
                      <td className="px-5 py-3 text-right text-white/60">{new Date(t.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden divide-y divide-white/[0.04]">
              {filtered.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white/[0.04] shrink-0">{typeIcon(t.type)}</div>
                    <div className="min-w-0"><p className="text-white text-[13px] font-medium truncate">{t.type}</p><p className="text-white/55 text-[11px] truncate">{t.method} · {new Date(t.date).toLocaleDateString()}</p></div>
                  </div>
                  <div className="text-right shrink-0"><p className="text-white font-semibold text-[13px]">${t.amount.toLocaleString()}</p>{statusBadge(t.status)}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-14"><ArrowDownToLine size={20} className="text-white/40 mx-auto mb-2" /><p className="text-white/55 text-[12px]">No transactions yet</p></div>
        )}
      </motion.div>
    </div>
  );
}
