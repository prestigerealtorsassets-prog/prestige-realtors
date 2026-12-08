import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const partner = typeof body.partner === "string" ? body.partner.trim() : "";
    const accountName = typeof body.accountName === "string" ? body.accountName.trim() : "";

    if (!partner) {
      return NextResponse.json({ error: "Enter partner email or username" }, { status: 400 });
    }
    if (!accountName) {
      return NextResponse.json({ error: "Enter an account name" }, { status: 400 });
    }

    const { error } = await supabaseServer.from("joint_accounts").insert({
      user_id: auth.user.id,
      user_name: `${auth.user.firstName} ${auth.user.lastName}`,
      user_email: auth.user.email,
      partner_identifier: partner,
      account_name: accountName,
      status: "pending",
    });

    if (error) {
      return NextResponse.json({ error: "Failed to submit joint account request" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
