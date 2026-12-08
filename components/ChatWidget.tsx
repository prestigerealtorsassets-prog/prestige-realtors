"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Paperclip, FileText, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export interface ChatMessage {
  id: string;
  conversationId: string;
  userId: string;
  sender: "user" | "admin";
  senderName: string;
  text: string;
  createdAt: string;
  attachment?: {
    name: string;
    data: string;
    type: string;
  };
}

export default function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [convId, setConvId] = useState<string>("");
  const [unread, setUnread] = useState(0);
  const [attachment, setAttachment] = useState<{ name: string; data: string; type: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = user?.role === "admin";

  const loadMessages = async () => {
    const res = await fetch("/api/chat", { cache: "no-store" });
    if (!res.ok) return;
    const { conversationId, messages: data } = await res.json();
    if (conversationId) setConvId(conversationId);

    const mine: ChatMessage[] = (data || []).map((m: Record<string, unknown>) => ({
      id: m.id as string,
      conversationId: m.conversation_id as string,
      userId: m.user_id as string,
      sender: m.sender as "user" | "admin",
      senderName: m.sender_name as string,
      text: (m.text as string) || "",
      createdAt: m.created_at as string,
      attachment: m.attachment_data
        ? {
            name: (m.attachment_name as string) || "attachment",
            data: m.attachment_data as string,
            type: (m.attachment_type as string) || "",
          }
        : undefined,
    }));

    setMessages(mine);

    if (!open && conversationId) {
      const lastSeen = localStorage.getItem(`pra_chat_seen_${conversationId}`) || "0";
      const newCount = mine.filter((m) => m.sender === "admin" && m.createdAt > lastSeen).length;
      setUnread(newCount);
    }
  };

  useEffect(() => {
    if (isAdmin) return;
    loadMessages();
    intervalRef.current = setInterval(loadMessages, 2000);
    return () => clearInterval(intervalRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, open, isAdmin]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    if (open && !isAdmin && convId) {
      localStorage.setItem(`pra_chat_seen_${convId}`, new Date().toISOString());
      setUnread(0);
    }
  }, [open, isAdmin, convId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({
        name: file.name,
        data: reader.result as string,
        type: file.type,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSend = async () => {
    if (!message.trim() && !attachment) return;

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message.trim(), attachment }),
    });
    if (!res.ok) return;

    setMessage("");
    setAttachment(null);
    loadMessages();
  };

  if (isAdmin) return null;

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[90] w-13 h-13 rounded-full bg-brand-gold flex items-center justify-center hover:bg-brand-gold-light transition-colors"
          >
            <MessageCircle size={22} className="text-brand-dark" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unread}
              </span>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[90] w-[calc(100vw-2rem)] sm:w-[340px] max-w-[360px] h-[min(460px,calc(100dvh-2.5rem))] sm:h-[480px] bg-brand-navy rounded-2xl border border-white/[0.08] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between bg-brand-card">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-brand-gold/10 flex items-center justify-center">
                  <MessageCircle size={14} className="text-brand-gold" />
                </div>
                <div>
                  <p className="text-white font-semibold text-[13px]">Support Chat</p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-white/55 text-[10px]">We reply immediately</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/55 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {messages.length === 0 && (
                <div className="text-center py-6 space-y-2">
                  <div className="w-10 h-10 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto">
                    <MessageCircle size={18} className="text-brand-gold" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-[13px]">Hello!</p>
                    <p className="text-white/55 text-[12px] mt-1">Welcome to Prestige Realtors. How can we help you?</p>
                  </div>
                </div>
              )}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed ${
                      m.sender === "user"
                        ? "bg-brand-gold text-brand-dark rounded-br-md"
                        : "bg-white/[0.06] text-white rounded-bl-md"
                    }`}
                  >
                    {m.sender === "admin" && (
                      <p className="text-brand-gold text-[10px] font-semibold mb-0.5">Support Agent</p>
                    )}
                    {m.text && <p className="break-words">{m.text}</p>}
                    {m.attachment && (
                      m.attachment.type.startsWith("image/") ? (
                        <a href={m.attachment.data} download={m.attachment.name} target="_blank" rel="noopener noreferrer">
                          <img src={m.attachment.data} alt={m.attachment.name} className="max-w-[180px] rounded-lg mt-1.5 cursor-pointer hover:opacity-90 transition-opacity" />
                        </a>
                      ) : (
                        <a
                          href={m.attachment.data}
                          download={m.attachment.name}
                          className="flex items-center gap-2 mt-1.5 bg-white/[0.08] hover:bg-white/[0.12] rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer"
                        >
                          <FileText size={12} className="text-brand-gold shrink-0" />
                          <span className="text-[10px] truncate flex-1">{m.attachment.name}</span>
                          <span className="text-[9px] text-brand-gold shrink-0">Download</span>
                        </a>
                      )
                    )}
                    <p className={`text-[9px] mt-1 ${m.sender === "user" ? "text-brand-dark/50" : "text-white/40"}`}>
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/[0.06] bg-brand-card">
              {attachment && (
                <div className="flex items-center gap-2 mb-2 bg-white/[0.04] rounded-lg px-2.5 py-1.5">
                  {attachment.type.startsWith("image/") ? <ImageIcon size={12} className="text-brand-gold shrink-0" /> : <FileText size={12} className="text-brand-gold shrink-0" />}
                  <span className="text-white/70 text-[10px] truncate flex-1">{attachment.name}</span>
                  <button onClick={() => setAttachment(null)} className="text-white/40 hover:text-white">
                    <X size={12} />
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/55 hover:text-white hover:border-white/[0.15] transition-all shrink-0"
                >
                  <Paperclip size={14} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  className="flex-1 min-w-0 bg-white/[0.03] border border-white/[0.08] rounded-lg px-3.5 py-2 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/30 transition-colors"
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim() && !attachment}
                  className="w-9 h-9 rounded-lg bg-brand-gold flex items-center justify-center text-brand-dark hover:bg-brand-gold-light transition-colors disabled:opacity-40 shrink-0"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
