import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer
    .from("withdrawals")
    .select("*")
    .order("created_at", { ascending: false });

  return NextResponse.json({ withdrawals: data || [] });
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

    const { data: w } = await supabaseServer
      .from("withdrawals")
      .update({ status: action })
      .eq("id", id)
      .eq("status", "pending")
      .select("*")
      .maybeSingle();

    if (!w) {
      return NextResponse.json({ error: "Withdrawal not found or already processed" }, { status: 409 });
    }

    const amount = Number(w.amount) || 0;
    if (action === "approved") {
      const { data: u } = await supabaseServer
        .from("users")
        .select("total_withdrawal")
        .eq("id", w.user_id as string)
        .single();
      if (u) {
        await supabaseServer
          .from("users")
          .update({ total_withdrawal: (Number(u.total_withdrawal) || 0) + amount })
          .eq("id", w.user_id as string);
      }
    } else {
      const field = w.balance_type === "crypto" ? "crypto_balance" : "balance";
      const { data: u } = await supabaseServer
        .from("users")
        .select("balance, crypto_balance")
        .eq("id", w.user_id as string)
        .single();
      if (u) {
        await supabaseServer
          .from("users")
          .update({ [field]: (Number((u as Record<string, unknown>)[field]) || 0) + amount })
          .eq("id", w.user_id as string);
      }
    }

    return NextResponse.json({ ok: true, withdrawal: w });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
