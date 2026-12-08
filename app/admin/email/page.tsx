"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Users } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import Select from "@/components/ui/Select";
import type { User } from "@/contexts/AuthContext";

export default function AdminEmailPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [recipient, setRecipient] = useState("all");
  const [subject, setSubject] = useState("");
  const [heading, setHeading] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/admin/email", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.users) setUsers(data.users as User[]);
      });
  }, []);

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      addToast("Subject and message are required", "error");
      return;
    }

    setSending(true);
    const res = await fetch("/api/admin/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient,
        subject: subject.trim(),
        heading: heading.trim(),
        message: message.trim(),
      }),
    });
    setSending(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      addToast(err.error || "Failed to send notification", "error");
      return;
    }

    const data = await res.json();
    addToast(`Email sent to ${data.recipientName || "recipient"}`, "success");
    setSubject("");
    setHeading("");
    setMessage("");
  };

  const recipientOptions = [
    { value: "all", label: `All Users (${users.length})` },
    ...users.map((u) => ({ value: u.id, label: `${u.firstName} ${u.lastName} — ${u.email}` })),
  ];

  const inputClass = "w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors";

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Send Email / Notification</h2>
        <p className="text-white/60 text-[13px] mt-1">Send an in-app notification to users. For real email delivery, connect an email service (Resend / SendGrid).</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden"
      >
        <div className="p-5 space-y-4">
          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Recipient</label>
            <Select
              value={recipient}
              onChange={setRecipient}
              options={recipientOptions}
              icon={<Users size={15} />}
            />
          </div>

          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Subject</label>
            <input
              type="text"
              placeholder="Enter email subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Heading</label>
            <input
              type="text"
              placeholder="Enter email heading"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-white/70 text-[12px] font-medium mb-1.5 block">Message</label>
            <textarea
              rows={6}
              placeholder="Enter your message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`${inputClass} resize-none`}
            />
          </div>

          <button
            onClick={handleSend}
            disabled={sending}
            className="w-full bg-brand-gold hover:bg-brand-gold-light text-brand-dark font-semibold py-3 rounded-lg text-[13px] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {sending ? (
              <>
                <div className="w-4 h-4 border-2 border-brand-dark/30 border-t-brand-dark rounded-full animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send size={15} />
                Send Email
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
