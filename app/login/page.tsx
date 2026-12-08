"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2, X } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useLocale();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const errs: { email?: string; password?: string } = {};
    if (!email.trim()) errs.email = t("Email address is required");
    if (!password) errs.password = t("Password is required");
    if (errs.email || errs.password) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    setLoading(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? t(err.message) : t("Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <div className="fixed top-4 right-4 z-40"><LanguageSwitcher compact /></div>
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[45%] relative bg-brand-navy flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="login-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                <circle cx="40" cy="40" r="30" stroke="#c9a84c" strokeWidth="0.4" fill="none" />
                <circle cx="40" cy="40" r="15" stroke="#c9a84c" strokeWidth="0.2" fill="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#login-pattern)" />
          </svg>
        </div>

        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <Logo size={48} />
            <div>
              <p className="text-white font-semibold text-lg">Prestige Realtors</p>
              <p className="text-brand-gold/60 text-[10px] tracking-widest uppercase">Assets</p>
            </div>
          </Link>
        </div>

        <div className="relative">
          <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.08] mb-6">
            {t("Welcome")} <span className="gradient-text">{t("Back")}</span>
          </h1>
          <p className="text-white/55 text-[16px] leading-relaxed max-w-md">
            {t("Sign in to your account and continue managing your investments with Prestige Realtors Assets.")}
          </p>

          <div className="flex gap-8 mt-10">
            {[
              { value: "160+", label: t("Countries") },
              { value: "4M+", label: t("Investors") },
              { value: "24/7", label: t("Support") },
            ].map((s) => (
              <div key={s.label}>
                <p className="font-display text-2xl font-bold text-white">{s.value}</p>
                <p className="text-white/55 text-[12px] mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-white/55 text-[12px]">
          &copy; 2025 Prestige Realtors Assets. {t("All rights reserved.")}
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <Logo size={40} />
            <div>
              <p className="text-white font-semibold text-[15px]">Prestige Realtors</p>
              <p className="text-brand-gold/60 text-[10px] tracking-widest uppercase">Assets</p>
            </div>
          </div>

          <h2 className="font-display text-3xl font-bold text-white mb-2">{t("Sign In")}</h2>
          <p className="text-white/55 text-[15px] mb-10">
            {t("Don't have an account?")}{" "}
            <Link href="/register" className="text-brand-gold hover:text-brand-gold-light transition-colors font-medium">{t("Create one")}</Link>
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Email Address")} *</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                <input
                  type="email"
                  placeholder={t("Enter your email")}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                    if (error) setError("");
                  }}
                  className={`w-full bg-white/[0.04] border rounded-xl pl-11 pr-4 py-4 text-sm text-white placeholder-white/55 outline-none transition-colors ${
                    fieldErrors.email || error ? "border-red-500/70 focus:border-red-500" : "border-white/[0.08] focus:border-brand-gold/30"
                  }`}
                />
              </div>
              {fieldErrors.email && <p className="text-red-400 text-[12px] mt-1.5">{fieldErrors.email}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-white/60 text-[13px] font-medium">{t("Password")} *</label>
                <button type="button" onClick={() => setForgotOpen(true)} className="text-brand-gold/70 hover:text-brand-gold text-[12px] transition-colors">{t("Forgot password?")}</button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder={t("Enter your password")}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                    if (error) setError("");
                  }}
                  className={`w-full bg-white/[0.04] border rounded-xl pl-11 pr-11 py-4 text-sm text-white placeholder-white/55 outline-none transition-colors ${
                    fieldErrors.password || error ? "border-red-500/70 focus:border-red-500" : "border-white/[0.08] focus:border-brand-gold/30"
                  }`}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/55 hover:text-white/70 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-red-400 text-[12px] mt-1.5">{fieldErrors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-gold hover:bg-brand-gold-light transition-colors text-brand-dark font-semibold py-4 rounded-xl text-[15px] flex items-center justify-center gap-2 group disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {t("Signing In...")}
                </>
              ) : (
                <>
                  {t("Sign In")}
                  <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                <p className="text-red-400 text-[13px] text-center">{error}</p>
              </div>
            )}
          </form>

          <p className="text-white/55 text-[12px] mt-8 text-center">
            {t("Protected by industry-standard encryption and security protocols.")}
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => { setForgotOpen(false); setForgotSent(false); setForgotEmail(""); }}>
          <div className="bg-brand-navy rounded-xl border border-white/[0.08] w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <h3 className="text-white font-semibold text-[14px]">{t("Reset Password")}</h3>
              <button onClick={() => { setForgotOpen(false); setForgotSent(false); setForgotEmail(""); }} className="text-white/55 hover:text-white transition-colors"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              {!forgotSent ? (
                <>
                  <p className="text-white/60 text-[13px]">{t("Enter your registered email and we'll send you a password reset link.")}</p>
                  <div className="relative">
                    <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                    <input type="email" placeholder={t("Your email address")} value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-10 pr-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
                    />
                  </div>
                  <button
                    onClick={() => {
                      if (!forgotEmail.trim()) return;
                      // In production this would call an API — for now show confirmation
                      setForgotSent(true);
                    }}
                    className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors"
                  >
                    {t("Send Reset Link")}
                  </button>
                </>
              ) : (
                <div className="text-center py-4 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-400/10 flex items-center justify-center mx-auto">
                    <Mail size={20} className="text-emerald-400" />
                  </div>
                  <p className="text-white font-medium text-[14px]">{t("Check your inbox")}</p>
                  <p className="text-white/55 text-[12px]">{t("If")} <strong className="text-white">{forgotEmail}</strong> {t("is registered, a reset link has been sent. Contact support if you don't receive it.")}</p>
                  <button onClick={() => { setForgotOpen(false); setForgotSent(false); setForgotEmail(""); }}
                    className="w-full py-2.5 rounded-lg text-[13px] font-semibold bg-brand-gold hover:bg-brand-gold-light text-brand-dark transition-colors mt-2"
                  >{t("Done")}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
