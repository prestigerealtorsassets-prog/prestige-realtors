import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [{ data: msgRows }, { data: userRows }] = await Promise.all([
    supabaseServer.from("chat_messages").select("*").order("created_at", { ascending: true }),
    supabaseServer.from("users").select("id, first_name, last_name, email"),
  ]);

  return NextResponse.json({
    messages: msgRows || [],
    users: userRows || [],
  });
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const conversationId = typeof body.conversationId === "string" ? body.conversationId : "";
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const attachment = body.attachment as { name?: string; data?: string; type?: string } | null;

    if (!conversationId || (!text && !attachment?.data)) {
      return NextResponse.json({ error: "Message or attachment required" }, { status: 400 });
    }
    if (attachment?.data && attachment.data.length > 7_500_000) {
      return NextResponse.json({ error: "Attachment exceeds 5 MB limit" }, { status: 413 });
    }

    const { error } = await supabaseServer.from("chat_messages").insert({
      conversation_id: conversationId,
      user_id: auth.user.id,
      sender: "admin",
      sender_name: "Support Agent",
      text,
      attachment_name: attachment?.name || "",
      attachment_data: attachment?.data || "",
      attachment_type: attachment?.type || "",
    });

    if (error) {
      return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
