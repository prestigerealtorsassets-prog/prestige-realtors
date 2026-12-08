"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Copy, Check, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/contexts/AuthContext";

const methods = [
  { id: "bitcoin", label: "Bitcoin", icon: "₿", color: "text-orange-400", bg: "bg-orange-400/10", network: "Bitcoin (BTC)" },
  { id: "ethereum", label: "Ethereum", icon: "Ξ", color: "text-blue-400", bg: "bg-blue-400/10", network: "Ethereum (ERC-20)" },
  { id: "usdt", label: "USDT", icon: "₮", color: "text-emerald-400", bg: "bg-emerald-400/10", network: "Tron (TRC-20)" },
  { id: "transfer", label: "Bank Transfer", icon: "$", color: "text-brand-gold", bg: "bg-brand-gold/10", network: "Wire Transfer" },
];

type DepositStep = "form" | "payment" | "submitted";

export default function DepositPage() {
  const { user } = useAuth();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bitcoin");
  const [step, setStep] = useState<DepositStep>("form");
  const [copied, setCopied] = useState(false);
  const [wallets, setWallets] = useState<Record<string, string>>({});
  const { addToast } = useToast();

  useEffect(() => {
    fetch("/api/deposits", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.wallets) setWallets(data.wallets);
      });
  }, []);

  const selected = methods.find((m) => m.id === method)!;
  const walletAddress = wallets[method] || "";

  const handleProceed = () => {
    if (!amount || parseFloat(amount) < 50) { addToast("Minimum deposit is $50", "error"); return; }
    setStep("payment");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    addToast("Wallet address copied!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaymentDone = async () => {
    if (!user) return;
    const res = await fetch("/api/deposits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseFloat(amount), method }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      addToast(data.error || "Failed to submit deposit", "error");
      return;
    }
    setStep("submitted");
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Fund Your Account</h2>
        <p className="text-white/60 text-[13px] mt-1">Deposit funds to start investing</p>
      </div>

      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.div key="form" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
            className="grid lg:grid-cols-[1fr_260px] gap-4"
          >
            <div className="bg-brand-card rounded-xl border border-white/[0.06] p-5 space-y-5">
              <div>
                <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Enter Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60 text-lg font-medium">$</span>
                  <input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-9 pr-4 py-3.5 text-white text-lg font-medium placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
                  />
                </div>
                <p className="text-white/55 text-[11px] mt-1.5">Minimum deposit: $50</p>
              </div>

              <div>
                <label className="text-white/70 text-[12px] font-medium mb-2 block">Choose Payment Method</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {methods.map((m) => (
                    <button key={m.id} onClick={() => setMethod(m.id)}
                      className={`flex items-center gap-2.5 p-3.5 rounded-xl border transition-all ${method === m.id ? "border-brand-gold/30 bg-brand-gold/[0.06]" : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]"}`}
                    >
                      <div className={`w-9 h-9 rounded-lg ${m.bg} flex items-center justify-center ${m.color} font-bold text-lg`}>{m.icon}</div>
                      <span className={`text-[13px] font-medium ${method === m.id ? "text-white" : "text-white/60"}`}>{m.label}</span>
                      <div className={`ml-auto w-4 h-4 rounded-full border-2 transition-colors ${method === m.id ? "border-brand-gold bg-brand-gold" : "border-white/30"}`}>
                        {method === m.id && <div className="w-full h-full rounded-full flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-brand-dark" /></div>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={handleProceed}
                className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3.5 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2"
              >
                Proceed to Payment <ArrowRight size={15} />
              </button>
            </div>

            <div className="bg-brand-card rounded-xl border border-white/[0.06] p-5 h-fit space-y-4">
              <h3 className="text-white/70 text-[13px] font-medium">Deposit Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Amount</span>
                  <span className="text-white font-semibold">{amount ? `$${parseFloat(amount).toLocaleString()}` : "—"}</span>
                </div>
                <div className="border-t border-white/[0.06] pt-3">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white/55">Method</span>
                    <span className="text-brand-gold font-medium">{selected.label}</span>
                  </div>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Fee</span>
                  <span className="text-emerald-400 font-medium">$0.00</span>
                </div>
              </div>
              <a href="/dashboard/transactions" className="text-brand-gold text-[12px] hover:text-brand-gold-light transition-colors block">View deposit history →</a>
            </div>
          </motion.div>
        )}

        {step === "payment" && (
          <motion.div key="payment" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="max-w-lg space-y-4">
            <div className="bg-brand-card rounded-xl border border-white/[0.06] p-5 space-y-5">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl ${selected.bg} flex items-center justify-center ${selected.color} font-bold text-xl`}>{selected.icon}</div>
                <div>
                  <h3 className="text-white font-semibold text-[14px]">Send {selected.label}</h3>
                  <p className="text-white/55 text-[12px]">{selected.network}</p>
                </div>
              </div>

              <div className="bg-white/[0.03] rounded-lg p-4">
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Amount to deposit</span>
                  <span className="text-white font-bold text-lg">${parseFloat(amount).toLocaleString()}</span>
                </div>
              </div>

              {walletAddress ? (
                <div>
                  <label className="text-white/60 text-[12px] mb-2 block">Send exactly ${parseFloat(amount).toLocaleString()} worth of {selected.label} to:</label>
                  <div className="bg-white/[0.03] border border-white/[0.08] rounded-lg p-3.5 flex items-center gap-3">
                    <p className="text-white text-[12px] font-mono break-all flex-1">{walletAddress}</p>
                    <button onClick={handleCopy} className="shrink-0 w-8 h-8 rounded-lg bg-brand-gold/10 flex items-center justify-center text-brand-gold hover:bg-brand-gold/20 transition-colors">
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-yellow-500/[0.06] border border-yellow-500/10 rounded-lg p-3.5 text-[12px] text-yellow-400 text-center">
                  Wallet address not configured yet. Please contact support.
                </div>
              )}

              <div className="bg-yellow-500/[0.06] border border-yellow-500/10 rounded-lg p-3.5 flex gap-2.5">
                <AlertCircle size={16} className="text-yellow-500 shrink-0 mt-0.5" />
                <div className="text-[11px] text-white/60 space-y-0.5">
                  <p>Send only <strong className="text-white/80">{selected.label}</strong> to this address.</p>
                  <p>Sending any other coin may result in permanent loss.</p>
                  <p>Your deposit will be credited after admin confirmation.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={() => setStep("form")} className="flex-1 py-3 rounded-lg text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:border-white/[0.15] hover:text-white transition-all">Go Back</button>
                <button onClick={handlePaymentDone} className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2">
                  I&apos;ve Made Payment <Check size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === "submitted" && (
          <motion.div key="submitted" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-lg">
            <div className="bg-brand-card rounded-xl border border-white/[0.06] p-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto">
                <Clock size={24} className="text-brand-gold" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg mb-1.5">Deposit Submitted</h3>
                <p className="text-white/60 text-[13px] leading-relaxed">
                  Your deposit of <strong className="text-white">${parseFloat(amount).toLocaleString()}</strong> via <strong className="text-white">{selected.label}</strong> has been submitted. An admin will confirm your payment shortly.
                </p>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-4 space-y-2 text-left">
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Status</span>
                  <span className="text-yellow-400 font-medium flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />Pending Confirmation</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Amount</span>
                  <span className="text-white font-semibold">${parseFloat(amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-white/55">Method</span>
                  <span className="text-brand-gold font-medium">{selected.label}</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={() => { setAmount(""); setStep("form"); }} className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:border-white/[0.15] hover:text-white transition-all">New Deposit</button>
                <a href="/dashboard/transactions" className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold bg-brand-gold hover:bg-brand-gold-light text-brand-dark transition-colors text-center">View Transactions</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
