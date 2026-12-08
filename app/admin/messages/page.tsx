"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Send, MessageCircle, ArrowLeft, Paperclip, X, FileText, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import type { ChatMessage } from "@/components/ChatWidget";

interface Conversation {
  userId: string;
  userName: string;
  userEmail: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: ChatMessage[];
}

export default function AdminMessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [attachment, setAttachment] = useState<{ name: string; data: string; type: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadConversations = async () => {
    const res = await fetch("/api/admin/messages", { cache: "no-store" });
    if (!res.ok) return;
    const { messages: msgRows, users: userRows } = await res.json();

    const allMessages: ChatMessage[] = (msgRows || []).map((m: Record<string, unknown>) => ({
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

    const userMap = new Map<string, { firstName: string; lastName: string; email: string }>();
    (userRows || []).forEach((u: Record<string, unknown>) => {
      userMap.set(u.id as string, {
        firstName: u.first_name as string,
        lastName: u.last_name as string,
        email: u.email as string,
      });
    });

    const convMap = new Map<string, ChatMessage[]>();
    allMessages.forEach((m) => {
      const existing = convMap.get(m.conversationId) || [];
      existing.push(m);
      convMap.set(m.conversationId, existing);
    });

    const convList: Conversation[] = [];
    convMap.forEach((msgs, cId) => {
      const u = userMap.get(cId);
      const sorted = msgs.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const last = sorted[sorted.length - 1];
      const lastSeen = localStorage.getItem(`pra_admin_chat_seen_${cId}`) || "0";
      const unread = sorted.filter((m) => m.sender === "user" && m.createdAt > lastSeen).length;

      convList.push({
        userId: cId,
        userName: u ? `${u.firstName} ${u.lastName}` : (cId.startsWith("visitor-") ? "Visitor" : "Unknown User"),
        userEmail: u?.email || (cId.startsWith("visitor-") ? "Anonymous" : ""),
        lastMessage: last.text || last.attachment?.name || "",
        lastTime: last.createdAt,
        unread,
        messages: sorted,
      });
    });

    convList.sort((a, b) => b.lastTime.localeCompare(a.lastTime));
    setConversations(convList);
  };

  useEffect(() => {
    loadConversations();
    intervalRef.current = setInterval(loadConversations, 2000);
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (selected && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [selected, conversations]);

  useEffect(() => {
    if (selected) {
      localStorage.setItem(`pra_admin_chat_seen_${selected}`, new Date().toISOString());
    }
  }, [selected]);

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
    if ((!reply.trim() && !attachment) || !selected || !user) return;

    const res = await fetch("/api/admin/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: selected, text: reply.trim(), attachment }),
    });
    if (!res.ok) return;

    setReply("");
    setAttachment(null);
    loadConversations();
  };

  const activeConv = conversations.find((c) => c.userId === selected);
  const totalUnread = conversations.reduce((sum, c) => sum + c.unread, 0);

  const renderAttachment = (msg: ChatMessage & { attachment?: { name: string; data: string; type: string } }) => {
    if (!msg.attachment) return null;
    const isImage = msg.attachment.type.startsWith("image/");
    if (isImage) {
      return (
        <a href={msg.attachment.data} download={msg.attachment.name} target="_blank" rel="noopener noreferrer">
          <img src={msg.attachment.data} alt={msg.attachment.name} className="max-w-[200px] rounded-lg mt-1.5 cursor-pointer hover:opacity-90 transition-opacity" />
        </a>
      );
    }
    return (
      <a
        href={msg.attachment.data}
        download={msg.attachment.name}
        className="flex items-center gap-2 mt-1.5 bg-white/[0.06] hover:bg-white/[0.1] rounded-lg px-3 py-2 transition-colors cursor-pointer"
      >
        <FileText size={14} className="text-brand-gold shrink-0" />
        <span className="text-[11px] text-white/70 truncate flex-1">{msg.attachment.name}</span>
        <span className="text-[10px] text-brand-gold shrink-0">Download</span>
      </a>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-white text-lg font-semibold">Messages</h2>
        <p className="text-white/60 text-[13px] mt-1">
          Respond to user support messages
          {totalUnread > 0 && <span className="text-yellow-400 ml-2">· {totalUnread} unread</span>}
        </p>
      </div>

      <div className="grid lg:grid-cols-[280px_minmax(0,1fr)] gap-4 h-[calc(100dvh-150px)] lg:h-[calc(100dvh-200px)] min-h-[380px]">
        {/* Conversation list */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden flex flex-col min-w-0 ${
            selected ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="px-4 py-3 border-b border-white/[0.06]">
            <h3 className="text-white font-semibold text-[13px]">Conversations</h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="text-center py-10">
                <MessageCircle size={18} className="text-white/40 mx-auto mb-2" />
                <p className="text-white/55 text-[12px]">No messages yet</p>
              </div>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.userId}
                  onClick={() => setSelected(c.userId)}
                  className={`w-full px-4 py-3 text-left border-b border-white/[0.03] transition-colors ${
                    selected === c.userId ? "bg-brand-gold/[0.06]" : "hover:bg-white/[0.02]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[9px] shrink-0">
                      {c.userName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-white text-[12px] font-medium truncate">{c.userName}</p>
                        {c.unread > 0 && (
                          <span className="w-4 h-4 rounded-full bg-brand-gold text-brand-dark text-[9px] font-bold flex items-center justify-center shrink-0 ml-1">
                            {c.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-white/55 text-[11px] truncate">{c.lastMessage}</p>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </motion.div>

        {/* Chat area */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`bg-brand-card rounded-xl border border-white/[0.06] overflow-hidden flex flex-col min-w-0 ${
            !selected ? "hidden lg:flex" : "flex"
          }`}
        >
          {activeConv ? (
            <>
              <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-3">
                <button
                  className="lg:hidden text-white/60 hover:text-white"
                  onClick={() => setSelected(null)}
                >
                  <ArrowLeft size={16} />
                </button>
                <div className="w-8 h-8 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold font-bold text-[9px] shrink-0">
                  {activeConv.userName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="text-white font-semibold text-[13px] truncate">{activeConv.userName}</p>
                  <p className="text-white/55 text-[11px] truncate">{activeConv.userEmail}</p>
                </div>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeConv.messages.map((m) => (
                  <div key={m.id} className={`flex ${m.sender === "admin" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed ${
                        m.sender === "admin"
                          ? "bg-brand-gold text-brand-dark rounded-br-md"
                          : "bg-white/[0.06] text-white rounded-bl-md"
                      }`}
                    >
                      {m.sender === "user" && (
                        <p className="text-brand-gold text-[10px] font-semibold mb-0.5">{m.senderName}</p>
                      )}
                      {m.text && <p className="break-words">{m.text}</p>}
                      {renderAttachment(m as ChatMessage & { attachment?: { name: string; data: string; type: string } })}
                      <p className={`text-[9px] mt-1 ${m.sender === "admin" ? "text-brand-dark/50" : "text-white/40"}`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 border-t border-white/[0.06]">
                {attachment && (
                  <div className="flex items-center gap-2 mb-2 bg-white/[0.04] rounded-lg px-3 py-2">
                    {attachment.type.startsWith("image/") ? <ImageIcon size={14} className="text-brand-gold shrink-0" /> : <FileText size={14} className="text-brand-gold shrink-0" />}
                    <span className="text-white/70 text-[11px] truncate flex-1">{attachment.name}</span>
                    <button onClick={() => setAttachment(null)} className="text-white/40 hover:text-white">
                      <X size={14} />
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/55 hover:text-white hover:border-white/[0.15] transition-all shrink-0"
                  >
                    <Paperclip size={15} />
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
                    placeholder="Type your reply..."
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    className="flex-1 min-w-0 bg-white/[0.03] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-white text-[13px] placeholder-white/40 outline-none focus:border-brand-gold/40 transition-colors"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!reply.trim() && !attachment}
                    className="px-4 py-2.5 rounded-lg bg-brand-gold text-brand-dark font-semibold text-[13px] hover:bg-brand-gold-light transition-colors flex items-center gap-1.5 disabled:opacity-40 shrink-0"
                  >
                    <Send size={14} />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle size={28} className="text-white/30 mx-auto mb-3" />
                <p className="text-white/55 text-[13px] font-medium">Select a conversation</p>
                <p className="text-white/40 text-[12px] mt-1">Pick a user to start responding</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
