"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";
import {
  LayoutDashboard,
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  Receipt,
  ArrowLeftRight,
  TrendingUp,
  Briefcase,
  BarChart3,
  Users,
  UserPlus,
  HandCoins,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  User,
  Settings,
  HelpCircle,
} from "lucide-react";

const nav = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Deposit", href: "/dashboard/deposit", icon: ArrowDownToLine },
  { label: "Withdraw", href: "/dashboard/withdraw", icon: ArrowUpFromLine },
  { label: "Profit History", href: "/dashboard/profit-history", icon: Clock },
  { label: "Transactions", href: "/dashboard/transactions", icon: Receipt },
  { label: "Transfer Funds", href: "/dashboard/transfer", icon: ArrowLeftRight },
  { label: "Trading Plans", href: "/dashboard/trading-plans", icon: TrendingUp },
  { label: "My Plans", href: "/dashboard/my-plans", icon: Briefcase },
  { label: "Spot Trading", href: "/dashboard/spot-trading", icon: BarChart3 },
  { label: "Referrals", href: "/dashboard/referrals", icon: Users },
  { label: "Joint A/C", href: "/dashboard/joint-account", icon: UserPlus },
  { label: "Request Loan", href: "/dashboard/request-loan", icon: HandCoins },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { t } = useLocale();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-brand-gold/30 border-t-brand-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <div className="min-h-screen bg-brand-dark flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-[100dvh] w-[250px] bg-brand-navy border-r border-white/[0.06] flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 py-5 border-b border-white/[0.06] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo size={32} />
            <div>
              <p className="text-white font-semibold text-[13px]">Prestige Realtors</p>
              <p className="text-brand-gold text-[9px] tracking-widest uppercase font-medium">Assets</p>
            </div>
          </Link>
          <button
            className="lg:hidden text-white/60 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[11px]">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-[13px] font-medium truncate">{fullName}</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-white/55 text-[10px]">{t("Online")}</span>
              </div>
            </div>
          </div>
          <div className="mt-3 bg-white/[0.03] rounded-lg px-3 py-2 text-center">
            <span className="text-white/55 text-[10px]">{t("Main Balance")}</span>
            <p className="text-white font-semibold text-[14px]">
              ${((user.balance || 0) + (user.cryptoBalance || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all group ${
                  active
                    ? "bg-brand-gold/10 text-brand-gold"
                    : "text-white/60 hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                <item.icon size={17} className={active ? "text-brand-gold" : "text-white/55 group-hover:text-white/70"} />
                {t(item.label)}
                {active && <ChevronRight size={13} className="ml-auto text-brand-gold/60" />}
              </Link>
            );
          })}
        </nav>

        <div className="px-2.5 py-3 border-t border-white/[0.06] space-y-0.5">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium text-white/55 hover:text-brand-gold hover:bg-brand-gold/[0.06] transition-all w-full"
            >
              <Settings size={17} />
              {t("Admin Panel")}
            </Link>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium text-white/55 hover:text-red-400 hover:bg-red-400/[0.06] transition-all w-full"
          >
            <LogOut size={17} />
            {t("Sign Out")}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="sticky top-0 z-30 bg-brand-dark/95 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden text-white/60 hover:text-white p-1"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="lg:hidden min-w-0">
              <span className="text-white text-[13px] font-semibold truncate block">
                {t("Hi")}, <span className="text-brand-gold">{user.firstName}</span>
              </span>
            </div>
            <div className="hidden lg:block">
              <h1 className="text-white text-[14px] font-semibold">
                {t("Welcome back")}, <span className="text-brand-gold">{user.firstName}</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher compact />
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2.5 hover:bg-white/[0.04] rounded-lg px-3 py-2 transition-colors"
            >
              <span className="text-white/55 text-[12px] hidden sm:block">{t("Personal Account")}</span>
              <div className="w-7 h-7 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[10px]">
                {initials}
              </div>
              <ChevronDown size={13} className={`text-white/55 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-brand-card rounded-xl border border-white/[0.08] overflow-hidden">
                <div className="px-4 py-3 border-b border-white/[0.06]">
                  <p className="text-white text-[13px] font-medium">{fullName}</p>
                  <p className="text-white/55 text-[11px] truncate">{user.email}</p>
                </div>
                <div className="py-1">
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/[0.04] text-[13px] transition-colors"
                  >
                    <User size={14} />
                    {t("My Profile")}
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/[0.04] text-[13px] transition-colors"
                  >
                    <Settings size={14} />
                    {t("Settings")}
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-white/70 hover:text-white hover:bg-white/[0.04] text-[13px] transition-colors"
                  >
                    <HelpCircle size={14} />
                    {t("Help & Support")}
                  </Link>
                </div>
                <div className="border-t border-white/[0.06] py-1">
                  <button
                    onClick={() => { setProfileOpen(false); logout(); }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-red-400/80 hover:text-red-400 hover:bg-red-400/[0.06] text-[13px] transition-colors w-full"
                  >
                    <LogOut size={14} />
                    {t("Sign Out")}
                  </button>
                </div>
              </div>
            )}
          </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
