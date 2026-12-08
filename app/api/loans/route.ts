import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const amount = Number(body.amount);
    const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "investment";
    const period = typeof body.period === "string" ? body.period.trim() : "3";
    const reason = typeof body.reason === "string" ? body.reason.trim() : "";

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Enter a valid loan amount" }, { status: 400 });
    }
    if (!reason) {
      return NextResponse.json({ error: "Please provide a reason" }, { status: 400 });
    }

    const { error } = await supabaseServer.from("loans").insert({
      user_id: auth.user.id,
      user_name: `${auth.user.firstName} ${auth.user.lastName}`,
      user_email: auth.user.email,
      amount,
      purpose,
      period: `${period} Months`,
      reason,
      status: "pending",
    });

    if (error) {
      return NextResponse.json({ error: "Failed to submit loan request" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
