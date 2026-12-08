import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { count } = await supabaseServer
    .from("users")
    .select("id", { count: "exact", head: true })
    .eq("referred_by", auth.user.id);

  return NextResponse.json({ referralCount: count || 0 });
}
