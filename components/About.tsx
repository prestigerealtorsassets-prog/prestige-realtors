"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import { useLocale } from "@/contexts/LocaleContext";

export default function About() {
  const { t } = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section id="about" ref={sectionRef} className="py-28 bg-brand-navy relative overflow-hidden">
      {/* Large background number */}
      <div className="absolute top-16 -right-10 pointer-events-none select-none">
        <span className="font-display text-[20rem] font-bold text-white/[0.015] leading-none">10</span>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Split layout: big stat left + text right */}
        <div className="grid lg:grid-cols-[auto_1fr] gap-16 lg:gap-24 items-start mb-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center lg:text-left"
          >
            <p className="font-display text-[clamp(5rem,12vw,9rem)] font-bold gradient-text leading-none">10+</p>
            <p className="text-white/60 text-sm tracking-wide mt-2">{t("Years of Excellence")}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="lg:pt-6"
          >
            <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.08] tracking-tight mb-6">
              {t("Built To Make Payments Easy")}
              <br />
              {t("& Investments Smarter")}
            </h2>
            <p className="text-white/60 leading-[1.85] text-[15px] mb-5 max-w-xl">
              {t("Prestige Realtors Assets is backed by a team of world-class experts and the best technology talent. Our user-friendly, trade-everything platform empowers you to invest in real estate, stocks, and energy markets.")}
            </p>
            <p className="text-white/60 leading-[1.85] text-[15px] max-w-xl">
              {t("Our mission is to help our customers maximize their money — whether you're new to investing or a seasoned pro. With over 4 million global clients across 160+ countries, we've built trust through consistent results.")}
            </p>
          </motion.div>
        </div>

        {/* Parallax image with cinematic crop */}
        <div className="relative rounded-3xl overflow-hidden aspect-[16/9] sm:aspect-[21/9] mb-20">
          <motion.div style={{ y: imgY }} className="absolute inset-0 scale-110">
            <Image
              src="https://realassetrealtors.org/wp-content/uploads/2022/10/business-consultation-during-coffee-break-2021-08-27-22-41-34-utc.jpg"
              alt={t("Business consultation")}
              fill
              className="object-cover"
              unoptimized
            />
          </motion.div>
          <div className="absolute inset-0 bg-brand-dark/50" />

          {/* Overlay text on image */}
          <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 lg:bottom-12 lg:left-14">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-brand-gold text-[13px] font-semibold tracking-wide"
            >
              {t("Trusted by investors worldwide")}
            </motion.p>
          </div>
        </div>

        {/* Bento value props — different sizes */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { num: "01", title: t("Professional Traders"), desc: t("Team of world-class experts with decades of combined experience across global markets."), size: "md:col-span-1" },
            { num: "02", title: t("Full Asset Control"), desc: t("User-friendly platform that puts you in charge. Manage, track, and withdraw at any time."), size: "md:col-span-1" },
            { num: "03", title: t("Diversified Portfolio"), desc: t("Energy marketing, real estate, and global stocks — all from one intelligent platform."), size: "md:col-span-1" },
          ].map((item, i) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.6 }}
              className={`${item.size} group relative bg-brand-card rounded-2xl p-8 hover:bg-[#181e28] transition-colors duration-300 overflow-hidden`}
            >
              <span className="absolute top-6 right-6 font-display text-5xl font-bold text-white/[0.03] group-hover:text-brand-gold/[0.06] transition-colors duration-500">{item.num}</span>
              <h3 className="font-display text-xl font-bold text-white mt-8 mb-3 relative">{item.title}</h3>
              <p className="text-white/60 text-[14px] leading-relaxed relative">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
