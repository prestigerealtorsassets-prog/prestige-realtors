import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import ClientProviders from "@/components/ClientProviders";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "Prestige Realtors Assets", template: "%s | Prestige Realtors Assets" },
  description: "A platform designed for real estate investment, digital marketing, and secure trading. Backed by world-class experts.",
  keywords: ["investment", "real estate", "trading", "crypto", "ROI", "wealth management"],
  authors: [{ name: "Prestige Realtors Assets" }],
  openGraph: {
    title: "Prestige Realtors Assets",
    description: "Invest smarter with Prestige Realtors Assets — real estate, stocks, and crypto investment platform.",
    type: "website",
    siteName: "Prestige Realtors Assets",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prestige Realtors Assets",
    description: "Invest smarter with Prestige Realtors Assets.",
  },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${playfair.variable} font-sans bg-brand-dark text-white antialiased`}>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
