import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const [{ count }, { data: deposits }, { data: withdrawals }] = await Promise.all([
    supabaseServer
      .from("plans")
      .select("*", { count: "exact", head: true })
      .eq("user_id", auth.user.id)
      .eq("status", "active"),
    supabaseServer
      .from("deposits")
      .select("id, amount, method, status, created_at")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabaseServer
      .from("withdrawals")
      .select("id, amount, method, status, created_at")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const recentTxs = [
    ...(deposits || []).map((d) => ({
      id: d.id as string,
      type: "Deposit",
      amount: Number(d.amount),
      method: d.method as string,
      status: d.status as string,
      date: d.created_at as string,
    })),
    ...(withdrawals || []).map((w) => ({
      id: w.id as string,
      type: "Withdrawal",
      amount: Number(w.amount),
      method: w.method as string,
      status: w.status as string,
      date: w.created_at as string,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return NextResponse.json({ activePlans: count || 0, recentTxs });
}
