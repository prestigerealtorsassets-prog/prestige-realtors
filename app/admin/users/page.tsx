"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Wallet,
  DollarSign,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingUp,
  Gift,
  Users as UsersIcon,
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useAuth, type User } from "@/contexts/AuthContext";

type StoredUser = User & { password?: string };

interface TopUpModal {
  user: StoredUser;
  field: keyof Pick<User, "balance" | "cryptoBalance" | "totalDeposit" | "totalWithdrawal" | "totalProfit" | "bonus" | "referralBonus">;
  label: string;
}

const fieldToColumn: Record<TopUpModal["field"], string> = {
  balance: "balance",
  cryptoBalance: "crypto_balance",
  totalDeposit: "total_deposit",
  totalWithdrawal: "total_withdrawal",
  totalProfit: "total_profit",
  bonus: "bonus",
  referralBonus: "referral_bonus",
};

const balanceFields: { key: TopUpModal["field"]; label: string; icon: React.ElementType; color: string }[] = [
  { key: "balance", label: "Fiat Balance", icon: Wallet, color: "text-blue-400" },
  { key: "cryptoBalance", label: "Crypto Balance", icon: DollarSign, color: "text-orange-400" },
  { key: "totalDeposit", label: "Total Deposit", icon: ArrowDownToLine, color: "text-cyan-400" },
  { key: "totalWithdrawal", label: "Total Withdrawal", icon: ArrowUpFromLine, color: "text-pink-400" },
  { key: "totalProfit", label: "Total Profit", icon: TrendingUp, color: "text-emerald-400" },
  { key: "bonus", label: "Bonus", icon: Gift, color: "text-purple-400" },
  { key: "referralBonus", label: "Referral Bonus", icon: UsersIcon, color: "text-brand-gold" },
];

function mapUserRow(u: Record<string, unknown>): StoredUser {
  return {
    id: u.id as string,
    firstName: u.first_name as string,
    lastName: u.last_name as string,
    email: u.email as string,
    role: u.role as "user" | "admin",
    balance: Number(u.balance) || 0,
    cryptoBalance: Number(u.crypto_balance) || 0,
    totalDeposit: Number(u.total_deposit) || 0,
    totalWithdrawal: Number(u.total_withdrawal) || 0,
    totalProfit: Number(u.total_profit) || 0,
    bonus: Number(u.bonus) || 0,
    referralBonus: Number(u.referral_bonus) || 0,
    createdAt: u.created_at as string,
    username: (u.username as string) || "",
    phone: (u.phone as string) || "",
    country: (u.country as string) || "",
    accountType: (u.account_type as string) || "personal",
    nationality: (u.nationality as string) || "",
  };
}

export default function AdminUsersPage() {
  const router = useRouter();
  const { user: currentUser, refreshUser } = useAuth();
  const [users, setUsers] = useState<StoredUser[]>([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<StoredUser | null>(null);
  const [topUp, setTopUp] = useState<TopUpModal | null>(null);
  const [topUpAmount, setTopUpAmount] = useState("");
  const { addToast } = useToast();

  const loadUsers = async () => {
    const res = await fetch("/api/admin/users", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setUsers((data.users || []) as StoredUser[]);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const filtered = users.filter((u) =>
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleTopUp = async () => {
    if (!topUp || !topUpAmount) return;
    const val = parseFloat(topUpAmount);
    if (isNaN(val)) return;

    const col = fieldToColumn[topUp.field];
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "topup", id: topUp.user.id, column: col, amount: val }),
    });

    if (!res.ok) {
      addToast("Failed to update user", "error");
      return;
    }
    const { user: updated } = await res.json();

    if (currentUser?.id === topUp.user.id) await refreshUser();

    addToast(`Updated ${topUp.label} by $${val.toLocaleString()} for ${topUp.user.firstName}`, "success");
    setTopUp(null);
    setTopUpAmount("");
    await loadUsers();
    if (selectedUser?.id === topUp.user.id && updated) {
      setSelectedUser(updated as StoredUser);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) { addToast("Failed to delete user", "error"); return; }
    addToast("User deleted", "info");
    loadUsers();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">User Management</h2>
        <p className="text-white/60 text-[13px] mt-1">View and manage all platform users</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-10 pr-4 py-2.5 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between">
          <h3 className="text-white font-semibold text-[14px]">All Users</h3>
          <span className="text-white/55 text-[12px]">{filtered.length} users</span>
        </div>

        {filtered.length > 0 ? (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-white/[0.04]">
                    <th className="text-left text-white/60 font-medium px-5 py-3">User</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Email</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Balance</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Joined</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[10px] shrink-0">
                            {u.firstName[0]}{u.lastName[0]}
                          </div>
                          <span className="text-white font-medium">{u.firstName} {u.lastName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-white/70">{u.email}</td>
                      <td className="px-5 py-3 text-right text-white font-semibold">
                        ${(u.balance || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right text-white/60">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => router.push(`/admin/users/edit?id=${u.id}`)}
                            className="px-3 py-1.5 rounded-lg bg-brand-gold/10 text-brand-gold text-[11px] font-semibold hover:bg-brand-gold/20 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(u.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-[11px] font-semibold hover:bg-red-500/20 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-white/[0.04]">
              {filtered.map((u) => (
                <div key={u.id} className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[11px] shrink-0">
                      {u.firstName[0]}{u.lastName[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-[13px] font-medium truncate">{u.firstName} {u.lastName}</p>
                      <p className="text-white/55 text-[11px] truncate">{u.email}</p>
                    </div>
                    <p className="text-white font-semibold text-[13px] shrink-0">${(u.balance || 0).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/admin/users/edit?id=${u.id}`)}
                      className="flex-1 py-2 rounded-lg bg-brand-gold/10 text-brand-gold text-[12px] font-semibold hover:bg-brand-gold/20 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-400 text-[12px] font-semibold hover:bg-red-500/20 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-10">
            <UsersIcon size={20} className="text-white/40 mx-auto mb-2" />
            <p className="text-white/55 text-[12px]">No users found</p>
          </div>
        )}
      </motion.div>

      {/* User detail modal */}
      <AnimatePresence>
        {selectedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedUser(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-navy rounded-xl border border-white/[0.08] w-full max-w-lg max-h-[90dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[11px]">
                    {selectedUser.firstName[0]}{selectedUser.lastName[0]}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[14px]">{selectedUser.firstName} {selectedUser.lastName}</p>
                    <p className="text-white/55 text-[12px]">{selectedUser.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedUser(null)} className="text-white/55 hover:text-white transition-colors">
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <h4 className="text-white/70 text-[12px] font-medium uppercase tracking-wider">Balances — Click to Top Up</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {balanceFields.map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setTopUp({ user: selectedUser, field: f.key, label: f.label })}
                      className="bg-white/[0.03] rounded-lg p-3.5 border border-white/[0.06] hover:border-brand-gold/20 transition-all text-left group"
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <f.icon size={13} className={f.color} />
                        <span className="text-white/60 text-[11px]">{f.label}</span>
                      </div>
                      <p className="text-white font-bold text-[14px]">
                        ${((selectedUser[f.key] as number) || 0).toLocaleString()}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top up modal */}
      <AnimatePresence>
        {topUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4"
            onClick={() => { setTopUp(null); setTopUpAmount(""); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-navy rounded-xl border border-white/[0.08] w-full max-w-sm max-h-[90dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-white/[0.06]">
                <h3 className="text-white font-semibold text-[14px]">Top Up {topUp.label}</h3>
                <p className="text-white/55 text-[12px]">For: {topUp.user.firstName} {topUp.user.lastName}</p>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="text-white/70 text-[12px] mb-2 block">Current: ${((topUp.user[topUp.field] as number) || 0).toLocaleString()}</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55">$</span>
                    <input
                      type="number"
                      placeholder="Amount to add"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-9 pr-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => { setTopUp(null); setTopUpAmount(""); }}
                    className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleTopUp}
                    className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-2.5 rounded-lg text-[13px] transition-colors"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
