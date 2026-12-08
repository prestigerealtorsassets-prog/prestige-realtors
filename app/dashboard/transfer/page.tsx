"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Clock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";

type Step = "form" | "submitted";

export default function TransferPage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [step, setStep] = useState<Step>("form");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [from, setFrom] = useState<"balance" | "crypto">("balance");
  const [note, setNote] = useState("");
  const [foundUser, setFoundUser] = useState<{ id: string; firstName: string; lastName: string; email: string } | null>(null);
  const [searching, setSearching] = useState(false);

  const fiatBal = user?.balance || 0;
  const cryptoBal = user?.cryptoBalance || 0;
  const availBal = from === "balance" ? fiatBal : cryptoBal;

  const handleSearch = async () => {
    if (!recipient.trim() || !user) return;
    setSearching(true);
    const res = await fetch(`/api/transfer?email=${encodeURIComponent(recipient.trim())}`, { cache: "no-store" });
    setSearching(false);
    if (!res.ok) {
      setFoundUser(null);
      addToast("No user found with that email", "error");
      return;
    }
    const data = await res.json();
    setFoundUser(data.user || null);
  };

  const handleTransfer = async () => {
    if (!user) return;
    const val = parseFloat(amount);
    if (!val || val <= 0) { addToast("Enter a valid amount", "error"); return; }
    if (val > availBal) { addToast("Insufficient balance", "error"); return; }
    if (!foundUser) { addToast("Search for a recipient first", "error"); return; }

    const res = await fetch("/api/transfer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId: foundUser.id, amount: val, from, note: note.trim() }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data.error || "Transfer failed", "error");
      return;
    }

    await refreshUser();
    setStep("submitted");
  };

  const inputClass = "w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors";

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Transfer Funds</h2>
        <p className="text-white/60 text-[13px] mt-0.5">Send funds to another user by email</p>
      </div>

      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.div key="form" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="bg-brand-card rounded-xl border border-white/[0.06] p-5 space-y-4"
          >
            {/* Recipient */}
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Recipient Email</label>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter recipient's email"
                  value={recipient}
                  onChange={(e) => { setRecipient(e.target.value); setFoundUser(null); }}
                  className={`${inputClass} flex-1 min-w-0`}
                />
                <button
                  onClick={handleSearch}
                  disabled={searching}
                  className="px-4 py-3 rounded-lg bg-brand-gold/10 text-brand-gold text-[12px] font-semibold hover:bg-brand-gold/20 transition-colors shrink-0"
                >
                  Find
                </button>
              </div>
              {foundUser && (
                <div className="mt-2 flex items-center gap-2 bg-emerald-400/[0.06] border border-emerald-400/10 rounded-lg px-3 py-2">
                  <Check size={13} className="text-emerald-400 shrink-0" />
                  <span className="text-emerald-400 text-[12px] font-medium">{foundUser.firstName} {foundUser.lastName}</span>
                </div>
              )}
            </div>

            {/* From */}
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Transfer From</label>
              <div className="grid grid-cols-2 gap-2">
                {(["balance", "crypto"] as const).map((m) => {
                  const bal = m === "balance" ? fiatBal : cryptoBal;
                  return (
                    <button key={m} onClick={() => setFrom(m)}
                      className={`p-3 rounded-lg border text-left transition-all ${from === m ? "border-brand-gold/30 bg-brand-gold/[0.06]" : "border-white/[0.06] hover:border-white/[0.1]"}`}
                    >
                      <p className={`text-[11px] font-medium ${from === m ? "text-brand-gold" : "text-white/55"}`}>
                        {m === "balance" ? "Fiat Balance" : "Crypto Balance"}
                      </p>
                      <p className="text-white font-semibold text-[13px] mt-0.5">${bal.toLocaleString()}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55">$</span>
                <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-9 pr-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
                />
              </div>
              <p className="text-white/55 text-[11px] mt-1">Available: ${availBal.toLocaleString()}</p>
            </div>

            {/* Note */}
            <div>
              <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Note (optional)</label>
              <input type="text" placeholder="Add a note..." value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
            </div>

            <button onClick={handleTransfer}
              className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2"
            >
              Transfer Now <ArrowRight size={15} />
            </button>
          </motion.div>
        )}

        {step === "submitted" && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-brand-card rounded-xl border border-white/[0.06] p-8 text-center space-y-4"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-400/10 flex items-center justify-center mx-auto">
              <Check size={24} className="text-emerald-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg mb-1.5">Transfer Successful</h3>
              <p className="text-white/60 text-[13px]">
                <strong className="text-white">${parseFloat(amount).toLocaleString()}</strong> sent to{" "}
                <strong className="text-white">{foundUser?.firstName} {foundUser?.lastName}</strong>
              </p>
            </div>
            <button onClick={() => { setStep("form"); setAmount(""); setRecipient(""); setFoundUser(null); setNote(""); }}
              className="w-full py-2.5 rounded-lg text-[13px] font-semibold bg-brand-gold hover:bg-brand-gold-light text-brand-dark transition-colors"
            >
              New Transfer
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
