"use client";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import Logo from "@/components/Logo";

export default function NotFound() {
  const { user } = useAuth();
  const href = user ? (user.role === "admin" ? "/admin" : "/dashboard") : "/";

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center px-6 text-center">
      <Logo size={48} />
      <p className="text-brand-gold text-[11px] tracking-[0.25em] uppercase font-medium mt-4 mb-8">
        Prestige Realtors Assets
      </p>
      <h1 className="font-display text-[clamp(5rem,15vw,10rem)] font-bold text-white/10 leading-none select-none">
        404
      </h1>
      <h2 className="text-white font-semibold text-xl mt-2 mb-3">Page Not Found</h2>
      <p className="text-white/50 text-[14px] max-w-sm mb-8">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href={href}
        className="bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold px-6 py-3 rounded-lg text-[13px] transition-colors"
      >
        {user ? "Back to Dashboard" : "Back to Home"}
      </Link>
    </div>
  );
}
