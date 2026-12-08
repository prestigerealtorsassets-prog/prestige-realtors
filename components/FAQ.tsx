"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";

const faqs = [
  {
    q: "How Do I Make a Deposit?",
    a: "To deposit funds in your trading account is quick and simple. For your convenience you may choose one of the several available deposit methods. Log in, navigate to Deposit, choose your preferred payment method, enter the amount, and follow the on-screen instructions. Funds are credited instantly.",
  },
  {
    q: "How Do I Make a Withdrawal?",
    a: "To make a withdrawal request, click the WITHDRAW button at the top center of your Prestige Realtors Assets account dashboard and input the required details. Withdrawals are processed within 24 hours.",
  },
  {
    q: "Who Can Open an Account?",
    a: "The rules around who may open an account can vary depending on jurisdiction. In general, to open an account you must be at least 18 years of age and comply with our KYC verification process.",
  },
  {
    q: "Is My Investment Secure?",
    a: "Yes. We use an SSL certificate and all data is protected by double encryption. Additionally, all personal information is stored on separate servers, which prevents DDoS attacks. We operate with strict authorization procedures which solely protect the funds and assets of our customers.",
  },
  {
    q: "How Is Risk Managed?",
    a: "Prestige Realtors Assets may use stop-loss orders to limit potential losses on investments by automatically selling assets if they fall below a certain price. Our team of professional traders uses diversified strategies across energy markets, real estate, and global stocks.",
  },
  {
    q: "How Does the Platform Work?",
    a: "Once you register and fund your account, our automated system allocates your investment across our managed portfolios. You earn returns based on your chosen plan and can withdraw at any time. Our success records over the years have spoken for us and made this platform recognized globally.",
  },
];

export default function FAQ() {
  const { t } = useLocale();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-28 bg-brand-dark">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-16 lg:gap-24">
          {/* Left — header */}
          <div className="lg:sticky lg:top-32 lg:self-start">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight mb-6"
            >
              {t("Frequently Asked")} <span className="gradient-text">{t("Questions")}</span>
            </motion.h2>
            <p className="text-white/55 text-[15px] leading-relaxed">
              {t("Everything you need to know about investing with Prestige Realtors. Can't find the answer? Contact our support team.")}
            </p>
          </div>

          {/* Right — accordion */}
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`rounded-2xl overflow-hidden transition-colors duration-300 ${
                  open === i ? "bg-brand-card border border-brand-gold/15" : "bg-white/[0.02] border border-transparent hover:border-white/[0.05]"
                }`}
              >
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left gap-4"
                >
                  <span className="flex items-center gap-4">
                    <span className={`font-display text-sm font-bold transition-colors ${open === i ? "text-brand-gold" : "text-white/55"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`font-medium text-[15px] transition-colors ${open === i ? "text-white" : "text-white/60"}`}>
                      {t(f.q)}
                    </span>
                  </span>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${open === i ? "bg-brand-gold rotate-0" : "bg-white/[0.05] rotate-0"}`}>
                    {open === i
                      ? <Minus size={13} className="text-brand-dark" />
                      : <Plus size={13} className="text-white/55" />
                    }
                  </div>
                </button>
                <AnimatePresence>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 sm:px-6 pb-5 sm:pb-6 sm:pl-16 text-white/55 text-[14px] leading-[1.8]">{t(f.a)}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
