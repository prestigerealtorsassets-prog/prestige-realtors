import { NextResponse } from "next/server";
import { mapUserRow, requireAdmin, USER_PUBLIC_COLS } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [
    { data: users },
    { data: deposits },
    { data: withdrawals },
    { data: plans },
    { data: loans },
    { data: joints },
  ] = await Promise.all([
    supabaseServer
      .from("users")
      .select(USER_PUBLIC_COLS)
      .order("created_at", { ascending: false }),
    supabaseServer.from("deposits").select("*").order("created_at", { ascending: false }),
    supabaseServer.from("withdrawals").select("status, amount"),
    supabaseServer.from("plans").select("status"),
    supabaseServer.from("loans").select("status"),
    supabaseServer.from("joint_accounts").select("status"),
  ]);

  const regularUsers = (users || []).map((u) => mapUserRow(u as Record<string, unknown>));
  const mappedDeposits = (deposits || []).map((d: Record<string, unknown>) => ({
    id: d.id as string,
    userId: d.user_id as string,
    userName: d.user_name as string,
    userEmail: d.user_email as string,
    amount: Number(d.amount) || 0,
    method: d.method as string,
    status: d.status as "pending" | "approved" | "rejected",
    createdAt: d.created_at as string,
  }));

  const withs = (withdrawals || []) as { status: string; amount: number }[];
  const planRows = (plans || []) as { status: string }[];
  const loanRows = (loans || []) as { status: string }[];
  const jointRows = (joints || []) as { status: string }[];

  return NextResponse.json({
    totalUsers: regularUsers.length,
    pendingDeposits: mappedDeposits.filter((d) => d.status === "pending").length,
    pendingWithdrawals: withs.filter((w) => w.status === "pending").length,
    totalDeposited: mappedDeposits
      .filter((d) => d.status === "approved")
      .reduce((sum, d) => sum + d.amount, 0),
    totalWithdrawn: withs
      .filter((w) => w.status === "approved")
      .reduce((sum, w) => sum + Number(w.amount), 0),
    activePlans: planRows.filter((p) => p.status === "active").length,
    pendingLoans: [...loanRows, ...jointRows].filter((l) => l.status === "pending").length,
    recentDeposits: mappedDeposits.slice(0, 5),
    recentUsers: regularUsers.slice(0, 5),
  });
}
