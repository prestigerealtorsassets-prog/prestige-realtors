"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Users, Gift } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function ReferralsPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [referralCount, setReferralCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    fetch("/api/referrals", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setReferralCount(data.referralCount || 0);
      });
  }, [user]);

  const referralLink = typeof window !== "undefined"
    ? `${window.location.origin}/register?ref=${user?.id}`
    : `https://prestigerealtors.com/register?ref=${user?.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Referral Program</h2>
        <p className="text-white/60 text-[13px] mt-0.5">Invite friends and earn bonus rewards</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] p-4"
        >
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-brand-gold/10 flex items-center justify-center">
              <Users size={14} className="text-brand-gold" />
            </div>
            <span className="text-white/60 text-[12px]">Total Referrals</span>
          </div>
          <p className="text-white text-2xl font-bold">{referralCount}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-brand-card rounded-xl border border-white/[0.06] p-4"
        >
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-400/10 flex items-center justify-center">
              <Gift size={14} className="text-emerald-400" />
            </div>
            <span className="text-white/60 text-[12px]">Referral Bonus</span>
          </div>
          <p className="text-white text-2xl font-bold">
            ${(user?.referralBonus || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] p-5 space-y-4"
      >
        <h3 className="text-white font-semibold text-[14px]">Your Referral Link</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 min-w-0 bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white/60 text-[12px] truncate font-mono">
            {referralLink}
          </div>
          <button onClick={handleCopy}
            className="bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold px-4 py-3 rounded-lg text-[12px] transition-colors flex items-center justify-center gap-2 shrink-0"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <p className="text-white/55 text-[12px]">
          Share your link. When a friend registers and makes their first deposit, you earn a referral bonus credited by admin.
        </p>
      </motion.div>
    </div>
  );
}
