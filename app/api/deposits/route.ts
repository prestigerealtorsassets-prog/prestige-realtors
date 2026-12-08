import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

const METHOD_LABELS: Record<string, string> = {
  bitcoin: "Bitcoin",
  ethereum: "Ethereum",
  usdt: "USDT",
  transfer: "Bank Transfer",
};

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer.from("settings").select("wallets").eq("id", 1).single();
  const wallets = (data?.wallets as Record<string, string>) || {};
  return NextResponse.json({ wallets });
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const amount = Number(body.amount);
    const methodId = typeof body.method === "string" ? body.method : "";
    const methodLabel = METHOD_LABELS[methodId];

    if (!Number.isFinite(amount) || amount < 50) {
      return NextResponse.json({ error: "Minimum deposit is $50" }, { status: 400 });
    }
    if (!methodLabel) {
      return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
    }

    const { data: settings } = await supabaseServer.from("settings").select("wallets").eq("id", 1).single();
    const wallets = (settings?.wallets as Record<string, string>) || {};

    const { error } = await supabaseServer.from("deposits").insert({
      user_id: auth.user.id,
      user_name: `${auth.user.firstName} ${auth.user.lastName}`,
      user_email: auth.user.email,
      amount,
      method: methodLabel,
      wallet: wallets[methodId] || "",
      status: "pending",
    });

    if (error) {
      return NextResponse.json({ error: "Failed to submit deposit" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
