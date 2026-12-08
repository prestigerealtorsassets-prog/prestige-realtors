import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [{ data: loans }, { data: joints }] = await Promise.all([
    supabaseServer.from("loans").select("*").order("created_at", { ascending: false }),
    supabaseServer.from("joint_accounts").select("*").order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({ loans: loans || [], joints: joints || [] });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const type = body.type === "joint" ? "joint_accounts" : "loans";
    const id = typeof body.id === "string" ? body.id : "";
    const status = body.status === "approved" || body.status === "rejected" ? body.status : null;

    if (!id || !status) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { error } = await supabaseServer.from(type).update({ status }).eq("id", id);
    if (error) {
      return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
