import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";
import {
  attachSessionCookie,
  hashPassword,
  mapUserRow,
  verifyPassword,
} from "@/lib/auth-server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const { data, error } = await supabaseServer
      .from("users")
      .select("*")
      .ilike("email", email)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const row = data as Record<string, unknown>;
    const { valid, needsUpgrade } = verifyPassword(password, String(row.password || ""));
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    if (needsUpgrade) {
      await supabaseServer
        .from("users")
        .update({ password: hashPassword(password) })
        .eq("id", row.id as string);
    }

    const user = mapUserRow(row);
    const res = NextResponse.json({ user });
    return attachSessionCookie(res, user.id, user.role);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
