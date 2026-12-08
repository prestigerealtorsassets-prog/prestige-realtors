"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, User, Mail, Phone, Globe, Briefcase, AtSign, MapPin, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { useRouter } from "next/navigation";
import Select from "@/components/ui/Select";

const COUNTRIES = [
  { value: "us", label: "United States" },
  { value: "uk", label: "United Kingdom" },
  { value: "ng", label: "Nigeria" },
  { value: "gh", label: "Ghana" },
  { value: "za", label: "South Africa" },
  { value: "ke", label: "Kenya" },
  { value: "ca", label: "Canada" },
  { value: "au", label: "Australia" },
  { value: "de", label: "Germany" },
  { value: "fr", label: "France" },
];

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    phone: "",
    country: "",
    accountType: "personal",
    nationality: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        username: user.username || "",
        phone: user.phone || "",
        country: user.country || "",
        accountType: user.accountType || "personal",
        nationality: user.nationality || "",
      });
    }
  }, [user]);

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      await refreshUser();
      addToast("Profile updated successfully", "success");
    } catch {
      addToast("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const inputCls = "w-full bg-white/[0.03] border border-white/[0.08] rounded-lg pl-10 pr-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors";
  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">My Profile</h2>
        <p className="text-white/55 text-[13px] mt-0.5">Manage your personal information</p>
      </div>

      {/* Avatar card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] p-5 flex items-center gap-4"
      >
        <div className="w-16 h-16 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-xl shrink-0">
          {initials}
        </div>
        <div>
          <p className="text-white font-semibold">{user.firstName} {user.lastName}</p>
          <p className="text-white/55 text-[13px]">{user.email}</p>
          <span className="inline-block mt-1.5 text-[11px] px-2 py-0.5 rounded-full bg-brand-gold/10 text-brand-gold font-medium capitalize">
            {user.accountType || "Personal"} Account
          </span>
        </div>
      </motion.div>

      {/* Editable fields */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-white/[0.06]">
          <h3 className="text-brand-gold font-semibold text-[14px]">Personal Information</h3>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/60 text-[12px] font-medium mb-1.5 block">First Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="text" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} className={inputCls} placeholder="First name" />
              </div>
            </div>
            <div>
              <label className="text-white/60 text-[12px] font-medium mb-1.5 block">Last Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="text" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} className={inputCls} placeholder="Last name" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-white/60 text-[12px] font-medium mb-1.5 block">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input type="email" value={user.email} readOnly className={`${inputCls} opacity-50 cursor-not-allowed`} />
            </div>
            <p className="text-white/35 text-[11px] mt-1">Email cannot be changed here. Contact support.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/60 text-[12px] font-medium mb-1.5 block">Username</label>
              <div className="relative">
                <AtSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="text" value={form.username} onChange={(e) => update("username", e.target.value)} className={inputCls} placeholder="@username" />
              </div>
            </div>
            <div>
              <label className="text-white/60 text-[12px] font-medium mb-1.5 block">Phone Number</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputCls} placeholder="+1 234 567 8900" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-white/60 text-[12px] font-medium mb-1.5 block">Country</label>
              <Select
                value={form.country}
                onChange={(v) => update("country", v)}
                placeholder="Select country"
                icon={<Globe size={15} />}
                options={COUNTRIES}
              />
            </div>
            <div>
              <label className="text-white/60 text-[12px] font-medium mb-1.5 block">Nationality</label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input type="text" value={form.nationality} onChange={(e) => update("nationality", e.target.value)} className={inputCls} placeholder="e.g. Nigerian" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-white/60 text-[12px] font-medium mb-1.5 block">Account Type</label>
            <Select
              value={form.accountType}
              onChange={(v) => update("accountType", v)}
              icon={<Briefcase size={15} />}
              options={[
                { value: "personal", label: "Personal" },
                { value: "business", label: "Business" },
              ]}
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Save size={15} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </motion.div>

      {/* Danger zone — delete account */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="bg-brand-card rounded-xl border border-red-500/20 overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-red-500/20">
          <h3 className="text-red-400 font-semibold text-[14px]">Danger Zone</h3>
        </div>
        <div className="p-5">
          {!showDeleteConfirm ? (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-white text-[13px] font-medium">Delete Account</p>
                <p className="text-white/55 text-[12px] mt-0.5">Permanently delete your account and all associated data. This action cannot be undone.</p>
              </div>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="shrink-0 px-4 py-2.5 rounded-lg border border-red-500/30 text-red-400 text-[13px] font-medium hover:bg-red-500/10 transition-colors flex items-center gap-2"
              >
                <Trash2 size={14} />
                Delete Account
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-red-400 text-[13px] font-medium">Are you sure? This will permanently delete your account, balances, and all data. This cannot be undone.</p>
              <div className="flex gap-3">
                <button
                  onClick={async () => {
                    setDeleting(true);
                    try {
                      const res = await fetch("/api/account/delete", { method: "DELETE" });
                      if (!res.ok) throw new Error();
                      router.push("/login");
                    } catch {
                      addToast("Failed to delete account", "error");
                      setDeleting(false);
                    }
                  }}
                  disabled={deleting}
                  className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[13px] font-medium transition-colors disabled:opacity-60"
                >
                  {deleting ? "Deleting..." : "Yes, Delete My Account"}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2.5 rounded-lg border border-white/[0.08] text-white/60 text-[13px] font-medium hover:bg-white/[0.03] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Read-only account info */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-white/[0.06]">
          <h3 className="text-brand-gold font-semibold text-[14px]">Account Details</h3>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
          {[
            { label: "User ID", value: user.id },
            { label: "Member Since", value: new Date(user.createdAt).toLocaleDateString() },
            { label: "Role", value: user.role.charAt(0).toUpperCase() + user.role.slice(1) },
            { label: "Referral Bonus", value: `$${user.referralBonus.toLocaleString()}` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/[0.02] rounded-lg px-4 py-3">
              <p className="text-white/45 text-[11px] mb-1">{label}</p>
              <p className="text-white font-medium truncate">{value}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
