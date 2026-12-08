import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const email = (searchParams.get("email") || "").trim();
  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const { data } = await supabaseServer
    .from("users")
    .select("id, first_name, last_name, email")
    .ilike("email", email)
    .neq("role", "admin")
    .neq("id", auth.user.id)
    .maybeSingle();

  if (!data) {
    return NextResponse.json({ user: null }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: data.id as string,
      firstName: data.first_name as string,
      lastName: data.last_name as string,
      email: data.email as string,
    },
  });
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const recipientId = typeof body.recipientId === "string" ? body.recipientId.trim() : "";
    const amount = Number(body.amount);
    const from = body.from === "crypto" ? "crypto" : "balance";
    const note = typeof body.note === "string" ? body.note.trim() : "";

    if (!recipientId || recipientId === auth.user.id) {
      return NextResponse.json({ error: "Invalid recipient" }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Enter a valid amount" }, { status: 400 });
    }

    const field = from === "balance" ? "balance" : "crypto_balance";
    const [{ data: senderRow }, { data: recipRow }] = await Promise.all([
      supabaseServer.from("users").select("balance, crypto_balance").eq("id", auth.user.id).single(),
      supabaseServer
        .from("users")
        .select("id, first_name, last_name, role, balance, crypto_balance")
        .eq("id", recipientId)
        .neq("role", "admin")
        .maybeSingle(),
    ]);

    if (!senderRow || !recipRow) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }

    const senderBal = Number((senderRow as Record<string, unknown>)[field]) || 0;
    const recipBal = Number((recipRow as Record<string, unknown>)[field]) || 0;

    if (amount > senderBal) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const { data: deducted, error: dedErr } = await supabaseServer
      .from("users")
      .update({ [field]: senderBal - amount })
      .eq("id", auth.user.id)
      .gte(field, amount)
      .select("id")
      .maybeSingle();

    if (dedErr || !deducted) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 409 });
    }

    const [{ error: e2 }, { error: e3 }] = await Promise.all([
      supabaseServer.from("users").update({ [field]: recipBal + amount }).eq("id", recipientId),
      supabaseServer.from("transfers").insert({
        sender_id: auth.user.id,
        sender_name: `${auth.user.firstName} ${auth.user.lastName}`,
        recipient_id: recipientId,
        recipient_name: `${recipRow.first_name} ${recipRow.last_name}`,
        amount,
        from_type: from,
        note,
      }),
    ]);

    if (e2 || e3) {
      await supabaseServer.from("users").update({ [field]: senderBal }).eq("id", auth.user.id);
      return NextResponse.json({ error: "Transfer failed" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
