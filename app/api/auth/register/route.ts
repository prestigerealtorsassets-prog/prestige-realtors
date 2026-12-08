import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";
import {
  attachSessionCookie,
  hashPassword,
  mapUserRow,
  USER_PUBLIC_COLS,
} from "@/lib/auth-server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const referredBy = typeof body.referredBy === "string" ? body.referredBy.trim() : "";
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const country = typeof body.country === "string" ? body.country.trim() : "";
    const accountType = typeof body.accountType === "string" ? body.accountType.trim() : "personal";

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ error: "Please fill in all required fields" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const { data: existing } = await supabaseServer
      .from("users")
      .select("id")
      .ilike("email", email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const insertData: Record<string, unknown> = {
      first_name: firstName,
      last_name: lastName,
      email,
      password: hashPassword(password),
      role: "user",
      balance: 0,
      crypto_balance: 0,
      total_deposit: 0,
      total_withdrawal: 0,
      total_profit: 0,
      bonus: 0,
      referral_bonus: 0,
      username,
      phone,
      country,
      account_type: accountType,
    };

    if (referredBy && UUID_RE.test(referredBy)) {
      const { data: referrer } = await supabaseServer
        .from("users")
        .select("id")
        .eq("id", referredBy)
        .maybeSingle();
      if (referrer) {
        insertData.referred_by = referredBy;
        await supabaseServer.rpc("increment_referral_count", { referrer_id: referredBy });
      }
    }

    const { data: newUser, error } = await supabaseServer
      .from("users")
      .insert(insertData)
      .select(USER_PUBLIC_COLS)
      .single();

    if (error || !newUser) {
      return NextResponse.json({ error: "Registration failed" }, { status: 500 });
    }

    const user = mapUserRow(newUser as Record<string, unknown>);
    const res = NextResponse.json({ user });
    return attachSessionCookie(res, user.id, user.role);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
