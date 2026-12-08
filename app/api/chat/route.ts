import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

const VISITOR_COOKIE = "pra_visitor_id";

async function resolveConversation(): Promise<{
  conversationId: string;
  senderName: string;
  newVisitorId?: string;
}> {
  const user = await getSessionUser();
  if (user) {
    return {
      conversationId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
    };
  }
  const cookieStore = await cookies();
  const existing = cookieStore.get(VISITOR_COOKIE)?.value;
  if (existing && existing.startsWith("visitor-")) {
    return { conversationId: existing, senderName: "Visitor" };
  }
  const newVisitorId = `visitor-${randomUUID().slice(0, 8)}`;
  return { conversationId: newVisitorId, senderName: "Visitor", newVisitorId };
}

function attachVisitorCookie(res: NextResponse, visitorId?: string) {
  if (visitorId) {
    res.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}

export async function GET() {
  const { conversationId, newVisitorId } = await resolveConversation();
  const { data } = await supabaseServer
    .from("chat_messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  const res = NextResponse.json({ conversationId, messages: data || [] });
  return attachVisitorCookie(res, newVisitorId);
}

export async function POST(req: Request) {
  const { conversationId, senderName, newVisitorId } = await resolveConversation();
  try {
    const body = await req.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const attachment = body.attachment as { name?: string; data?: string; type?: string } | null;

    if (!text && !attachment?.data) {
      return NextResponse.json({ error: "Message or attachment required" }, { status: 400 });
    }
    if (attachment?.data && attachment.data.length > 7_500_000) {
      return NextResponse.json({ error: "Attachment exceeds 5 MB limit" }, { status: 413 });
    }

    const { error } = await supabaseServer.from("chat_messages").insert({
      conversation_id: conversationId,
      user_id: conversationId,
      sender: "user",
      sender_name: senderName,
      text,
      attachment_name: attachment?.name || "",
      attachment_data: attachment?.data || "",
      attachment_type: attachment?.type || "",
    });

    if (error) {
      return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
    }

    const res = NextResponse.json({ ok: true, conversationId });
    return attachVisitorCookie(res, newVisitorId);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
