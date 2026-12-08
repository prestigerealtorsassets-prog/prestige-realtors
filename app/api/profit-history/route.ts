import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer
    .from("profit_history")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ entries: data || [] });
}
