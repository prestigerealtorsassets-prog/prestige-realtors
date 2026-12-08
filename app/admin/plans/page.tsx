"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, CheckCircle2, XCircle, Clock, DollarSign, X, Plus, Flame, Star, Trash2, Edit3, Layers } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/contexts/AuthContext";
import { LOCALES, type Locale } from "@/lib/locales";

interface ProductTranslation {
  name: string;
  description: string;
  features: string[];
}

export interface PlanProduct {
  id: string;
  name: string;
  description: string;
  features: string[];
  translations: Partial<Record<Locale, ProductTranslation>>;
  roi: number;
  roiPeriod: "daily" | "weekly" | "monthly";
  duration: number;
  durationUnit: "days" | "months";
  minDeposit: number;
  maxDeposit: number;
  totalSlots: number;
  usedSlots: number;
  endsAt: string;
  badge: "none" | "hot" | "trending" | "featured";
  active: boolean;
  createdAt: string;
}

const EMPTY_PRODUCT: Omit<PlanProduct, "id" | "createdAt" | "usedSlots"> = {
  name: "",
  description: "",
  features: [],
  translations: {},
  roi: 5,
  roiPeriod: "monthly",
  duration: 30,
  durationUnit: "days",
  minDeposit: 100,
  maxDeposit: 10000,
  totalSlots: 50,
  endsAt: "",
  badge: "none",
  active: true,
};

interface Plan {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  planName: string;
  amount: number;
  paymentMethod: string;
  duration: string;
  profit: string;
  status: "active" | "completed" | "cancelled";
  createdAt: string;
  totalProfitCredited?: number;
}

interface CreditModal {
  plan: Plan;
}

export default function AdminPlansPage() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<"products" | "subscriptions">("products");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [products, setProducts] = useState<PlanProduct[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "completed" | "cancelled">("all");
  const [creditModal, setCreditModal] = useState<CreditModal | null>(null);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditNote, setCreditNote] = useState("");
  const [productModal, setProductModal] = useState<Partial<PlanProduct> | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { addToast } = useToast();

  const load = async () => {
    const res = await fetch("/api/admin/plans", { cache: "no-store" });
    if (!res.ok) return;
    const { plans: planRows, products: prodRows } = await res.json();

    if (planRows) {
      setPlans(
        planRows.map((p: Record<string, unknown>) => ({
          id: p.id as string,
          userId: p.user_id as string,
          userName: p.user_name as string,
          userEmail: p.user_email as string,
          planName: p.plan_name as string,
          amount: Number(p.amount) || 0,
          paymentMethod: p.payment_method as string,
          duration: p.duration as string,
          profit: p.profit as string,
          status: p.status as Plan["status"],
          createdAt: p.created_at as string,
          totalProfitCredited: Number(p.total_profit_credited) || 0,
        }))
      );
    }

    if (prodRows) {
      setProducts(
        prodRows.map((pr: Record<string, unknown>) => ({
          id: pr.id as string,
          name: pr.name as string,
          description: (pr.description as string) || "",
          features: Array.isArray(pr.features) ? pr.features.filter((feature): feature is string => typeof feature === "string") : [],
          translations: pr.translations && typeof pr.translations === "object"
            ? pr.translations as Partial<Record<Locale, ProductTranslation>>
            : {},
          roi: Number(pr.roi) || 0,
          roiPeriod: pr.roi_period as PlanProduct["roiPeriod"],
          duration: Number(pr.duration) || 0,
          durationUnit: pr.duration_unit as PlanProduct["durationUnit"],
          minDeposit: Number(pr.min_deposit) || 0,
          maxDeposit: Number(pr.max_deposit) || 0,
          totalSlots: Number(pr.total_slots) || 0,
          usedSlots: Number(pr.used_slots) || 0,
          endsAt: (pr.ends_at as string) || "",
          badge: (pr.badge as PlanProduct["badge"]) || "none",
          active: Boolean(pr.active),
          createdAt: pr.created_at as string,
        }))
      );
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = filter === "all" ? plans : plans.filter((p) => p.status === filter);

  const handleCreditProfit = async () => {
    if (!creditModal) return;
    const val = parseFloat(creditAmount);
    if (!val || val <= 0) { addToast("Enter a valid amount", "error"); return; }

    const plan = creditModal.plan;
    const res = await fetch("/api/admin/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "credit_profit", planId: plan.id, amount: val, note: creditNote.trim() }),
    });

    if (!res.ok) {
      addToast("Failed to credit profit", "error");
      return;
    }

    if (user?.id === plan.userId) await refreshUser();
    addToast(`Credited $${val.toLocaleString()} profit to ${plan.userName}`, "success");
    setCreditModal(null);
    setCreditAmount("");
    setCreditNote("");
    load();
  };

  const updateStatus = async (id: string, status: Plan["status"]) => {
    const plan = plans.find((p) => p.id === id);
    if (!plan) return;

    const res = await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_status", id, status }),
    });
    if (!res.ok) {
      addToast("Failed to update plan status", "error");
      return;
    }

    if (status === "cancelled") {
      if (user?.id === plan.userId) await refreshUser();
      addToast(`Plan cancelled — $${plan.amount.toLocaleString()} refunded to ${plan.userName}`, "info");
    } else if (status === "completed") {
      addToast(`Plan marked as completed for ${plan.userName}`, "success");
    }
    load();
  };

  const saveProduct = async () => {
    if (!productModal?.name?.trim()) { addToast("Plan name is required", "error"); return; }
    const res = editingId
      ? await fetch("/api/admin/plans", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "update_product", id: editingId, product: productModal }),
        })
      : await fetch("/api/admin/plans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create_product", product: productModal }),
        });

    if (!res.ok) { addToast("Failed to save plan product", "error"); return; }
    addToast(editingId ? "Plan updated" : "Plan created", "success");
    setProductModal(null);
    setEditingId(null);
    load();
  };

  const updateProductTranslation = (locale: Locale, field: keyof ProductTranslation, value: string) => {
    setProductModal((current) => {
      if (!current) return current;
      const currentTranslation = current.translations?.[locale] || { name: "", description: "", features: [] };
      return {
        ...current,
        translations: {
          ...current.translations,
          [locale]: {
            ...currentTranslation,
            [field]: field === "features"
              ? value.split("\n").map((feature) => feature.trim()).filter(Boolean)
              : value,
          },
        },
      };
    });
  };

  const deleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/plans?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) { addToast("Failed to delete plan", "error"); return; }
    addToast("Plan deleted", "info");
    load();
  };

  const toggleActive = async (id: string) => {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_product", id, active: !prod.active }),
    });
    load();
  };

  const badgeEl = (badge: PlanProduct["badge"]) => {
    if (badge === "none") return null;
    const map = { hot: { icon: Flame, cls: "text-orange-400 bg-orange-400/10" }, trending: { icon: TrendingUp, cls: "text-blue-400 bg-blue-400/10" }, featured: { icon: Star, cls: "text-brand-gold bg-brand-gold/10" } };
    const b = map[badge];
    return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${b.cls}`}><b.icon size={10} />{badge}</span>;
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { icon: typeof Clock; cls: string; bg: string }> = {
      active: { icon: Clock, cls: "text-emerald-400", bg: "bg-emerald-400/10" },
      completed: { icon: CheckCircle2, cls: "text-blue-400", bg: "bg-blue-400/10" },
      cancelled: { icon: XCircle, cls: "text-red-400", bg: "bg-red-400/10" },
    };
    const s = map[status] || map.active;
    return (
      <span className={`inline-flex items-center gap-1 ${s.cls} ${s.bg} px-2 py-0.5 rounded-full text-[11px] font-medium capitalize`}>
        <s.icon size={11} /> {status}
      </span>
    );
  };

  const filters: { label: string; value: typeof filter }[] = [
    { label: "All", value: "all" },
    { label: "Active", value: "active" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
  ];

  const activeCount = plans.filter((p) => p.status === "active").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-lg font-semibold">Investment Plans</h2>
          <p className="text-white/60 text-[13px] mt-1">Create plan products and manage user subscriptions</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/[0.03] border border-white/[0.06] rounded-xl p-1 w-full sm:w-fit">
        {(["products", "subscriptions"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-[12px] font-medium capitalize transition-all ${
              tab === t ? "bg-brand-gold/10 text-brand-gold border border-brand-gold/20" : "text-white/55 hover:text-white"
            }`}
          >
            {t === "products" ? "Plan Products" : "User Subscriptions"}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => { setProductModal({ ...EMPTY_PRODUCT }); setEditingId(null); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-gold/10 text-brand-gold border border-brand-gold/20 text-[12px] font-semibold hover:bg-brand-gold/20 transition-colors"
            >
              <Plus size={14} /> New Plan
            </button>
          </div>

          {products.length === 0 ? (
            <div className="bg-brand-card rounded-xl border border-white/[0.06] py-14 text-center">
              <Layers size={20} className="text-white/40 mx-auto mb-2" />
              <p className="text-white/55 text-[12px]">No plan products yet. Create one to get started.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map(p => (
                <div key={p.id} className={`bg-brand-card rounded-xl border p-5 space-y-3 transition-all ${
                  p.active ? "border-white/[0.06]" : "border-white/[0.03] opacity-60"
                }`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-white font-semibold text-[14px]">{p.name}</p>
                        {badgeEl(p.badge)}
                      </div>
                      <p className="text-white/50 text-[11px] mt-0.5 line-clamp-1">{p.description}</p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => { setProductModal({ ...p }); setEditingId(p.id); }}
                        className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.05] transition-colors"
                      ><Edit3 size={13} /></button>
                      <button onClick={() => deleteProduct(p.id)}
                        className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      ><Trash2 size={13} /></button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div className="bg-white/[0.03] rounded-lg p-2.5">
                      <p className="text-white/50 text-[10px] mb-0.5">ROI</p>
                      <p className="text-emerald-400 font-semibold">{p.roi}% / {p.roiPeriod}</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2.5">
                      <p className="text-white/50 text-[10px] mb-0.5">Duration</p>
                      <p className="text-white font-medium">{p.duration} {p.durationUnit}</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2.5">
                      <p className="text-white/50 text-[10px] mb-0.5">Min / Max</p>
                      <p className="text-white font-medium">${p.minDeposit.toLocaleString()} – {p.maxDeposit > 0 ? `$${p.maxDeposit.toLocaleString()}` : "Unlimited"}</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2.5">
                      <p className="text-white/50 text-[10px] mb-0.5">Slots</p>
                      <p className="text-white font-medium">{p.usedSlots} / {p.totalSlots}</p>
                    </div>
                  </div>

                  {p.endsAt && (
                    <p className="text-white/50 text-[11px]">Ends: {new Date(p.endsAt).toLocaleDateString()}</p>
                  )}

                  <button onClick={() => toggleActive(p.id)}
                    className={`w-full py-2 rounded-lg text-[12px] font-semibold transition-colors ${
                      p.active
                        ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                        : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                    }`}
                  >
                    {p.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "subscriptions" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button key={f.value} onClick={() => setFilter(f.value)}
                className={`px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
                  filter === f.value
                    ? "bg-brand-gold/10 text-brand-gold border border-brand-gold/20"
                    : "bg-white/[0.03] text-white/60 border border-white/[0.06] hover:text-white"
                }`}
              >
                {f.label}
                {f.value === "active" && activeCount > 0 && (
                  <span className="ml-1.5 text-emerald-400 text-[10px] font-bold">{activeCount}</span>
                )}
              </button>
            ))}
          </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        {filtered.length > 0 ? (
          <>
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-white/[0.04]">
                    <th className="text-left text-white/60 font-medium px-5 py-3">User</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Plan</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Invested</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Profit Credited</th>
                    <th className="text-left text-white/60 font-medium px-5 py-3">Date</th>
                    <th className="text-center text-white/60 font-medium px-5 py-3">Status</th>
                    <th className="text-right text-white/60 font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3">
                        <p className="text-white font-medium">{p.userName}</p>
                        <p className="text-white/55 text-[11px]">{p.userEmail}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-white/70">{p.planName}</p>
                        <p className="text-white/40 text-[11px]">{p.duration} · {p.profit}</p>
                      </td>
                      <td className="px-5 py-3 text-right text-white font-semibold">${p.amount.toLocaleString()}</td>
                      <td className="px-5 py-3 text-right text-emerald-400 font-semibold">
                        ${(p.totalProfitCredited || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-white/60">{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3 text-center">{statusBadge(p.status)}</td>
                      <td className="px-5 py-3 text-right">
                        {p.status === "active" ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => { setCreditModal({ plan: p }); setCreditAmount(""); setCreditNote(""); }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/20 transition-colors"
                            >
                              Credit Profit
                            </button>
                            <button onClick={() => updateStatus(p.id, "completed")}
                              className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 text-[11px] font-semibold hover:bg-blue-500/20 transition-colors"
                            >
                              Complete
                            </button>
                            <button onClick={() => updateStatus(p.id, "cancelled")}
                              className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-[11px] font-semibold hover:bg-red-500/20 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <span className="text-white/40 text-[12px]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden divide-y divide-white/[0.04]">
              {filtered.map((p) => (
                <div key={p.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <p className="text-white text-[13px] font-medium truncate">{p.userName}</p>
                      <p className="text-white/55 text-[11px]">{p.planName} · {p.duration}</p>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <p className="text-white font-semibold text-[13px]">${p.amount.toLocaleString()}</p>
                      <p className="text-emerald-400 text-[11px]">+${(p.totalProfitCredited || 0).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/55 text-[11px]">{new Date(p.createdAt).toLocaleDateString()}</span>
                    {statusBadge(p.status)}
                  </div>
                  {p.status === "active" && (
                    <div className="flex gap-2 flex-wrap">
                      <button onClick={() => { setCreditModal({ plan: p }); setCreditAmount(""); setCreditNote(""); }}
                        className="flex-1 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 text-[12px] font-semibold hover:bg-emerald-500/20 transition-colors"
                      >
                        Credit Profit
                      </button>
                      <button onClick={() => updateStatus(p.id, "completed")}
                        className="flex-1 py-2 rounded-lg bg-blue-500/10 text-blue-400 text-[12px] font-semibold hover:bg-blue-500/20 transition-colors"
                      >
                        Complete
                      </button>
                      <button onClick={() => updateStatus(p.id, "cancelled")}
                        className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-400 text-[12px] font-semibold hover:bg-red-500/20 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-14">
            <TrendingUp size={20} className="text-white/40 mx-auto mb-2" />
            <p className="text-white/55 text-[12px]">No plans found</p>
          </div>
        )}
      </motion.div>
        </div>
      )}

      {/* Product Modal */}
      <AnimatePresence>
        {productModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
            onClick={() => setProductModal(null)}
          >
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-navy rounded-xl border border-white/[0.08] w-full max-w-lg my-4 max-h-[90dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <h3 className="text-white font-semibold text-[14px]">{editingId ? "Edit Plan" : "New Plan Product"}</h3>
                <button onClick={() => setProductModal(null)} className="text-white/55 hover:text-white transition-colors"><X size={18} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Plan Name *</label>
                    <input value={productModal.name || ""} onChange={e => setProductModal(p => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Gold Rush Special"
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] placeholder-white/30 outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Description</label>
                    <input value={productModal.description || ""} onChange={e => setProductModal(p => ({ ...p, description: e.target.value }))}
                      placeholder="Short description shown to users"
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] placeholder-white/30 outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Plan Features (one per line)</label>
                    <textarea
                      value={(productModal.features || []).join("\n")}
                      onChange={e => setProductModal(p => ({ ...p, features: e.target.value.split("\n").map(feature => feature.trim()).filter(Boolean) }))}
                      rows={4}
                      placeholder={"Weekly ROI payouts\nEmail support\nWithdraw anytime"}
                      className="w-full resize-y bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] placeholder-white/30 outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">ROI %</label>
                    <input type="number" value={productModal.roi ?? 5} onChange={e => setProductModal(p => ({ ...p, roi: parseFloat(e.target.value) }))}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">ROI Period</label>
                    <select value={productModal.roiPeriod || "monthly"} onChange={e => setProductModal(p => ({ ...p, roiPeriod: e.target.value as PlanProduct["roiPeriod"] }))}
                      className="w-full bg-brand-navy border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Duration</label>
                    <input type="number" value={productModal.duration ?? 30} onChange={e => setProductModal(p => ({ ...p, duration: parseInt(e.target.value) }))}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Duration Unit</label>
                    <select value={productModal.durationUnit || "days"} onChange={e => setProductModal(p => ({ ...p, durationUnit: e.target.value as PlanProduct["durationUnit"] }))}
                      className="w-full bg-brand-navy border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    >
                      <option value="days">Days</option>
                      <option value="months">Months</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Min Deposit ($)</label>
                    <input type="number" value={productModal.minDeposit ?? 100} onChange={e => setProductModal(p => ({ ...p, minDeposit: parseFloat(e.target.value) }))}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Max Deposit ($)</label>
                    <input type="number" value={productModal.maxDeposit ?? 10000} onChange={e => setProductModal(p => ({ ...p, maxDeposit: parseFloat(e.target.value) }))}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    />
                    <p className="text-white/40 text-[10px] mt-1">Enter 0 for no maximum.</p>
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Total Slots</label>
                    <input type="number" value={productModal.totalSlots ?? 50} onChange={e => setProductModal(p => ({ ...p, totalSlots: parseInt(e.target.value) }))}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Ends At (optional)</label>
                    <input type="datetime-local" value={productModal.endsAt || ""} onChange={e => setProductModal(p => ({ ...p, endsAt: e.target.value }))}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-[11px] font-medium mb-1 block">Badge</label>
                    <select value={productModal.badge || "none"} onChange={e => setProductModal(p => ({ ...p, badge: e.target.value as PlanProduct["badge"] }))}
                      className="w-full bg-brand-navy border border-white/[0.08] rounded-lg px-3 py-2.5 text-white text-[13px] outline-none focus:border-brand-gold/40"
                    >
                      <option value="none">None</option>
                      <option value="hot">🔥 Hot</option>
                      <option value="trending">📈 Trending</option>
                      <option value="featured">⭐ Featured</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2 border-t border-white/[0.06] pt-4">
                  <p className="text-white/70 text-[12px] font-semibold">Translations</p>
                  {LOCALES.filter(({ code }) => code !== "en").map(({ code, label }) => {
                    const translation = productModal.translations?.[code] || { name: "", description: "", features: [] };
                    return (
                      <details key={code} className="rounded-lg border border-white/[0.08] bg-white/[0.02]">
                        <summary className="cursor-pointer px-3 py-2.5 text-white/70 text-[12px] font-medium">{label}</summary>
                        <div className="p-3 pt-1 space-y-3">
                          <input
                            value={translation.name}
                            onChange={(event) => updateProductTranslation(code, "name", event.target.value)}
                            placeholder={`Plan name in ${label}`}
                            aria-label={`Plan name in ${label}`}
                            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-[12px] placeholder-white/30 outline-none focus:border-brand-gold/40"
                          />
                          <textarea
                            value={translation.description}
                            onChange={(event) => updateProductTranslation(code, "description", event.target.value)}
                            placeholder={`Description in ${label}`}
                            aria-label={`Description in ${label}`}
                            rows={2}
                            className="w-full resize-y bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-[12px] placeholder-white/30 outline-none focus:border-brand-gold/40"
                          />
                          <textarea
                            value={translation.features.join("\n")}
                            onChange={(event) => updateProductTranslation(code, "features", event.target.value)}
                            placeholder={`One feature per line in ${label}`}
                            aria-label={`Features in ${label}`}
                            rows={3}
                            className="w-full resize-y bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2 text-white text-[12px] placeholder-white/30 outline-none focus:border-brand-gold/40"
                          />
                        </div>
                      </details>
                    );
                  })}
                </div>
                <div className="flex gap-3 pt-1">
                  <button onClick={() => setProductModal(null)}
                    className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:text-white transition-all"
                  >Cancel</button>
                  <button onClick={saveProduct}
                    className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-2.5 rounded-lg text-[13px] transition-colors"
                  >{editingId ? "Save Changes" : "Create Plan"}</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Credit Profit Modal */}
      <AnimatePresence>
        {creditModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={() => setCreditModal(null)}
          >
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-brand-navy rounded-xl border border-white/[0.08] w-full max-w-sm max-h-[90dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <div>
                  <h3 className="text-white font-semibold text-[14px]">Credit Profit</h3>
                  <p className="text-white/55 text-[12px]">For: {creditModal.plan.userName}</p>
                </div>
                <button onClick={() => setCreditModal(null)} className="text-white/55 hover:text-white transition-colors">
                  <X size={18} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="bg-white/[0.03] rounded-lg p-3 space-y-1.5 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-white/55">Plan</span>
                    <span className="text-white font-medium">{creditModal.plan.planName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/55">Invested</span>
                    <span className="text-white font-medium">${creditModal.plan.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/55">Rate</span>
                    <span className="text-emerald-400 font-medium">{creditModal.plan.profit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/55">Already credited</span>
                    <span className="text-emerald-400 font-medium">${(creditModal.plan.totalProfitCredited || 0).toLocaleString()}</span>
                  </div>
                </div>

                <div>
                  <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Profit Amount to Credit</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/55">$</span>
                    <input type="number" placeholder="0.00" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-9 pr-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
                      autoFocus
                    />
                  </div>
                  {creditModal.plan.profit !== "0% Monthly" && creditAmount === "" && (
                    <button
                      onClick={() => {
                        const rate = parseFloat(creditModal.plan.profit) / 100;
                        setCreditAmount(String((creditModal.plan.amount * rate).toFixed(2)));
                      }}
                      className="mt-1.5 text-brand-gold text-[11px] hover:text-brand-gold-light transition-colors"
                    >
                      Auto-fill monthly rate ({creditModal.plan.profit})
                    </button>
                  )}
                </div>

                <div>
                  <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Note (optional)</label>
                  <input type="text" placeholder="e.g. Monthly ROI — January" value={creditNote} onChange={(e) => setCreditNote(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
                  />
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setCreditModal(null)}
                    className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold border border-white/[0.08] text-white/60 hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button onClick={handleCreditProfit}
                    className="flex-1 bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-2.5 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2"
                  >
                    <DollarSign size={14} />
                    Credit
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
