import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-token";

export interface PublicUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "user" | "admin";
  balance: number;
  cryptoBalance: number;
  totalDeposit: number;
  totalWithdrawal: number;
  totalProfit: number;
  bonus: number;
  referralBonus: number;
  createdAt: string;
  username: string;
  phone: string;
  country: string;
  accountType: string;
  nationality: string;
}

export const USER_PUBLIC_COLS =
  "id, first_name, last_name, email, role, balance, crypto_balance, total_deposit, total_withdrawal, total_profit, bonus, referral_bonus, created_at, username, phone, country, account_type, nationality";

export function mapUserRow(row: Record<string, unknown>): PublicUser {
  return {
    id: row.id as string,
    firstName: row.first_name as string,
    lastName: row.last_name as string,
    email: row.email as string,
    role: row.role as "user" | "admin",
    balance: Number(row.balance) || 0,
    cryptoBalance: Number(row.crypto_balance) || 0,
    totalDeposit: Number(row.total_deposit) || 0,
    totalWithdrawal: Number(row.total_withdrawal) || 0,
    totalProfit: Number(row.total_profit) || 0,
    bonus: Number(row.bonus) || 0,
    referralBonus: Number(row.referral_bonus) || 0,
    createdAt: row.created_at as string,
    username: (row.username as string) || "",
    phone: (row.phone as string) || "",
    country: (row.country as string) || "",
    accountType: (row.account_type as string) || "personal",
    nationality: (row.nationality as string) || "",
  };
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(
  password: string,
  stored: string
): { valid: boolean; needsUpgrade: boolean } {
  if (!stored) return { valid: false, needsUpgrade: false };
  if (stored.startsWith("scrypt$")) {
    const [, salt, hashHex] = stored.split("$");
    if (!salt || !hashHex) return { valid: false, needsUpgrade: false };
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return { valid: false, needsUpgrade: false };
    return { valid: timingSafeEqual(expected, actual), needsUpgrade: false };
  }
  // Legacy plaintext row (e.g. initial seed admin) — verify and flag for transparent upgrade
  const a = Buffer.from(password, "utf8");
  const b = Buffer.from(stored, "utf8");
  const valid = a.length === b.length && timingSafeEqual(a, b);
  return { valid, needsUpgrade: valid };
}

export async function attachSessionCookie(
  res: NextResponse,
  uid: string,
  role: "user" | "admin"
): Promise<NextResponse> {
  const token = await signSessionToken(uid, role);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  });
  // Clear legacy client-set admin cookie if present
  res.cookies.set("pra_admin", "", { path: "/", maxAge: 0 });
  return res;
}

export function clearSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
  res.cookies.set("pra_admin", "", { path: "/", maxAge: 0 });
  return res;
}

export async function getSessionUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const { data } = await supabaseServer
    .from("users")
    .select(USER_PUBLIC_COLS)
    .eq("id", payload.uid)
    .single();

  if (!data) return null;
  return mapUserRow(data as Record<string, unknown>);
}

export async function requireAuth(): Promise<
  { user: PublicUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { user };
}

export async function requireAdmin(): Promise<
  { user: PublicUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (user.role !== "admin") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}
