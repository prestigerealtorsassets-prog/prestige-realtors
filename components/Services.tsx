"use client";
import { motion } from "framer-motion";
import { Zap, Building2, BarChart3, Users } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";

const services = [
  {
    icon: Zap,
    num: "01",
    title: "Energy Marketing",
    desc: "Real Assets Energy Marketing (PEM) helps energy producers and consumers across North America manage their commodity and fuel requirements.",
  },
  {
    icon: Building2,
    num: "02",
    title: "Real Estate",
    desc: "Unlock the power of real estate investment. Maximize your portfolio with expert insights and unparalleled opportunities.",
  },
  {
    icon: BarChart3,
    num: "03",
    title: "Trading & Stocks",
    desc: "Access global stock markets with professional guidance. Data-driven strategies delivering consistent returns.",
  },
  {
    icon: Users,
    num: "04",
    title: "Portfolio Management",
    desc: "Strategies tailored to your risk tolerance and financial goals, ensuring your money works harder for you.",
  },
];

export default function Services() {
  const { t } = useLocale();

  return (
    <section id="services" className="py-28 bg-brand-dark">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="mb-16">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight"
          >
            {t("What We")} <span className="gradient-text">{t("Offer")}</span>
          </motion.h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="group relative rounded-2xl p-8 lg:p-10 bg-brand-card hover:bg-[#181e28] transition-colors duration-300 overflow-hidden"
            >
              {/* Large background icon */}
              <s.icon
                size={140}
                strokeWidth={0.5}
                className="absolute -right-4 -top-4 text-brand-gold/[0.04] group-hover:text-brand-gold/[0.08] transition-colors duration-500"
              />

              <div className="relative">
                <span className="text-brand-gold font-display text-4xl font-bold">{s.num}</span>
                <h3 className="font-display text-2xl font-bold text-white mt-4 mb-4">{t(s.title)}</h3>
                <p className="text-white/55 text-[15px] leading-relaxed">{t(s.desc)}</p>

                <div className="mt-6 flex items-center gap-2 text-brand-gold/50 group-hover:text-brand-gold text-sm font-medium transition-colors duration-300">
                  <span>{t("Learn more")}</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="group-hover:translate-x-1 transition-transform duration-300">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
