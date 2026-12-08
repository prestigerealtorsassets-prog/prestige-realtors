import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { LOCALES } from "@/lib/locales";
import { supabaseServer } from "@/lib/supabase-server";

function sanitizeTranslations(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};

  return Object.fromEntries(
    LOCALES.filter(({ code }) => code !== "en").map(({ code }) => {
      const translation = (value as Record<string, unknown>)[code];
      if (!translation || typeof translation !== "object" || Array.isArray(translation)) {
        return [code, { name: "", description: "", features: [] }];
      }

      const fields = translation as Record<string, unknown>;
      return [code, {
        name: typeof fields.name === "string" ? fields.name.trim() : "",
        description: typeof fields.description === "string" ? fields.description.trim() : "",
        features: Array.isArray(fields.features)
          ? fields.features.filter((feature): feature is string => typeof feature === "string").map((feature) => feature.trim()).filter(Boolean)
          : [],
      }];
    })
  );
}

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [{ data: plans }, { data: products }] = await Promise.all([
    supabaseServer.from("plans").select("*").order("created_at", { ascending: false }),
    supabaseServer.from("plan_products").select("*").order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({ plans: plans || [], products: products || [] });
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();

    if (body.action === "credit_profit") {
      const planId = typeof body.planId === "string" ? body.planId : "";
      const amount = Number(body.amount);
      const note = typeof body.note === "string" ? body.note.trim() : "";

      if (!planId || !Number.isFinite(amount) || amount <= 0) {
        return NextResponse.json({ error: "Enter a valid amount" }, { status: 400 });
      }

      const { data: plan } = await supabaseServer
        .from("plans")
        .select("*")
        .eq("id", planId)
        .single();

      if (!plan) {
        return NextResponse.json({ error: "Plan not found" }, { status: 404 });
      }

      const { data: userRow } = await supabaseServer
        .from("users")
        .select("balance, total_profit")
        .eq("id", plan.user_id as string)
        .single();

      if (userRow) {
        await supabaseServer
          .from("users")
          .update({
            balance: (Number(userRow.balance) || 0) + amount,
            total_profit: (Number(userRow.total_profit) || 0) + amount,
          })
          .eq("id", plan.user_id as string);
      }

      const { error: histErr } = await supabaseServer.from("profit_history").insert({
        user_id: plan.user_id,
        plan_id: plan.id,
        plan_name: plan.plan_name,
        amount,
        note: note || `Profit credit for ${plan.plan_name}`,
      });

      const { error: planErr } = await supabaseServer
        .from("plans")
        .update({ total_profit_credited: (Number(plan.total_profit_credited) || 0) + amount })
        .eq("id", plan.id as string);

      if (histErr || planErr) {
        return NextResponse.json({ error: "Failed to credit profit" }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === "create_product") {
      const p = body.product || {};
      const name = typeof p.name === "string" ? p.name.trim() : "";
      if (!name) {
        return NextResponse.json({ error: "Plan name is required" }, { status: 400 });
      }
      const { error } = await supabaseServer.from("plan_products").insert({
        name,
        description: typeof p.description === "string" ? p.description : "",
        features: Array.isArray(p.features) ? p.features.filter((feature: unknown) => typeof feature === "string") : [],
        translations: sanitizeTranslations(p.translations),
        roi: Number(p.roi ?? 5) || 0,
        roi_period: p.roiPeriod || "monthly",
        duration: Number(p.duration ?? 30) || 0,
        duration_unit: p.durationUnit || "days",
        min_deposit: Number(p.minDeposit ?? 100) || 0,
        max_deposit: Number(p.maxDeposit ?? 10000) || 0,
        total_slots: Number(p.totalSlots ?? 50) || 0,
        used_slots: 0,
        ends_at: typeof p.endsAt === "string" ? p.endsAt : "",
        badge: p.badge || "none",
        active: p.active ?? true,
      });
      if (error) {
        return NextResponse.json({ error: "Failed to save plan product" }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();

    if (body.action === "update_status") {
      const id = typeof body.id === "string" ? body.id : "";
      const status = body.status === "completed" || body.status === "cancelled" ? body.status : null;
      if (!id || !status) {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
      }

      const { data: plan } = await supabaseServer
        .from("plans")
        .update({ status })
        .eq("id", id)
        .eq("status", "active")
        .select("*")
        .maybeSingle();

      if (!plan) {
        return NextResponse.json({ error: "Plan not found or not active" }, { status: 409 });
      }

      if (status === "cancelled") {
        const field = plan.payment_method === "crypto" ? "crypto_balance" : "balance";
        const { data: uRow } = await supabaseServer
          .from("users")
          .select("balance, crypto_balance")
          .eq("id", plan.user_id as string)
          .single();
        if (uRow) {
          const cur = Number((uRow as Record<string, unknown>)[field]) || 0;
          await supabaseServer
            .from("users")
            .update({ [field]: cur + (Number(plan.amount) || 0) })
            .eq("id", plan.user_id as string);
        }
      }

      return NextResponse.json({ ok: true });
    }

    if (body.action === "update_product") {
      const id = typeof body.id === "string" ? body.id : "";
      const p = body.product || {};
      const name = typeof p.name === "string" ? p.name.trim() : "";
      if (!id || !name) {
        return NextResponse.json({ error: "Plan name is required" }, { status: 400 });
      }

      const { error } = await supabaseServer
        .from("plan_products")
        .update({
          name,
          description: typeof p.description === "string" ? p.description : "",
          features: Array.isArray(p.features) ? p.features.filter((feature: unknown) => typeof feature === "string") : [],
          translations: sanitizeTranslations(p.translations),
          roi: Number(p.roi ?? 5) || 0,
          roi_period: p.roiPeriod || "monthly",
          duration: Number(p.duration ?? 30) || 0,
          duration_unit: p.durationUnit || "days",
          min_deposit: Number(p.minDeposit ?? 100) || 0,
          max_deposit: Number(p.maxDeposit ?? 10000) || 0,
          total_slots: Number(p.totalSlots ?? 50) || 0,
          ends_at: typeof p.endsAt === "string" ? p.endsAt : "",
          badge: p.badge || "none",
          active: p.active ?? true,
        })
        .eq("id", id);

      if (error) {
        return NextResponse.json({ error: "Failed to update plan product" }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === "toggle_product") {
      const id = typeof body.id === "string" ? body.id : "";
      const active = Boolean(body.active);
      if (!id) {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
      }
      await supabaseServer.from("plan_products").update({ active }).eq("id", id);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const { error } = await supabaseServer.from("plan_products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Failed to delete plan" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
