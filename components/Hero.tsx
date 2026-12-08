"use client";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";

const marqueeItems = [
  "Energy Marketing",
  "Real Estate",
  "Global Stocks",
  "Portfolio Management",
  "Wealth Building",
  "Risk Management",
  "Secure Trading",
  "Expert Advisors",
];

export default function Hero() {
  const { t } = useLocale();

  return (
    <section id="hero" className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-brand-dark">
      {/* Background SVG pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.07]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hero-pattern" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
              <circle cx="60" cy="60" r="40" stroke="#c9a84c" strokeWidth="0.5" fill="none" />
              <circle cx="60" cy="60" r="20" stroke="#c9a84c" strokeWidth="0.3" fill="none" />
              <line x1="0" y1="60" x2="120" y2="60" stroke="#c9a84c" strokeWidth="0.15" />
              <line x1="60" y1="0" x2="60" y2="120" stroke="#c9a84c" strokeWidth="0.15" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-pattern)" />
        </svg>
      </div>
      {/* Radial fade to hide pattern edges */}
      <div className="absolute inset-0 pointer-events-none bg-brand-dark/60" />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-32 pb-16 w-full flex-1 flex flex-col justify-center items-center text-center relative">
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-brand-gold text-[13px] font-semibold tracking-[0.2em] uppercase mb-8"
        >
          {t("Trusted Globally Since 2014")}
        </motion.p>

        <h1 className="font-display text-[clamp(2.25rem,7vw,6.5rem)] font-bold leading-[0.95] tracking-[-0.02em] mb-8 max-w-5xl">
          {["Explore The World", "Safely. Invest With", "Confidence."].map((line, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.15, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className={`block ${i === 0 ? "text-white" : i === 1 ? "gradient-text" : "text-white/80"}`}
            >
              {t(line)}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="text-white/60 text-lg leading-relaxed mb-10 max-w-xl"
        >
          {t("A platform designed for digital marketing, trading, and investment — backed by world-class experts across 160+ countries.")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="/register"
            className="inline-flex items-center gap-2.5 bg-brand-gold hover:bg-brand-gold-light transition-all text-brand-dark font-semibold px-8 py-4 rounded-full text-[15px] group"
          >
            {t("Start Investing Free")}
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </a>
          <a
            href="#about"
            className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors font-medium text-[15px] px-6 py-4"
          >
            <span className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center mr-1">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><polygon points="4,2 10,6 4,10" fill="currentColor" /></svg>
            </span>
            {t("How It Works")}
          </a>
        </motion.div>

      </div>

      {/* Marquee ticker strip */}
      <div className="relative z-10 py-5 overflow-hidden bg-brand-navy border-y border-white/[0.06]">
        <div className="marquee-track flex gap-12 whitespace-nowrap w-max">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} className="flex items-center gap-3 text-white/90 text-sm font-semibold tracking-wide uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" />
              {t(item)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
