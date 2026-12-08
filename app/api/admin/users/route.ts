import { NextResponse } from "next/server";
import { hashPassword, mapUserRow, requireAdmin, USER_PUBLIC_COLS } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

const EDIT_USER_COLS =
  `${USER_PUBLIC_COLS}, last_deposit, daily_return, pending_deposit, last_withdrawal, pending_withdrawal`;

const TOPUP_COLS = new Set([
  "balance",
  "crypto_balance",
  "total_deposit",
  "total_withdrawal",
  "total_profit",
  "bonus",
  "referral_bonus",
]);

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (id) {
    const { data } = await supabaseServer
      .from("users")
      .select(EDIT_USER_COLS)
      .eq("id", id)
      .maybeSingle();

    if (!data) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const row = data as Record<string, unknown>;
    return NextResponse.json({
      user: {
        ...mapUserRow(row),
        lastDeposit: Number(row.last_deposit) || 0,
        dailyReturn: Number(row.daily_return) || 0,
        pendingDeposit: Number(row.pending_deposit) || 0,
        lastWithdrawal: Number(row.last_withdrawal) || 0,
        pendingWithdrawal: Number(row.pending_withdrawal) || 0,
      },
    });
  }

  const { data } = await supabaseServer
    .from("users")
    .select(USER_PUBLIC_COLS)
    .order("created_at", { ascending: false });

  return NextResponse.json({
    users: (data || []).map((u) => mapUserRow(u as Record<string, unknown>)),
  });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) {
      return NextResponse.json({ error: "Missing user id" }, { status: 400 });
    }

    if (body.action === "topup") {
      const col = typeof body.column === "string" ? body.column : "";
      const amount = Number(body.amount);
      if (!TOPUP_COLS.has(col) || !Number.isFinite(amount)) {
        return NextResponse.json({ error: "Invalid topup request" }, { status: 400 });
      }

      const { data: userRow } = await supabaseServer
        .from("users")
        .select("balance, crypto_balance, total_deposit, total_withdrawal, total_profit, bonus, referral_bonus")
        .eq("id", id)
        .single();

      if (!userRow) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const currentVal = Number((userRow as Record<string, unknown>)[col]) || 0;
      const { data: updated, error } = await supabaseServer
        .from("users")
        .update({ [col]: currentVal + amount })
        .eq("id", id)
        .select(USER_PUBLIC_COLS)
        .single();

      if (error || !updated) {
        return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
      }
      return NextResponse.json({ user: mapUserRow(updated as Record<string, unknown>) });
    }

    // General user details / deposit / withdrawal field updates
    const updates: Record<string, unknown> = {};
    const u = body.updates || {};
    if (typeof u.first_name === "string") updates.first_name = u.first_name;
    if (typeof u.last_name === "string") updates.last_name = u.last_name;
    if (typeof u.email === "string") updates.email = u.email.trim().toLowerCase();
    if (typeof u.username === "string") updates.username = u.username;
    if (typeof u.phone === "string") updates.phone = u.phone;
    if (typeof u.country === "string") updates.country = u.country;
    if (typeof u.account_type === "string") updates.account_type = u.account_type;
    if (typeof u.nationality === "string") updates.nationality = u.nationality;
    if (typeof u.password === "string" && u.password.trim()) {
      updates.password = hashPassword(u.password.trim());
    }
    for (const numKey of [
      "balance",
      "total_deposit",
      "last_deposit",
      "daily_return",
      "total_profit",
      "pending_deposit",
      "total_withdrawal",
      "last_withdrawal",
      "pending_withdrawal",
    ]) {
      if (u[numKey] !== undefined) {
        updates[numKey] = Number(u[numKey]) || 0;
      }
    }

    const { data: updated, error } = await supabaseServer
      .from("users")
      .update(updates)
      .eq("id", id)
      .select(EDIT_USER_COLS)
      .single();

    if (error || !updated) {
      return NextResponse.json({ error: "Failed to save changes" }, { status: 500 });
    }

    const row = updated as Record<string, unknown>;
    return NextResponse.json({
      user: {
        ...mapUserRow(row),
        lastDeposit: Number(row.last_deposit) || 0,
        dailyReturn: Number(row.daily_return) || 0,
        pendingDeposit: Number(row.pending_deposit) || 0,
        lastWithdrawal: Number(row.last_withdrawal) || 0,
        pendingWithdrawal: Number(row.pending_withdrawal) || 0,
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Missing user id" }, { status: 400 });
  }

  const { error } = await supabaseServer
    .from("users")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
