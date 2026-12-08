"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HandCoins, UserPlus, Clock, CheckCircle2, XCircle } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface LoanRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  purpose: string;
  period: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

interface JointRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  partnerIdentifier: string;
  accountName: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export default function AdminLoansPage() {
  const [loans, setLoans] = useState<LoanRequest[]>([]);
  const [joints, setJoints] = useState<JointRequest[]>([]);
  const [tab, setTab] = useState<"loans" | "joint">("loans");
  const { addToast } = useToast();

  const load = async () => {
    const res = await fetch("/api/admin/loans", { cache: "no-store" });
    if (!res.ok) return;
    const { loans: loanRows, joints: jointRows } = await res.json();

    if (loanRows) {
      setLoans(
        loanRows.map((l: Record<string, unknown>) => ({
          id: l.id as string,
          userId: l.user_id as string,
          userName: l.user_name as string,
          userEmail: l.user_email as string,
          amount: Number(l.amount) || 0,
          purpose: l.purpose as string,
          period: l.period as string,
          reason: l.reason as string,
          status: l.status as LoanRequest["status"],
          createdAt: l.created_at as string,
        }))
      );
    }

    if (jointRows) {
      setJoints(
        jointRows.map((j: Record<string, unknown>) => ({
          id: j.id as string,
          userId: j.user_id as string,
          userName: j.user_name as string,
          userEmail: j.user_email as string,
          partnerIdentifier: j.partner_identifier as string,
          accountName: j.account_name as string,
          status: j.status as JointRequest["status"],
          createdAt: j.created_at as string,
        }))
      );
    }
  };

  useEffect(() => { load(); }, []);

  const updateLoan = async (id: string, status: "approved" | "rejected") => {
    const res = await fetch("/api/admin/loans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "loan", id, status }),
    });
    if (!res.ok) { addToast("Failed to update loan request", "error"); return; }
    addToast(`Loan request ${status}`, status === "approved" ? "success" : "info");
    load();
  };

  const updateJoint = async (id: string, status: "approved" | "rejected") => {
    const res = await fetch("/api/admin/loans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "joint", id, status }),
    });
    if (!res.ok) { addToast("Failed to update joint account request", "error"); return; }
    addToast(`Joint account request ${status}`, status === "approved" ? "success" : "info");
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
    return (
      <span className={`inline-flex items-center gap-1 ${s.cls} ${s.bg} px-2 py-0.5 rounded-full text-[11px] font-medium`}>
        <s.icon size={11} /> {s.label}
      </span>
    );
  };

  const pendingLoans = loans.filter((l) => l.status === "pending").length;
  const pendingJoints = joints.filter((j) => j.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Loan & Joint Account Requests</h2>
        <p className="text-white/60 text-[13px] mt-1">Review requests — use Email to reach out to users</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setTab("loans")}
          className={`px-4 py-2 rounded-lg text-[12px] font-medium transition-all flex items-center gap-2 ${tab === "loans" ? "bg-brand-gold/10 text-brand-gold border border-brand-gold/20" : "bg-white/[0.03] text-white/60 border border-white/[0.06] hover:text-white"}`}
        >
          <HandCoins size={13} /> Loan Requests
          {pendingLoans > 0 && <span className="text-yellow-400 text-[10px] font-bold">{pendingLoans}</span>}
        </button>
        <button onClick={() => setTab("joint")}
          className={`px-4 py-2 rounded-lg text-[12px] font-medium transition-all flex items-center gap-2 ${tab === "joint" ? "bg-brand-gold/10 text-brand-gold border border-brand-gold/20" : "bg-white/[0.03] text-white/60 border border-white/[0.06] hover:text-white"}`}
        >
          <UserPlus size={13} /> Joint Accounts
          {pendingJoints > 0 && <span className="text-yellow-400 text-[10px] font-bold">{pendingJoints}</span>}
        </button>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        {tab === "loans" ? (
          loans.length > 0 ? (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-white/[0.04]">
                      <th className="text-left text-white/60 font-medium px-5 py-3">User</th>
                      <th className="text-right text-white/60 font-medium px-5 py-3">Amount</th>
                      <th className="text-left text-white/60 font-medium px-5 py-3">Purpose</th>
                      <th className="text-left text-white/60 font-medium px-5 py-3">Period</th>
                      <th className="text-left text-white/60 font-medium px-5 py-3">Reason</th>
                      <th className="text-left text-white/60 font-medium px-5 py-3">Date</th>
                      <th className="text-center text-white/60 font-medium px-5 py-3">Status</th>
                      <th className="text-right text-white/60 font-medium px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loans.map((l) => (
                      <tr key={l.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3">
                          <p className="text-white font-medium">{l.userName}</p>
                          <p className="text-white/55 text-[11px]">{l.userEmail}</p>
                        </td>
                        <td className="px-5 py-3 text-right text-white font-semibold">${l.amount.toLocaleString()}</td>
                        <td className="px-5 py-3 text-white/70 capitalize">{l.purpose}</td>
                        <td className="px-5 py-3 text-white/70">{l.period}</td>
                        <td className="px-5 py-3 text-white/60 max-w-[160px] truncate">{l.reason}</td>
                        <td className="px-5 py-3 text-white/60">{new Date(l.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-3 text-center">{statusBadge(l.status)}</td>
                        <td className="px-5 py-3 text-right">
                          {l.status === "pending" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button onClick={() => updateLoan(l.id, "approved")}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/20 transition-colors"
                              >Approve</button>
                              <button onClick={() => updateLoan(l.id, "rejected")}
                                className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-[11px] font-semibold hover:bg-red-500/20 transition-colors"
                              >Reject</button>
                            </div>
                          ) : <span className="text-white/40 text-[12px]">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="md:hidden divide-y divide-white/[0.04]">
                {loans.map((l) => (
                  <div key={l.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-white text-[13px] font-medium truncate">{l.userName}</p>
                        <p className="text-white/55 text-[11px] truncate">{l.userEmail}</p>
                      </div>
                      <p className="text-white font-semibold shrink-0">${l.amount.toLocaleString()}</p>
                    </div>
                    <p className="text-white/60 text-[12px] break-words">{l.reason}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-white/55 text-[11px]">{l.purpose} · {l.period}</span>
                      {statusBadge(l.status)}
                    </div>
                    {l.status === "pending" && (
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => updateLoan(l.id, "approved")} className="flex-1 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold hover:bg-emerald-500/20 transition-colors">Approve</button>
                        <button onClick={() => updateLoan(l.id, "rejected")} className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-400 text-[12px] font-semibold hover:bg-red-500/20 transition-colors">Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-14">
              <HandCoins size={20} className="text-white/40 mx-auto mb-2" />
              <p className="text-white/55 text-[12px]">No loan requests yet</p>
            </div>
          )
        ) : (
          joints.length > 0 ? (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-white/[0.04]">
                      <th className="text-left text-white/60 font-medium px-5 py-3">User</th>
                      <th className="text-left text-white/60 font-medium px-5 py-3">Account Name</th>
                      <th className="text-left text-white/60 font-medium px-5 py-3">Partner</th>
                      <th className="text-left text-white/60 font-medium px-5 py-3">Date</th>
                      <th className="text-center text-white/60 font-medium px-5 py-3">Status</th>
                      <th className="text-right text-white/60 font-medium px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {joints.map((j) => (
                      <tr key={j.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3">
                          <p className="text-white font-medium">{j.userName}</p>
                          <p className="text-white/55 text-[11px]">{j.userEmail}</p>
                        </td>
                        <td className="px-5 py-3 text-white/70">{j.accountName}</td>
                        <td className="px-5 py-3 text-white/60">{j.partnerIdentifier}</td>
                        <td className="px-5 py-3 text-white/60">{new Date(j.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-3 text-center">{statusBadge(j.status)}</td>
                        <td className="px-5 py-3 text-right">
                          {j.status === "pending" ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button onClick={() => updateJoint(j.id, "approved")} className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/20 transition-colors">Approve</button>
                              <button onClick={() => updateJoint(j.id, "rejected")} className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-[11px] font-semibold hover:bg-red-500/20 transition-colors">Reject</button>
                            </div>
                          ) : <span className="text-white/40 text-[12px]">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="md:hidden divide-y divide-white/[0.04]">
                {joints.map((j) => (
                  <div key={j.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-white text-[13px] font-medium truncate">{j.userName}</p>
                        <p className="text-white/55 text-[11px] truncate">{j.userEmail}</p>
                      </div>
                      <p className="text-white/70 text-[13px] shrink-0">{j.accountName}</p>
                    </div>
                    <p className="text-white/55 text-[12px]">Partner: {j.partnerIdentifier}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-white/40 text-[11px]">{new Date(j.createdAt).toLocaleDateString()}</span>
                      {statusBadge(j.status)}
                    </div>
                    {j.status === "pending" && (
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => updateJoint(j.id, "approved")} className="flex-1 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold hover:bg-emerald-500/20 transition-colors">Approve</button>
                        <button onClick={() => updateJoint(j.id, "rejected")} className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-400 text-[12px] font-semibold hover:bg-red-500/20 transition-colors">Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-14">
              <UserPlus size={20} className="text-white/40 mx-auto mb-2" />
              <p className="text-white/55 text-[12px]">No joint account requests yet</p>
            </div>
          )
        )}
      </motion.div>
    </div>
  );
}
