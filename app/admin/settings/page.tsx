"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, RotateCcw } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export default function AdminSettingsPage() {
  const { addToast } = useToast();
  const [wallets, setWallets] = useState<Record<string, string>>({ bitcoin: "", ethereum: "", usdt: "" });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setWallets({ bitcoin: "", ethereum: "", usdt: "", ...(data?.wallets || {}) });
        setLoaded(true);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wallets }),
    });
    setSaving(false);
    if (!res.ok) {
      addToast("Failed to update wallet addresses", "error");
      return;
    }
    addToast("Wallet addresses updated", "success");
  };

  const handleReset = () => {
    setWallets({ bitcoin: "", ethereum: "", usdt: "" });
    addToast("Wallet addresses cleared", "info");
  };

  const inputClass =
    "w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white text-[13px] font-mono placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors";

  if (!loaded) return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-brand-gold/30 border-t-brand-gold rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Platform Settings</h2>
        <p className="text-white/60 text-[13px] mt-1">Configure wallet addresses and payment options</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-white/[0.06]">
          <h3 className="text-white font-semibold text-[14px]">Crypto Wallet Addresses</h3>
          <p className="text-white/55 text-[12px] mt-0.5">These addresses are shown to users on the deposit page</p>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-2 block">
              Bitcoin (BTC) Address
            </label>
            <input
              type="text"
              value={wallets.bitcoin}
              onChange={(e) => setWallets({ ...wallets, bitcoin: e.target.value })}
              placeholder="Enter Bitcoin wallet address"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-white/70 text-[12px] font-medium mb-2 block">
              Ethereum (ERC-20) Address
            </label>
            <input
              type="text"
              value={wallets.ethereum}
              onChange={(e) => setWallets({ ...wallets, ethereum: e.target.value })}
              placeholder="Enter Ethereum wallet address"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-white/70 text-[12px] font-medium mb-2 block">
              USDT (TRC-20) Address
            </label>
            <input
              type="text"
              value={wallets.usdt}
              onChange={(e) => setWallets({ ...wallets, usdt: e.target.value })}
              placeholder="Enter USDT wallet address"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-brand-dark/30 border-t-brand-dark rounded-full animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              onClick={handleReset}
              className="px-5 py-3 rounded-lg text-[13px] font-medium border border-white/[0.08] text-white/60 hover:text-white hover:border-white/[0.15] transition-all flex items-center gap-2"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
