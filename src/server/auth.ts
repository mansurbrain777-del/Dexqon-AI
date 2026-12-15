import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { Role } from "@/data/users";
import { getDb } from "./db";

const COOKIE = "dn_session";
const MAX_AGE = 60 * 60 * 24 * 7;
const secret = () => process.env.AUTH_SECRET || "dev-secret-change-me";

export type Session = { email: string; name: string; role: Role; region: string };

const sign = (payload: string) => crypto.createHmac("sha256", secret()).update(payload).digest("base64url");

export function encodeSession(s: Session) {
  const body = Buffer.from(JSON.stringify({ ...s, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${body}.${sign(body)}`;
}
function decode(token?: string): Session | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expect = sign(body);
  if (sig.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString()) as Session & { exp: number };
    if (data.exp < Date.now()) return null;
    return { email: data.email, name: data.name, role: data.role, region: data.region };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const s = decode((await cookies()).get(COOKIE)?.value);
  if (!s) return null;
  // bloklangan foydalanuvchi sessiyasi bekor
  const u = (await getDb()).users.find((x) => x.email === s.email);
  return u && !u.blocked ? s : null;
}

export async function setSession(s: Session) {
  (await cookies()).set(COOKIE, encodeSession(s), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE });
}
export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export const hasRole = (s: Session | null, ...roles: Role[]) => !!s && (roles.includes(s.role) || s.role === "admin");
