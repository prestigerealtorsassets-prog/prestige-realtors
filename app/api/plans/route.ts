import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-server";
import { isLocale } from "@/lib/locales";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { data } = await supabaseServer
    .from("plans")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ plans: data || [] });
}

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const planId = typeof body.planId === "string" ? body.planId : "";
    const locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "en";
    const amount = Number(body.amount);
    const paymentMethod = body.paymentMethod === "crypto" ? "crypto" : "balance";

    if (!planId) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const { data: planProduct, error: productError } = await supabaseServer
      .from("plan_products")
      .select("id, name, translations, roi, roi_period, duration, duration_unit, min_deposit, max_deposit, active")
      .eq("id", planId)
      .eq("active", true)
      .maybeSingle();

    if (productError) {
      return NextResponse.json({ error: "Failed to load investment plan" }, { status: 500 });
    }
    if (!planProduct) {
      return NextResponse.json({ error: "Investment plan not found or unavailable" }, { status: 404 });
    }
    const productTranslations = planProduct.translations && typeof planProduct.translations === "object"
      ? planProduct.translations as Record<string, { name?: unknown }>
      : {};
    const localizedName = productTranslations[locale]?.name;
    const planName = typeof localizedName === "string" && localizedName.trim() ? localizedName : planProduct.name;

    const minDeposit = Number(planProduct.min_deposit);
    const maxDeposit = Number(planProduct.max_deposit);
    if (!Number.isFinite(amount) || amount < minDeposit) {
      return NextResponse.json({ error: `Minimum deposit for this plan is $${minDeposit.toLocaleString()}` }, { status: 400 });
    }
    if (maxDeposit > 0 && amount > maxDeposit) {
      return NextResponse.json({ error: `Maximum deposit for this plan is $${maxDeposit.toLocaleString()}` }, { status: 400 });
    }

    const field = paymentMethod === "balance" ? "balance" : "crypto_balance";
    const { data: userRow } = await supabaseServer
      .from("users")
      .select("balance, crypto_balance")
      .eq("id", auth.user.id)
      .single();

    const avail = Number((userRow as Record<string, unknown> | null)?.[field]) || 0;
    if (amount > avail) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
    }

    const { data: deducted, error: dedErr } = await supabaseServer
      .from("users")
      .update({ [field]: avail - amount })
      .eq("id", auth.user.id)
      .gte(field, amount)
      .select("id")
      .maybeSingle();

    if (dedErr || !deducted) {
      return NextResponse.json({ error: "Insufficient balance" }, { status: 409 });
    }

    const { error: insErr } = await supabaseServer.from("plans").insert({
      user_id: auth.user.id,
      user_name: `${auth.user.firstName} ${auth.user.lastName}`,
      user_email: auth.user.email,
      plan_name: planName,
      amount,
      payment_method: paymentMethod,
      duration: `${planProduct.duration} ${planProduct.duration_unit}`,
      profit: `${planProduct.roi}% ${planProduct.roi_period}`,
      status: "active",
      total_profit_credited: 0,
    });

    if (insErr) {
      await supabaseServer.from("users").update({ [field]: avail }).eq("id", auth.user.id);
      return NextResponse.json({ error: "Failed to create plan" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
