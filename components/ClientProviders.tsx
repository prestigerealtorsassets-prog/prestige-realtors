"use client";
import { type ReactNode } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { LocaleProvider } from "@/contexts/LocaleContext";
import { ToastProvider } from "@/components/ui/Toast";
import ChatWidget from "@/components/ChatWidget";

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <AuthProvider>
        <ToastProvider>
          {children}
          <ChatWidget />
        </ToastProvider>
      </AuthProvider>
    </LocaleProvider>
  );
}
