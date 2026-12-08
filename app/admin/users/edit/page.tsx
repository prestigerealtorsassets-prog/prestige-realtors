"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useAuth, type User } from "@/contexts/AuthContext";

type StoredUser = User & { password?: string };

function EditInvestorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user: currentUser, refreshUser } = useAuth();
  const { addToast } = useToast();
  const userId = searchParams.get("id");

  const [user, setUser] = useState<StoredUser | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [accountType, setAccountType] = useState("personal");
  const [nationality, setNationality] = useState("");

  const [activeDeposit, setActiveDeposit] = useState("");
  const [lastDeposit, setLastDeposit] = useState("");
  const [balance, setBalance] = useState("");
  const [dailyReturn, setDailyReturn] = useState("");
  const [totalReturn, setTotalReturn] = useState("");
  const [pendingDeposit, setPendingDeposit] = useState("");

  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [lastWithdrawal, setLastWithdrawal] = useState("");
  const [pendingWithdrawal, setPendingWithdrawal] = useState("");

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/admin/users?id=${encodeURIComponent(userId)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.user) {
          router.push("/admin/users");
          return;
        }
        const u = data.user;
        setUser(u);
        setFullName(`${u.firstName} ${u.lastName}`);
        setEmail(u.email);
        setUsername(u.username || "");
        setPhone(u.phone || "");
        setCountry(u.country || "");
        setAccountType(u.accountType || "personal");
        setNationality(u.nationality || "");
        setBalance(String(u.balance));
        setActiveDeposit(String(u.totalDeposit));
        setLastDeposit(String(u.lastDeposit || 0));
        setDailyReturn(String(u.dailyReturn || 0));
        setTotalReturn(String(u.totalProfit));
        setPendingDeposit(String(u.pendingDeposit || 0));
        setWithdrawalAmount(String(u.totalWithdrawal));
        setLastWithdrawal(String(u.lastWithdrawal || 0));
        setPendingWithdrawal(String(u.pendingWithdrawal || 0));
      });
  }, [userId, router]);

  const saveUser = async (updates: Record<string, unknown>) => {
    if (!userId) return false;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: userId, updates }),
    });
    if (!res.ok) {
      addToast("Failed to save changes", "error");
      return false;
    }
    const { user: updated } = await res.json();
    if (updated) setUser(updated);
    if (currentUser?.id === userId) await refreshUser();
    return true;
  };

  const handleUpdateUser = async () => {
    const names = fullName.trim().split(" ");
    const first_name = names[0] || "";
    const last_name = names.slice(1).join(" ") || "";
    const updates: Record<string, unknown> = { first_name, last_name, email, username, phone, country, account_type: accountType, nationality };
    if (newPassword.trim()) updates.password = newPassword.trim();
    if (await saveUser(updates)) {
      addToast("User details updated", "success");
    }
  };

  const handleUpdateDeposit = async () => {
    if (
      await saveUser({
        total_deposit: parseFloat(activeDeposit) || 0,
        last_deposit: parseFloat(lastDeposit) || 0,
        balance: parseFloat(balance) || 0,
        daily_return: parseFloat(dailyReturn) || 0,
        total_profit: parseFloat(totalReturn) || 0,
        pending_deposit: parseFloat(pendingDeposit) || 0,
      })
    ) {
      addToast("Deposit details updated", "success");
    }
  };

  const handleRejectDeposit = async () => {
    if (await saveUser({ pending_deposit: 0 })) {
      setPendingDeposit("0");
      addToast("Pending deposit rejected", "info");
    }
  };

  const handleUpdateWithdrawal = async () => {
    if (
      await saveUser({
        total_withdrawal: parseFloat(withdrawalAmount) || 0,
        last_withdrawal: parseFloat(lastWithdrawal) || 0,
        pending_withdrawal: parseFloat(pendingWithdrawal) || 0,
      })
    ) {
      addToast("Withdrawal details updated", "success");
    }
  };

  const handleDelete = async () => {
    if (!userId) return;
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(userId)}`, { method: "DELETE" });
    if (!res.ok) { addToast("Failed to delete user", "error"); return; }
    addToast("User deleted", "info");
    router.push("/admin/users");
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand-gold/30 border-t-brand-gold rounded-full animate-spin" />
      </div>
    );
  }

  const inputClass = "w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.push("/admin/users")} className="text-white/60 hover:text-white transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-white text-lg font-semibold">Edit Investor</h2>
          <p className="text-white/60 text-[13px] mt-0.5">Update details for {user.firstName} {user.lastName}</p>
        </div>
      </div>

      {/* User Details */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/[0.06]">
          <h3 className="text-brand-gold font-semibold text-[14px]">User Details</h3>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">User ID</label>
            <input type="text" value={user.id} readOnly className={`${inputClass} opacity-50 cursor-not-allowed`} />
          </div>
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Full Name</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="@username" className={inputClass} />
            </div>
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 8900" className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Country</label>
              <input type="text" value={country} onChange={(e) => setCountry(e.target.value)} placeholder="e.g. ng" className={inputClass} />
            </div>
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Account Type</label>
              <select value={accountType} onChange={(e) => setAccountType(e.target.value)} className={inputClass}>
                <option value="personal">Personal</option>
                <option value="business">Business</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Nationality</label>
            <input type="text" value={nationality} onChange={(e) => setNationality(e.target.value)} placeholder="e.g. Nigerian" className={inputClass} />
          </div>
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Password</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className={`${inputClass} pr-10`}
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button onClick={handleUpdateUser} className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2">
            <Save size={15} />
            Update User
          </button>
        </div>
      </motion.div>

      {/* Deposit Details */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/[0.06]">
          <h3 className="text-brand-gold font-semibold text-[14px]">Deposit Details</h3>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Active Deposit</label>
              <input type="number" value={activeDeposit} onChange={(e) => setActiveDeposit(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Last Deposit</label>
              <input type="number" value={lastDeposit} onChange={(e) => setLastDeposit(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Balance</label>
              <input type="number" value={balance} onChange={(e) => setBalance(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Daily Return</label>
              <input type="number" value={dailyReturn} onChange={(e) => setDailyReturn(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Total Return</label>
              <input type="number" value={totalReturn} onChange={(e) => setTotalReturn(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Pending Deposit</label>
              <input type="number" value={pendingDeposit} onChange={(e) => setPendingDeposit(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleUpdateDeposit} className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors">
              Update Deposit
            </button>
            <button onClick={handleRejectDeposit} className="flex-1 bg-red-500/80 hover:bg-red-500 text-white font-semibold py-3 rounded-lg text-[13px] transition-colors">
              Reject Deposit
            </button>
          </div>
        </div>
      </motion.div>

      {/* Withdrawal Details */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/[0.06]">
          <h3 className="text-brand-gold font-semibold text-[14px]">Withdrawal Details</h3>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Withdrawal Amount</label>
            <input type="number" value={withdrawalAmount} onChange={(e) => setWithdrawalAmount(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Last Withdrawal</label>
              <input type="number" value={lastWithdrawal} onChange={(e) => setLastWithdrawal(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Pending Withdrawal</label>
              <input type="number" value={pendingWithdrawal} onChange={(e) => setPendingWithdrawal(e.target.value)} className={inputClass} />
            </div>
          </div>

          <button onClick={handleUpdateWithdrawal} className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors">
            Update Withdrawal
          </button>
        </div>
      </motion.div>

      {/* Danger zone */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-brand-card rounded-xl border border-red-500/10 overflow-hidden">
        <div className="p-5">
          <h3 className="text-red-400 font-semibold text-[14px] mb-2">Danger Zone</h3>
          <p className="text-white/60 text-[12px] mb-4">Permanently delete this investor and all their data.</p>
          <button onClick={handleDelete} className="bg-red-500/80 hover:bg-red-500 text-white font-semibold py-2.5 px-5 rounded-lg text-[12px] transition-colors flex items-center gap-2">
            <Trash2 size={14} />
            Delete Investor
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function EditInvestorPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-brand-gold/30 border-t-brand-gold rounded-full animate-spin" /></div>}>
      <EditInvestorContent />
    </Suspense>
  );
}
