"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";

const methods = [
  { name: "Bitcoin", icon: "₿", color: "text-orange-400", bg: "bg-orange-400/10", min: 100, max: 100000, charge: "0%", balanceType: "crypto" as const },
  { name: "Ethereum", icon: "Ξ", color: "text-blue-400", bg: "bg-blue-400/10", min: 100, max: 100000, charge: "0%", balanceType: "crypto" as const },
  { name: "USDT", icon: "₮", color: "text-emerald-400", bg: "bg-emerald-400/10", min: 100, max: 100000, charge: "0%", balanceType: "crypto" as const },
  { name: "Bank Transfer", icon: "$", color: "text-brand-gold", bg: "bg-brand-gold/10", min: 100, max: 100000, charge: "0%", balanceType: "fiat" as const },
];

type WithdrawStep = "choose" | "form" | "submitted";

export default function WithdrawPage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [step, setStep] = useState<WithdrawStep>("choose");
  const [selected, setSelected] = useState(methods[0]);
  const [amount, setAmount] = useState("");
  const [wallet, setWallet] = useState("");

  const handleSubmit = async () => {
    const val = parseFloat(amount);
    if (!val || val < selected.min) { addToast(`Minimum withdrawal is $${selected.min}`, "error"); return; }
    const availBal = selected.balanceType === "crypto" ? (user?.cryptoBalance || 0) : (user?.balance || 0);
    if (val > availBal) { addToast("Insufficient balance", "error"); return; }
    if (!wallet.trim()) { addToast("Enter your wallet address", "error"); return; }

    const res = await fetch("/api/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: val, method: selected.name, wallet: wallet.trim() }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data.error || "Failed to submit withdrawal", "error");
      return;
    }
    await refreshUser();
    setStep("submitted");
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-white text-xl font-semibold">Withdrawal Request</h2>
        <p className="text-white/55 text-[13px] mt-1">Choose a method to withdraw your funds</p>
      </div>

      <AnimatePresence mode="wait">
        {step === "choose" && (
          <motion.div key="choose" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
            {methods.map((m, i) => (
              <motion.div key={m.name} initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="bg-brand-card rounded-xl border border-white/[0.06] p-6 hover:border-brand-gold/20 transition-all"
              >
                <div className={`w-14 h-14 rounded-xl ${m.bg} flex items-center justify-center ${m.color} font-bold text-2xl mb-5`}>{m.icon}</div>
                <h3 className="text-white font-semibold text-lg mb-5">{m.name}</h3>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-[13px]"><span className="text-white/55">Min</span><span className="text-white font-medium">${m.min.toLocaleString()}</span></div>
                  <div className="flex justify-between text-[13px]"><span className="text-white/55">Max</span><span className="text-white font-medium">${m.max.toLocaleString()}</span></div>
                  <div className="border-t border-white/[0.06] pt-3 flex justify-between text-[13px]"><span className="text-white/55">Charge</span><span className="text-emerald-400 font-medium">{m.charge}</span></div>
                </div>
                <button onClick={() => { setSelected(m); setStep("form"); }}
                  className="w-full py-3 rounded-xl text-[13px] font-semibold transition-all border border-white/[0.08] text-white/60 hover:border-brand-gold/30 hover:text-brand-gold hover:bg-brand-gold/[0.05]"
                >
                  Withdraw via {m.name}
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}

        {step === "form" && (
          <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-lg">
            <div className="bg-brand-card rounded-xl border border-white/[0.06] p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl ${selected.bg} flex items-center justify-center ${selected.color} font-bold text-xl`}>{selected.icon}</div>
                <div>
                  <h3 className="text-white font-semibold text-[15px]">Withdraw via {selected.name}</h3>
                  <p className="text-white/55 text-[12px]">Available: ${(selected.balanceType === "crypto" ? (user?.cryptoBalance || 0) : (user?.balance || 0)).toLocaleString()}</p>
                </div>
              </div>
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55">$</span>
                  <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-4 py-3.5 text-white text-[14px] placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors"
                  />
                </div>
                <p className="text-white/55 text-[11px] mt-1">Min: ${selected.min.toLocaleString()} · Max: ${selected.max.toLocaleString()}</p>
              </div>
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">Your {selected.name} Wallet Address</label>
                <input type="text" placeholder={`Enter your ${selected.name} wallet address`} value={wallet} onChange={(e) => setWallet(e.target.value)}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white text-[14px] placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors font-mono"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={() => { setStep("choose"); setAmount(""); setWallet(""); }} className="flex-1 py-3.5 rounded-xl text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:text-white transition-all">Go Back</button>
                <button onClick={handleSubmit} className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3.5 rounded-xl text-[14px] transition-colors flex items-center justify-center gap-2">
                  Submit Request <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === "submitted" && (
          <motion.div key="submitted" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-lg">
            <div className="bg-brand-card rounded-xl border border-white/[0.06] p-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto"><Clock size={28} className="text-brand-gold" /></div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-2">Withdrawal Submitted</h3>
                <p className="text-white/55 text-[13px] leading-relaxed">
                  Your withdrawal of <strong className="text-white">${parseFloat(amount).toLocaleString()}</strong> via <strong className="text-white">{selected.name}</strong> is pending admin approval.
                </p>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Status</span>
                  <span className="text-yellow-400 font-medium flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />Pending</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Amount</span>
                  <span className="text-white font-semibold">${parseFloat(amount).toLocaleString()}</span>
                </div>
              </div>
              <button onClick={() => { setAmount(""); setWallet(""); setStep("choose"); }} className="w-full py-3 rounded-xl text-[13px] font-semibold bg-brand-gold hover:bg-brand-gold-light text-brand-dark transition-colors">Done</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
