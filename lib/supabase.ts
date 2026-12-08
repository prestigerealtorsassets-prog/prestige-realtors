import { createClient } from "@supabase/supabase-js";

const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const envKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const supabaseUrl = envUrl && /^https?:\/\//.test(envUrl) ? envUrl : "https://placeholder.supabase.co";
const supabaseAnonKey = envKey || "placeholder-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
