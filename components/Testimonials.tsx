"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useLocale } from "@/contexts/LocaleContext";

const BASE = "https://realassetrealtors.org/wp-content/uploads";

const testimonials = [
  {
    name: "Marlies Meyer",
    role: "Retail Investor",
    img: `${BASE}/2023/03/katty.17ca7236-150x150.jpg`,
    quote: "Prestige Realtors Assets have gained my trust and I am always ready to work with them. They are the best you can ever imagine.",
  },
  {
    name: "Michael Doe",
    role: "Business Owner",
    img: `${BASE}/2022/10/portrait-of-handsome-young-arab-man-smiling-and-looking-at-camera-sitting-on-sofa-at-home-e1661002538216-150x150.jpg`,
    quote: "This platform offers you with the best of which you can imagine. They are hardworking and dedicated to achieving success in trading.",
  },
  {
    name: "Anna Voigt",
    role: "Portfolio Manager",
    img: `${BASE}/2023/03/istockphoto-1029340496-612x612-1-150x150.jpeg`,
    quote: "Top Notch is the description for their service. Customer support is first class and the team is well informed.",
  },
];

export default function Testimonials() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);
  const prev = () => setActive((a) => (a === 0 ? testimonials.length - 1 : a - 1));
  const next = () => setActive((a) => (a === testimonials.length - 1 ? 0 : a + 1));

  return (
    <section className="py-28 bg-brand-navy relative overflow-hidden">
      {/* Large decorative quote mark */}
      <div className="absolute top-20 left-10 pointer-events-none select-none">
        <span className="font-display text-[18rem] leading-none text-white/[0.02]">&ldquo;</span>
      </div>

      <div className="max-w-5xl mx-auto px-6 lg:px-10 relative">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight mb-16 text-center"
        >
          {t("What Our Clients")} <span className="gradient-text">{t("Say")}</span>
        </motion.h2>

        {/* Single spotlight testimonial */}
        <div className="relative min-h-[300px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -60 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-center max-w-2xl mx-auto"
            >
              <div className="flex justify-center gap-1 mb-8">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} size={16} className="text-brand-gold fill-brand-gold" />
                ))}
              </div>

              <p className="text-white/80 text-xl lg:text-2xl leading-relaxed font-light mb-10">
                &ldquo;{t(testimonials[active].quote)}&rdquo;
              </p>

              <div className="flex items-center justify-center gap-4">
                <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-brand-gold/30 shrink-0">
                  <Image src={testimonials[active].img} alt={testimonials[active].name} fill className="object-cover" unoptimized />
                </div>
                <div className="text-left">
                  <p className="text-white font-semibold text-[15px]">{testimonials[active].name}</p>
                  <p className="text-white/55 text-[13px]">{t(testimonials[active].role)}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-center gap-6 mt-12">
          <button onClick={prev} className="w-12 h-12 rounded-full border border-white/10 hover:border-brand-gold/30 flex items-center justify-center text-white/55 hover:text-white transition-all">
            <ChevronLeft size={18} />
          </button>
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === active ? "w-8 bg-brand-gold" : "w-2 bg-white/55 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
          <button onClick={next} className="w-12 h-12 rounded-full border border-white/10 hover:border-brand-gold/30 flex items-center justify-center text-white/40 hover:text-white transition-all">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
