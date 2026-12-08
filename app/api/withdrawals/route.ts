import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

const METHODS: Record<string, { balanceType: "fiat" | "crypto"; min: number }> = {
  Bitcoin: { balanceType: "crypto", min: 100 },
  Ethereum: { balanceType: "crypto", min: 100 },
  USDT: { balanceType: "crypto", min: 100 },
  "Bank Transfer": { balanceType: "fiat", min: 100 },
};

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const amount = Number(body.amount);
    const method = typeof body.method === "string" ? body.method : "";
    const wallet = typeof body.wallet === "string" ? body.wallet.trim() : "";

    const cfg = METHODS[method];
    if (!cfg) {
      return NextResponse.json({ error: "Invalid withdrawal method" }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount < cfg.min) {
      return NextResponse.json({ error: `Minimum withdrawal is $${cfg.min}` }, { status: 400 });
    }
    if (!wallet) {
      return NextResponse.json({ error: "Enter your wallet address" }, { status: 400 });
    }

    const field = cfg.balanceType === "crypto" ? "crypto_balance" : "balance";
    const { data: userRow } = await supabaseServer
      .from("users")
      .select("balance, crypto_balance")
      .eq("id", auth.user.id)
      .single();

    if (!userRow) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const currentBal = Number((userRow as Record<string, unknown>)[field]) || 0;
    if (amount > currentBal) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    // Optimistic atomic deduction: ensures concurrent requests cannot double-spend
    const { data: deducted, error: dedErr } = await supabaseServer
      .from("users")
      .update({ [field]: currentBal - amount })
      .eq("id", auth.user.id)
      .gte(field, amount)
      .select("id")
      .maybeSingle();

    if (dedErr || !deducted) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 409 });
    }

    const { error: insErr } = await supabaseServer.from("withdrawals").insert({
      user_id: auth.user.id,
      user_name: `${auth.user.firstName} ${auth.user.lastName}`,
      user_email: auth.user.email,
      amount,
      method,
      balance_type: cfg.balanceType,
      wallet_address: wallet,
      status: "pending",
    });

    if (insErr) {
      // Rollback balance on insert failure
      await supabaseServer.from("users").update({ [field]: currentBal }).eq("id", auth.user.id);
      return NextResponse.json({ error: "Failed to submit withdrawal" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
