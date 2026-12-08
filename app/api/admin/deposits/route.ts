import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer
    .from("deposits")
    .select("*")
    .order("created_at", { ascending: false });

  return NextResponse.json({ deposits: data || [] });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : "";
    const action = body.action === "approved" || body.action === "rejected" ? body.action : null;
    if (!id || !action) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    // Only transition from pending -> approved/rejected once
    const { data: deposit } = await supabaseServer
      .from("deposits")
      .update({ status: action })
      .eq("id", id)
      .eq("status", "pending")
      .select("*")
      .maybeSingle();

    if (!deposit) {
      return NextResponse.json({ error: "Deposit not found or already processed" }, { status: 409 });
    }

    if (action === "approved") {
      const isCrypto = ["Bitcoin", "Ethereum", "USDT"].includes(deposit.method as string);
      const field = isCrypto ? "crypto_balance" : "balance";
      const { data: userData } = await supabaseServer
        .from("users")
        .select("balance, crypto_balance, total_deposit")
        .eq("id", deposit.user_id as string)
        .single();

      if (userData) {
        const row = userData as Record<string, unknown>;
        const amount = Number(deposit.amount) || 0;
        await supabaseServer
          .from("users")
          .update({
            [field]: (Number(row[field]) || 0) + amount,
            total_deposit: (Number(row.total_deposit) || 0) + amount,
          })
          .eq("id", deposit.user_id as string);
      }
    }

    return NextResponse.json({ ok: true, deposit });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
