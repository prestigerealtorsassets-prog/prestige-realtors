"use client";
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

const stats = [
  { value: 4, suffix: "M+", label: "Active Investors Globally" },
  { value: 2.4, suffix: "B+", label: "Assets Under Management" },
  { value: 160, suffix: "+", label: "Countries Reached" },
  { value: 10, suffix: "+", label: "Years of Consistent Growth" },
];

const marqueeWords = [
  "Trust", "Growth", "Security", "Innovation", "Excellence", "Reliability", "Transparency", "Performance",
];

export default function Stats() {
  const { t } = useLocale();

  return (
    <section className="relative bg-brand-navy overflow-hidden">
      {/* Reverse marquee */}
      <div className="py-4 overflow-hidden border-b border-white/[0.03]">
        <div className="marquee-track-reverse flex gap-16 whitespace-nowrap w-max">
          {[...marqueeWords, ...marqueeWords].map((word, i) => (
            <span key={i} className="text-white/[0.06] text-sm font-semibold uppercase tracking-[0.3em]">
              {t(word)}
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-y-12">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.6 }}
              className={`text-center px-6 ${i < 3 ? "lg:border-r lg:border-white/[0.05]" : ""}`}
            >
              <p className="font-display text-[clamp(2.5rem,5vw,3.5rem)] font-bold text-white leading-none mb-3">
                {s.suffix.includes("B") ? (
                  <><span>$</span><CountUp target={s.value} suffix={s.suffix} /></>
                ) : (
                  <CountUp target={s.value} suffix={s.suffix} />
                )}
              </p>
              <p className="text-white/55 text-[13px] tracking-wide">{t(s.label)}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Forward marquee */}
      <div className="py-4 overflow-hidden border-t border-white/[0.03]">
        <div className="marquee-track flex gap-16 whitespace-nowrap w-max">
          {[...marqueeWords, ...marqueeWords].map((word, i) => (
            <span key={i} className="text-white/[0.06] text-sm font-semibold uppercase tracking-[0.3em]">
              {t(word)}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
