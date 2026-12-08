"use client";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownToLine, Wallet, X } from "lucide-react";

interface InsufficientBalanceModalProps {
  open: boolean;
  onClose: () => void;
  needed: number;
  available: number;
  balanceLabel?: string;
}

/** Prompts the user to deposit funds when an action exceeds their available balance. */
export default function InsufficientBalanceModal({
  open,
  onClose,
  needed,
  available,
  balanceLabel = "Balance",
}: InsufficientBalanceModalProps) {
  const router = useRouter();
  const shortfall = Math.max(50, Math.ceil(needed - available));

  const goToDeposit = () => {
    onClose();
    router.push(`/dashboard/deposit?amount=${shortfall}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-brand-navy rounded-xl border border-white/[0.08] w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-brand-gold/10 flex items-center justify-center">
                  <Wallet size={15} className="text-brand-gold" />
                </div>
                <h3 className="text-white font-semibold text-[14px]">Insufficient Balance</h3>
              </div>
              <button onClick={onClose} className="text-white/55 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-white/65 text-[13px] leading-relaxed">
                You don&apos;t have enough in your <strong className="text-white">{balanceLabel}</strong> to complete this transaction. Would you like to make a deposit now?
              </p>

              <div className="bg-white/[0.03] rounded-lg p-3.5 space-y-2 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-white/55">Required</span>
                  <span className="text-white font-semibold">${needed.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Available</span>
                  <span className="text-red-400 font-medium">${available.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </div>
                <div className="border-t border-white/[0.06] pt-2 flex justify-between">
                  <span className="text-white/55">Suggested deposit</span>
                  <span className="text-brand-gold font-semibold">${shortfall.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={goToDeposit}
                  className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-2.5 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowDownToLine size={14} />
                  Deposit Now
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
