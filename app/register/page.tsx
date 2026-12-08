"use client";
import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";
import { Eye, EyeOff, User, Mail, Phone, Lock, ArrowRight, Loader2 } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";
import Select from "@/components/ui/Select";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuth();
  const { t } = useLocale();
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    accountType: "personal",
    referral: searchParams.get("ref") || "",
  });

  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: "" }));
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const errs: Record<string, string> = {};
    if (!form.firstName.trim()) errs.firstName = t("First name is required");
    if (!form.lastName.trim()) errs.lastName = t("Last name is required");
    if (!form.email.trim()) errs.email = t("Email address is required");
    if (!form.password) {
      errs.password = t("Password is required");
    } else if (form.password.length < 6) {
      errs.password = t("Password must be at least 6 characters");
    }
    if (!form.confirmPassword) {
      errs.confirmPassword = t("Please confirm your password");
    } else if (form.password !== form.confirmPassword) {
      errs.confirmPassword = t("Passwords do not match");
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    setLoading(true);
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        referredBy: form.referral.trim() || undefined,
        username: form.username.trim() || undefined,
        phone: form.phone.trim() || undefined,
        accountType: form.accountType || undefined,
      });
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? t(err.message) : t("Registration failed");
      if (/email/i.test(msg)) {
        setFieldErrors({ email: msg });
      } else if (/password/i.test(msg)) {
        setFieldErrors({ password: msg });
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (hasErr?: boolean) =>
    `w-full bg-white/[0.04] border rounded-xl pl-11 py-3.5 text-sm text-white placeholder-white/55 outline-none transition-colors ${
      hasErr ? "border-red-500/70 focus:border-red-500" : "border-white/[0.08] focus:border-brand-gold/30"
    }`;

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <div className="fixed top-4 right-4 z-40"><LanguageSwitcher compact /></div>
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-[45%] relative bg-brand-navy flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="reg-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                <circle cx="40" cy="40" r="30" stroke="#c9a84c" strokeWidth="0.4" fill="none" />
                <circle cx="40" cy="40" r="15" stroke="#c9a84c" strokeWidth="0.2" fill="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#reg-pattern)" />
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
            {t("Let's Get You")} <span className="gradient-text">{t("Set Up")}</span>
          </h1>
          <p className="text-white/55 text-[16px] leading-relaxed max-w-md">
            {t("It should only take a couple of minutes to create your account and start investing with confidence.")}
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
        <div className="w-full max-w-lg">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <Logo size={40} />
            <div>
              <p className="text-white font-semibold text-[15px]">Prestige Realtors</p>
              <p className="text-brand-gold/60 text-[10px] tracking-widest uppercase">Assets</p>
            </div>
          </div>

          <h2 className="font-display text-3xl font-bold text-white mb-2">{t("Create Account")}</h2>
          <p className="text-white/55 text-[15px] mb-8">
            {t("Already have an account?")}{" "}
            <Link href="/login" className="text-brand-gold hover:text-brand-gold-light transition-colors font-medium">{t("Sign In")}</Link>
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("First Name")} *</label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                  <input
                    type="text"
                    placeholder={t("First name")}
                    value={form.firstName}
                    onChange={(e) => update("firstName", e.target.value)}
                    className={`${inputCls(!!fieldErrors.firstName)} pr-4`}
                  />
                </div>
                {fieldErrors.firstName && <p className="text-red-400 text-[12px] mt-1.5">{fieldErrors.firstName}</p>}
              </div>
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Last Name")} *</label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                  <input
                    type="text"
                    placeholder={t("Last name")}
                    value={form.lastName}
                    onChange={(e) => update("lastName", e.target.value)}
                    className={`${inputCls(!!fieldErrors.lastName)} pr-4`}
                  />
                </div>
                {fieldErrors.lastName && <p className="text-red-400 text-[12px] mt-1.5">{fieldErrors.lastName}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Email Address")} *</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    className={`${inputCls(!!fieldErrors.email)} pr-4`}
                  />
                </div>
                {fieldErrors.email && <p className="text-red-400 text-[12px] mt-1.5">{fieldErrors.email}</p>}
              </div>
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Phone Number")}</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                  <input
                    type="tel"
                    placeholder={t("Enter phone number")}
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    className={`${inputCls(false)} pr-4`}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Password")} *</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder={t("Min 6 characters")}
                    value={form.password}
                    onChange={(e) => update("password", e.target.value)}
                    className={`${inputCls(!!fieldErrors.password)} pr-11`}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/55 hover:text-white/70 transition-colors">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password && <p className="text-red-400 text-[12px] mt-1.5">{fieldErrors.password}</p>}
              </div>
              <div>
                <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Confirm Password")} *</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder={t("Retype password")}
                    value={form.confirmPassword}
                    onChange={(e) => update("confirmPassword", e.target.value)}
                    className={`${inputCls(!!fieldErrors.confirmPassword)} pr-11`}
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/55 hover:text-white/70 transition-colors">
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && <p className="text-red-400 text-[12px] mt-1.5">{fieldErrors.confirmPassword}</p>}
              </div>
            </div>

            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Account Type")}</label>
              <Select
                value={form.accountType}
                onChange={(v) => update("accountType", v)}
                options={[
                  { value: "personal", label: t("Personal") },
                  { value: "business", label: t("Business") },
                ]}
              />
            </div>

            <div>
              <label className="text-white/60 text-[13px] font-medium mb-2 block">{t("Referral ID")}</label>
              <input
                type="text"
                placeholder={t("Optional referral ID")}
                value={form.referral}
                onChange={(e) => update("referral", e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder-white/55 outline-none focus:border-brand-gold/30 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-gold hover:bg-brand-gold-light transition-colors text-brand-dark font-semibold py-4 rounded-xl text-[15px] flex items-center justify-center gap-2 group mt-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {t("Creating Account...")}
                </>
              ) : (
                <>
                  {t("Create Account")}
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

          <p className="text-white/55 text-[12px] mt-6 text-center">
            {t("By creating an account, you agree to our Terms & Conditions and Privacy Policy.")}
          </p>
        </div>
      </div>
      {/* Forgot / End */}
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-brand-dark flex items-center justify-center"><div className="w-8 h-8 border-2 border-brand-gold/30 border-t-brand-gold rounded-full animate-spin" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}
