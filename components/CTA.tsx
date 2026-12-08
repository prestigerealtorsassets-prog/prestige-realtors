"use client";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";

export default function CTA() {
  const { t } = useLocale();

  return (
    <section id="contact" className="py-28 bg-brand-navy relative overflow-hidden">
      {/* SVG hexagon mesh pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.10]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cta-hex" x="0" y="0" width="80" height="92" patternUnits="userSpaceOnUse">
              <path d="M40 0 L80 23 L80 69 L40 92 L0 69 L0 23Z" stroke="#c9a84c" strokeWidth="0.5" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cta-hex)" />
        </svg>
      </div>
      <div className="absolute inset-0 pointer-events-none bg-brand-navy/60" />

      <div className="max-w-4xl mx-auto px-6 lg:px-10 relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-brand-card rounded-3xl p-6 sm:p-10 lg:p-16 text-center"
        >
          <h2 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.08] tracking-tight mb-5">
            {t("Ready to Start Your")} <span className="gradient-text">{t("Investment Journey")}</span>?
          </h2>

          <p className="text-white/55 text-[16px] mb-10 max-w-lg mx-auto leading-relaxed">
            {t("Create a free account and let our team of experts work for you. Join thousands of investors who trust Prestige Realtors.")}
          </p>

          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-10 sm:mb-14">
            <a
              href="/register"
              className="inline-flex items-center justify-center gap-2.5 bg-brand-gold hover:bg-brand-gold-light transition-all text-brand-dark font-semibold px-7 sm:px-10 py-3.5 sm:py-4 rounded-full text-[14px] sm:text-[15px] group"
            >
              {t("Create Free Account")}
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </a>
            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2 bg-white/[0.05] hover:bg-white/[0.08] transition-all text-white/60 hover:text-white font-medium px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-[14px] sm:text-[15px]"
            >
              {t("Explore Services")}
            </a>
          </div>

          {/* Newsletter */}
          <div className="max-w-md mx-auto">
            <p className="text-white/55 text-[12px] uppercase tracking-widest mb-4">{t("Subscribe to our newsletter")}</p>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-2">
              <input
                type="email"
                placeholder={t("Enter your email")}
                className="w-full sm:flex-1 min-w-0 bg-white/[0.04] border border-white/[0.08] rounded-full px-5 py-3.5 text-sm text-white placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors"
              />
              <button className="w-full sm:w-auto bg-brand-gold hover:bg-brand-gold-light transition-colors text-brand-dark font-semibold px-6 py-3.5 rounded-full text-sm shrink-0">
                {t("Subscribe")}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
