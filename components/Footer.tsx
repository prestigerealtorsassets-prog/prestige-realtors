"use client";
import Logo from "./Logo";
import { useLocale } from "@/contexts/LocaleContext";

const cols = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "#about" },
      { label: "Services", href: "#services" },
      { label: "Plans", href: "#plans" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Login", href: "/login" },
      { label: "Register", href: "/register" },
      { label: "How It Works", href: "#about" },
      { label: "Risk Management", href: "#faq" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms & Conditions", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Download Document", href: "https://realassetrealtors.org/companies_house_document.pdf" },
      { label: "FAQ", href: "#faq" },
    ],
  },
];

export default function Footer() {
  const { t } = useLocale();

  return (
    <footer className="bg-brand-dark relative overflow-hidden">
      {/* SVG diamond grid pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.12]">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="footer-diamonds" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M30 0 L60 30 L30 60 L0 30Z" stroke="#c9a84c" strokeWidth="0.5" fill="none" />
              <circle cx="30" cy="30" r="2" fill="#c9a84c" opacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#footer-diamonds)" />
        </svg>
      </div>
      <div className="absolute inset-0 pointer-events-none bg-brand-dark/70" />

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16 relative">
        <div className="grid md:grid-cols-[2fr_1fr_1fr_1fr] gap-12 mb-14">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <Logo size={40} />
              <div>
                <p className="text-white font-semibold text-[15px]">Prestige Realtors</p>
                <p className="text-brand-gold/60 text-[10px] tracking-widest uppercase">Assets</p>
              </div>
            </div>
            <p className="text-white/55 text-[13px] leading-relaxed max-w-[280px]">
              {t("A platform well renowned in excellence for trust, reliability and transparency. Serving investors across 160+ countries.")}
            </p>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <p className="text-white/80 text-[12px] font-semibold uppercase tracking-widest mb-5">{t(col.title)}</p>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="text-white/55 hover:text-brand-gold text-[13px] transition-colors">
                      {t(l.label)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.06] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/55 text-[12px]">
            © 2025 Prestige Realtors Assets. {t("All rights reserved.")}
          </p>
          <p className="text-white/55 text-[11px]">
            {t("Prestige Realtors Assets — Trust, Reliability, Transparency.")}
          </p>
        </div>
      </div>
    </footer>
  );
}
