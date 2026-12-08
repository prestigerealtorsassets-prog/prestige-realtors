import { NextResponse } from "next/server";
import { requireAuth, mapUserRow, USER_PUBLIC_COLS } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function PATCH(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.firstName === "string" && body.firstName.trim()) updates.first_name = body.firstName.trim();
    if (typeof body.lastName === "string" && body.lastName.trim()) updates.last_name = body.lastName.trim();
    if (typeof body.username === "string") updates.username = body.username.trim();
    if (typeof body.phone === "string") updates.phone = body.phone.trim();
    if (typeof body.country === "string") updates.country = body.country.trim();
    if (typeof body.accountType === "string") updates.account_type = body.accountType.trim();
    if (typeof body.nationality === "string") updates.nationality = body.nationality.trim();

    const { data, error } = await supabaseServer
      .from("users")
      .update(updates)
      .eq("id", auth.user.id)
      .select(USER_PUBLIC_COLS)
      .single();

    if (error || !data) return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });

    return NextResponse.json({ user: mapUserRow(data as Record<string, unknown>) });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
