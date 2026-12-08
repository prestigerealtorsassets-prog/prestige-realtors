import { NextResponse } from "next/server";
import { requireAuth, clearSessionCookie } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function DELETE() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { user } = auth;

  const { error } = await supabaseServer.from("users").delete().eq("id", user.id);
  if (error) {
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true });
  return clearSessionCookie(res);
}
