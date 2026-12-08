import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const [{ data: deps }, { data: withs }, { data: trans }] = await Promise.all([
    supabaseServer.from("deposits").select("*").eq("user_id", auth.user.id),
    supabaseServer.from("withdrawals").select("*").eq("user_id", auth.user.id),
    supabaseServer
      .from("transfers")
      .select("*")
      .or(`sender_id.eq.${auth.user.id},recipient_id.eq.${auth.user.id}`),
  ]);

  const txs = [
    ...(deps || []).map((d: Record<string, unknown>) => ({
      id: d.id as string,
      type: "Deposit" as const,
      amount: Number(d.amount) || 0,
      method: d.method as string,
      status: d.status as string,
      date: d.created_at as string,
    })),
    ...(withs || []).map((w: Record<string, unknown>) => ({
      id: w.id as string,
      type: "Withdrawal" as const,
      amount: Number(w.amount) || 0,
      method: w.method as string,
      status: w.status as string,
      date: w.created_at as string,
    })),
    ...(trans || []).map((t: Record<string, unknown>) => ({
      id: t.id as string,
      type: "Transfer" as const,
      amount: Number(t.amount) || 0,
      method:
        t.sender_id === auth.user.id
          ? `To ${t.recipient_name}`
          : `From ${t.sender_name}`,
      status: "approved",
      date: t.created_at as string,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return NextResponse.json({ txs });
}
