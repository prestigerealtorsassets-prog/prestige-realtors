import { NextResponse } from "next/server";
import { isLocale } from "@/lib/locales";
import { supabaseServer } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const requestedLocale = new URL(request.url).searchParams.get("locale") || "en";
  const locale = isLocale(requestedLocale) ? requestedLocale : "en";
  const { data, error } = await supabaseServer
    .from("plan_products")
    .select("id, name, description, features, translations, roi, roi_period, duration, duration_unit, min_deposit, max_deposit, badge")
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Failed to load investment plans" }, { status: 500 });
  }

  return NextResponse.json({
    products: (data || []).map((product) => {
      const translations = product.translations && typeof product.translations === "object"
        ? product.translations as Record<string, { name?: unknown; description?: unknown; features?: unknown }>
        : {};
      const translation = translations[locale];
      return {
        id: product.id,
        name: typeof translation?.name === "string" && translation.name.trim() ? translation.name : product.name,
        description: typeof translation?.description === "string" && translation.description.trim()
          ? translation.description
          : product.description || "",
        features: Array.isArray(translation?.features) && translation.features.length > 0
          ? translation.features.filter((feature): feature is string => typeof feature === "string")
          : product.features || [],
        roi: Number(product.roi),
        roiPeriod: product.roi_period,
        duration: Number(product.duration),
        durationUnit: product.duration_unit,
        minDeposit: Number(product.min_deposit),
        maxDeposit: Number(product.max_deposit),
        badge: product.badge,
      };
    }),
  });
}
