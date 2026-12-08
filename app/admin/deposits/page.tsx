"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Clock, ArrowDownToLine } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface Deposit {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  amount: number;
  method: string;
  wallet: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export default function AdminDepositsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const { addToast } = useToast();

  const loadDeposits = async () => {
    const res = await fetch("/api/admin/deposits", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setDeposits((data.deposits || []) as Deposit[]);
    }
  };

  useEffect(() => { loadDeposits(); }, []);

  const filtered = filter === "all" ? deposits : deposits.filter((d) => d.status === filter);

  const handleAction = async (id: string, action: "approved" | "rejected") => {
    const deposit = deposits.find((d) => d.id === id);
    if (!deposit) return;

    const res = await fetch("/api/admin/deposits", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      addToast(err.error || "Failed to update deposit", "error");
      return;
    }

    if (action === "approved") {
      addToast(`Approved $${deposit.amount.toLocaleString()} deposit for ${deposit.user_name}`, "success");
    } else {
      addToast(`Rejected deposit for ${deposit.user_name}`, "info");
    }
    loadDeposits();
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { icon: typeof Clock; cls: string; bg: string; label: string }> = {
      pending: { icon: Clock, cls: "text-yellow-400", bg: "bg-yellow-400/10", label: "Pending" },
      approved: { icon: CheckCircle2, cls: "text-emerald-400", bg: "bg-emerald-400/10", label: "Approved" },
      rejected: { icon: XCircle, cls: "text-red-400", bg: "bg-red-400/10", label: "Rejected" },
    };
    const s = map[status];
    if (!s) return null;
    return (
      <span className={`inline-flex items-center gap-1 ${s.cls} ${s.bg} px-2 py-0.5 rounded-full text-[11px] font-medium`}>
        <s.icon size={11} /> {s.label}
      </span>
    );
  };

  const filters: { label: string; value: typeof filter }[] = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
  ];

  const pendingCount = deposits.filter((d) => d.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Deposit Requests</h2>
        <p className="text-white/60 text-[13px] mt-1">Review and approve user deposits</p>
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
                    <th className="text-right text-white/60 font-medium px-5 py-3">Amount</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Date</th>
                    <th className="text-center text-white/60 font-medium px-5 py-3">Status</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr key={d.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3">
                        <p className="text-white font-medium">{d.user_name}</p>
                        <p className="text-white/55 text-[11px] truncate">{d.user_email}</p>
                      </td>
                      <td className="px-5 py-3 text-white/70">{d.method}</td>
                      <td className="px-5 py-3 text-right text-white font-semibold">${d.amount.toLocaleString()}</td>
                      <td className="px-5 py-3 text-white/60">{new Date(d.created_at).toLocaleDateString()}</td>
                      <td className="px-5 py-3 text-center">{statusBadge(d.status)}</td>
                      <td className="px-5 py-3 text-right">
                        {d.status === "pending" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => handleAction(d.id, "approved")} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/20 transition-colors">Approve</button>
                            <button onClick={() => handleAction(d.id, "rejected")} className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-[11px] font-semibold hover:bg-red-500/20 transition-colors">Reject</button>
                          </div>
                        ) : <span className="text-white/40 text-[12px]">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden divide-y divide-white/[0.04]">
              {filtered.map((d) => (
                <div key={d.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <p className="text-white text-[13px] font-medium truncate">{d.user_name}</p>
                      <p className="text-white/55 text-[11px] truncate">{d.user_email}</p>
                    </div>
                    <p className="text-white font-semibold text-[14px] shrink-0 ml-3">${d.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-white/60 text-[11px]">{d.method}</span>
                      <span className="text-white/40">·</span>
                      <span className="text-white/55 text-[11px]">{new Date(d.created_at).toLocaleDateString()}</span>
                    </div>
                    {statusBadge(d.status)}
                  </div>
                  {d.status === "pending" && (
                    <div className="flex gap-2">
                      <button onClick={() => handleAction(d.id, "approved")} className="flex-1 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold hover:bg-emerald-500/20 transition-colors">Approve</button>
                      <button onClick={() => handleAction(d.id, "rejected")} className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-400 text-[12px] font-semibold hover:bg-red-500/20 transition-colors">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-14">
            <ArrowDownToLine size={20} className="text-white/40 mx-auto mb-2" />
            <p className="text-white/55 text-[12px]">No deposits found</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
