"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Clock, ArrowUpFromLine, Copy, Check } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface Withdrawal {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  amount: number;
  method: string;
  balance_type: "fiat" | "crypto";
  wallet_address: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { addToast } = useToast();

  const load = async () => {
    const res = await fetch("/api/admin/withdrawals", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setWithdrawals((data.withdrawals || []) as Withdrawal[]);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCopy = (id: string, address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedId(id);
    addToast("Wallet address copied!", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAction = async (id: string, action: "approved" | "rejected") => {
    const w = withdrawals.find((x) => x.id === id);
    if (!w) return;
    const res = await fetch("/api/admin/withdrawals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      addToast(err.error || "Failed to update withdrawal", "error");
      return;
    }

    if (action === "approved") {
      addToast(`Approved $${w.amount.toLocaleString()} withdrawal for ${w.user_name}`, "success");
    } else {
      addToast(`Rejected withdrawal for ${w.user_name} — funds returned`, "info");
    }
    load();
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { icon: typeof Clock; cls: string; bg: string; label: string }> = {
      pending: { icon: Clock, cls: "text-yellow-400", bg: "bg-yellow-400/10", label: "Pending" },
      approved: { icon: CheckCircle2, cls: "text-emerald-400", bg: "bg-emerald-400/10", label: "Approved" },
      rejected: { icon: XCircle, cls: "text-red-400", bg: "bg-red-400/10", label: "Rejected" },
    };
    const s = map[status];
    if (!s) return null;
    return <span className={`inline-flex items-center gap-1 ${s.cls} ${s.bg} px-2 py-0.5 rounded-full text-[11px] font-medium`}><s.icon size={11} /> {s.label}</span>;
  };

  const filtered = filter === "all" ? withdrawals : withdrawals.filter((w) => w.status === filter);
  const pendingCount = withdrawals.filter((w) => w.status === "pending").length;
  const filters: { label: string; value: typeof filter }[] = [
    { label: "All", value: "all" }, { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" }, { label: "Rejected", value: "rejected" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Withdrawal Requests</h2>
        <p className="text-white/60 text-[13px] mt-1">Review and approve user withdrawals</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all ${filter === f.value ? "bg-brand-gold/10 text-brand-gold border border-brand-gold/20" : "bg-white/[0.03] text-white/60 border border-white/[0.06] hover:text-white"}`}
          >
            {f.label}
            {f.value === "pending" && pendingCount > 0 && <span className="ml-1.5 text-yellow-400 text-[10px] font-bold">{pendingCount}</span>}
          </button>
        ))}
      </div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden">
        {filtered.length > 0 ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-white/[0.04]">
                    <th className="text-left text-white/60 font-medium px-5 py-3">User</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Method</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Wallet</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Amount</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Date</th>
                    <th className="text-center text-white/60 font-medium px-5 py-3">Status</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((w) => (
                    <tr key={w.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3"><p className="text-white font-medium">{w.user_name}</p><p className="text-white/55 text-[11px]">{w.user_email}</p></td>
                      <td className="px-5 py-3 text-white/70">{w.method}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-white/60 font-mono text-[11px] max-w-[120px] truncate">{w.wallet_address}</span>
                          {w.wallet_address && (
                            <button onClick={() => handleCopy(w.id, w.wallet_address)} className="shrink-0 w-6 h-6 rounded flex items-center justify-center text-white/40 hover:text-brand-gold hover:bg-brand-gold/10 transition-colors">
                              {copiedId === w.id ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right text-white font-semibold">${w.amount.toLocaleString()}</td>
                      <td className="px-5 py-3 text-white/60">{new Date(w.created_at).toLocaleDateString()}</td>
                      <td className="px-5 py-3 text-center">{statusBadge(w.status)}</td>
                      <td className="px-5 py-3 text-right">
                        {w.status === "pending" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => handleAction(w.id, "approved")} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/20 transition-colors">Approve</button>
                            <button onClick={() => handleAction(w.id, "rejected")} className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-[11px] font-semibold hover:bg-red-500/20 transition-colors">Reject</button>
                          </div>
                        ) : <span className="text-white/40 text-[12px]">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden divide-y divide-white/[0.04]">
              {filtered.map((w) => (
                <div key={w.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0"><p className="text-white text-[13px] font-medium truncate">{w.user_name}</p><p className="text-white/55 text-[11px] truncate">{w.user_email}</p></div>
                    <p className="text-white font-semibold text-[14px] shrink-0 ml-3">${w.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60 text-[11px]">{w.method} · {new Date(w.created_at).toLocaleDateString()}</span>
                    {statusBadge(w.status)}
                  </div>
                  {w.wallet_address && (
                    <div className="flex items-center gap-2">
                      <p className="text-white/55 font-mono text-[10px] truncate flex-1">{w.wallet_address}</p>
                      <button onClick={() => handleCopy(w.id, w.wallet_address)} className="shrink-0 w-6 h-6 rounded flex items-center justify-center text-white/40 hover:text-brand-gold hover:bg-brand-gold/10 transition-colors">
                        {copiedId === w.id ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                      </button>
                    </div>
                  )}
                  {w.status === "pending" && (
                    <div className="flex gap-2">
                      <button onClick={() => handleAction(w.id, "approved")} className="flex-1 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold hover:bg-emerald-500/20 transition-colors">Approve</button>
                      <button onClick={() => handleAction(w.id, "rejected")} className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-400 text-[12px] font-semibold hover:bg-red-500/20 transition-colors">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-14"><ArrowUpFromLine size={20} className="text-white/40 mx-auto mb-2" /><p className="text-white/55 text-[12px]">No withdrawals found</p></div>
        )}
      </motion.div>
    </div>
  );
}
