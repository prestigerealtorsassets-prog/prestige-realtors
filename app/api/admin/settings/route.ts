import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

const defaultWallets: Record<string, string> = {
  bitcoin: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  ethereum: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
  usdt: "TJYRzPxQrKFLBN5y7c8vVDqpN3fHgTr8xN",
};

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer.from("settings").select("wallets").eq("id", 1).single();
  return NextResponse.json({
    wallets: { ...defaultWallets, ...((data?.wallets as Record<string, string>) || {}) },
  });
}

export async function PUT(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const wallets = body.wallets;
    if (!wallets || typeof wallets !== "object") {
      return NextResponse.json({ error: "Invalid wallets payload" }, { status: 400 });
    }

    const { error } = await supabaseServer
      .from("settings")
      .upsert({ id: 1, wallets, updated_at: new Date().toISOString() });

    if (error) {
      return NextResponse.json({ error: "Failed to update wallet addresses" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
