"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";

export default function JointAccountPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [partner, setPartner] = useState("");
  const [accountName, setAccountName] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!user) return;
    if (!partner.trim()) { addToast("Enter partner email or username", "error"); return; }
    if (!accountName.trim()) { addToast("Enter an account name", "error"); return; }

    const res = await fetch("/api/joint-accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partner: partner.trim(), accountName: accountName.trim() }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data.error || "Failed to submit joint account request", "error");
      return;
    }
    setDone(true);
  };

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h2 className="text-white text-xl font-semibold">Joint Account Manager</h2>
        <p className="text-white/55 text-[13px] mt-1">Manage shared investment accounts</p>
      </div>

      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="bg-brand-card rounded-xl border border-white/[0.06] p-6 space-y-5"
          >
            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">Partner Username or Email</label>
              <input type="text" placeholder="Enter partner's username or email" value={partner} onChange={(e) => setPartner(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white text-[14px] placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors"
              />
            </div>
            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">Account Name</label>
              <input type="text" placeholder="Name for joint account" value={accountName} onChange={(e) => setAccountName(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3.5 text-white text-[14px] placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors"
              />
            </div>
            <button onClick={handleSubmit}
              className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3.5 rounded-xl text-[14px] transition-colors flex items-center justify-center gap-2"
            >
              <UserPlus size={16} /> Create Joint Account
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
                Your joint account request for <strong className="text-white">{accountName}</strong> has been received.
                Our team will review it and reach out to you shortly.
              </p>
            </div>
            <button onClick={() => { setDone(false); setPartner(""); setAccountName(""); }}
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
