"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLocale } from "@/contexts/LocaleContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import Logo from "@/components/Logo";
import {
  LayoutDashboard,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
  Wallet,
  MessageCircle,
  Mail,
  Settings,
  TrendingUp,
  HandCoins,
} from "lucide-react";

const nav = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Deposits", href: "/admin/deposits", icon: ArrowDownToLine },
  { label: "Withdrawals", href: "/admin/withdrawals", icon: ArrowUpFromLine },
  { label: "Plans", href: "/admin/plans", icon: TrendingUp },
  { label: "Loans & Joint A/C", href: "/admin/loans", icon: HandCoins },
  { label: "Messages", href: "/admin/messages", icon: MessageCircle },
  { label: "Send Email", href: "/admin/email", icon: Mail },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { t } = useLocale();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-brand-gold/30 border-t-brand-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "admin") return null;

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
          <Link href="/admin" className="flex items-center gap-2.5">
            <Logo size={32} />
            <div>
              <p className="text-white font-semibold text-[13px]">PRA Admin</p>
              <p className="text-brand-gold text-[9px] tracking-widest uppercase font-medium">Control Panel</p>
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
            <div className="w-9 h-9 rounded-full bg-brand-gold/10 flex items-center justify-center">
              <Shield size={16} className="text-brand-gold" />
            </div>
            <div>
              <p className="text-white text-[13px] font-medium">Administrator</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-white/55 text-[10px]">Online</span>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {nav.map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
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
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium text-white/55 hover:text-brand-gold hover:bg-brand-gold/[0.06] transition-all w-full"
          >
            <Wallet size={17} />
            {t("User Dashboard")}
          </Link>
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
            <div className="flex lg:hidden items-center gap-2 min-w-0">
              <Shield size={14} className="text-brand-gold shrink-0" />
              <span className="text-white text-[13px] font-semibold truncate">PRA Admin</span>
            </div>
            <div className="hidden lg:flex items-center gap-2">
              <Shield size={15} className="text-brand-gold" />
              <h1 className="text-white text-[14px] font-semibold">{t("Admin Panel")}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher compact />
            <Link
              href="/dashboard"
              className="text-white/55 text-[12px] hover:text-white transition-colors hidden sm:block"
            >
              {t("View Site")}
            </Link>
            <button
              onClick={logout}
              className="text-white/55 hover:text-red-400 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
