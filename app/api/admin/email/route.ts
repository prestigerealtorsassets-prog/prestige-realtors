import { NextResponse } from "next/server";
import { mapUserRow, requireAdmin, USER_PUBLIC_COLS } from "@/lib/auth-server";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer
    .from("users")
    .select(USER_PUBLIC_COLS)
    .neq("role", "admin")
    .order("created_at", { ascending: false });

  return NextResponse.json({
    users: (data || []).map((u) => mapUserRow(u as Record<string, unknown>)),
  });
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const recipient = typeof body.recipient === "string" ? body.recipient : "all";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const heading = typeof body.heading === "string" ? body.heading.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!subject || !message) {
      return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
    }

    let query = supabaseServer.from("users").select("id, first_name, last_name").neq("role", "admin");
    if (recipient !== "all") {
      query = query.eq("id", recipient);
    }

    const { data: targetUsers } = await query;
    if (!targetUsers || targetUsers.length === 0) {
      return NextResponse.json({ error: "No target recipients found" }, { status: 404 });
    }

    const rows = targetUsers.map((u) => ({
      user_id: u.id,
      type: "email",
      subject,
      heading,
      message,
      read: false,
    }));

    const { error } = await supabaseServer.from("notifications").insert(rows);
    if (error) {
      return NextResponse.json({ error: "Failed to send notification" }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      recipientName:
        recipient === "all"
          ? "all users"
          : `${targetUsers[0].first_name} ${targetUsers[0].last_name}`,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
