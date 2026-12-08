"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Select from "@/components/ui/Select";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";

export default function RequestLoanPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("investment");
  const [period, setPeriod] = useState("3");
  const [reason, setReason] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;
    if (!amount || parseFloat(amount) <= 0) { addToast("Enter a valid loan amount", "error"); return; }
    if (!reason.trim()) { addToast("Please provide a reason", "error"); return; }

    const res = await fetch("/api/loans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseFloat(amount), purpose, period, reason: reason.trim() }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data.error || "Failed to submit loan request", "error");
      return;
    }
    setDone(true);
  };

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h2 className="text-white text-xl font-semibold">Request a Loan</h2>
        <p className="text-white/55 text-[13px] mt-1">Apply for an investment loan</p>
      </div>

      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="bg-brand-card rounded-xl border border-white/[0.06] p-6 space-y-5"
          >
            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">Loan Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55">$</span>
                <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-4 py-3.5 text-white text-[14px] placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">Purpose</label>
              <Select value={purpose} onChange={setPurpose} options={[
                { value: "investment", label: "Investment" },
                { value: "trading", label: "Trading" },
                { value: "other", label: "Other" },
              ]} />
            </div>
            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">Repayment Period</label>
              <Select value={period} onChange={setPeriod} options={[
                { value: "3", label: "3 Months" },
                { value: "6", label: "6 Months" },
                { value: "12", label: "12 Months" },
              ]} />
            </div>
            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">Reason for Loan</label>
              <textarea rows={3} placeholder="Briefly describe why you need this loan..." value={reason} onChange={(e) => setReason(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white text-[14px] placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors resize-none"
              />
            </div>
            <button onClick={handleSubmit}
              className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3.5 rounded-xl text-[14px] transition-colors flex items-center justify-center gap-2"
            >
              Submit Request <ArrowRight size={16} />
            </button>
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-brand-card rounded-xl border border-white/[0.06] p-8 text-center space-y-4"
          >
            <div className="w-14 h-14 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto">
              <CheckCircle2 size={26} className="text-brand-gold" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg mb-1.5">Request Submitted</h3>
              <p className="text-white/60 text-[13px] leading-relaxed">
                Your loan request of <strong className="text-white">${parseFloat(amount).toLocaleString()}</strong> has been received.
                Our team will review it and reach out to you shortly.
              </p>
            </div>
            <button onClick={() => { setDone(false); setAmount(""); setReason(""); }}
              className="w-full py-3 rounded-xl text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:text-white transition-all"
            >
              Submit Another Request
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
