import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const { error } = await supabaseServer.from("settings").select("id").limit(1);
  if (error) {
    return NextResponse.json({ ok: false, error: "Database unreachable" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, timestamp: new Date().toISOString() });
}
