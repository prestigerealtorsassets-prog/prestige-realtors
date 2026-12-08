import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

const COIN_IDS: Record<string, string> = {
  "BTC/USD": "bitcoin",
  "ETH/USD": "ethereum",
  "XRP/USD": "ripple",
  "SOL/USD": "solana",
  "ADA/USD": "cardano",
  "BNB/USD": "binancecoin",
  "DOGE/USD": "dogecoin",
  "AVAX/USD": "avalanche-2",
};

async function getLivePrice(pair: string): Promise<number | null> {
  const id = COIN_IDS[pair];
  if (!id) return null;
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return Number(json[id]?.usd) || null;
  } catch {
    return null;
  }
}

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer
    .from("spot_trades")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return NextResponse.json({ trades: data || [] });
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const pair = typeof body.pair === "string" ? body.pair : "";
    const side = body.side === "sell" ? "sell" : "buy";
    const amount = Number(body.amount);

    const price = await getLivePrice(pair);
    if (!price) {
      return NextResponse.json({ error: "Invalid trading pair or price unavailable" }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Enter a valid amount" }, { status: 400 });
    }

    const total = amount * price;

    const { data: userData } = await supabaseServer
      .from("users")
      .select("balance, crypto_balance")
      .eq("id", auth.user.id)
      .single();

    if (!userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const curBal = Number(userData.balance) || 0;
    const curCrypto = Number(userData.crypto_balance) || 0;

    if (side === "buy") {
      if (total > curBal) {
        return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
      }
      const { data: updated, error: uErr } = await supabaseServer
        .from("users")
        .update({ balance: curBal - total, crypto_balance: curCrypto + total })
        .eq("id", auth.user.id)
        .gte("balance", total)
        .select("id")
        .maybeSingle();

      if (uErr || !updated) {
        return NextResponse.json({ error: "Insufficient balance" }, { status: 409 });
      }
    } else {
      if (amount > curCrypto) {
        return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
      }
      const { data: updated, error: uErr } = await supabaseServer
        .from("users")
        .update({ crypto_balance: curCrypto - amount, balance: curBal + amount })
        .eq("id", auth.user.id)
        .gte("crypto_balance", amount)
        .select("id")
        .maybeSingle();

      if (uErr || !updated) {
        return NextResponse.json({ error: "Insufficient balance" }, { status: 409 });
      }
    }

    const { error: tErr } = await supabaseServer.from("spot_trades").insert({
      user_id: auth.user.id,
      symbol: pair,
      side,
      amount,
      price,
      total,
    });

    if (tErr) {
      await supabaseServer
        .from("users")
        .update({ balance: curBal, crypto_balance: curCrypto })
        .eq("id", auth.user.id);
      return NextResponse.json({ error: "Trade failed" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, price });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
