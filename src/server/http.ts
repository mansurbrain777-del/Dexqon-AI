import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import type { Role } from "@/data/users";
import { getSession, hasRole, type Session } from "./auth";

export const ok = <T,>(data: T, init?: number) => NextResponse.json({ ok: true, data }, { status: init ?? 200 });
export const fail = (error: string, status = 400, extra?: object) => NextResponse.json({ ok: false, error, ...extra }, { status });

export async function readJson<S extends z.ZodType>(req: Request, schema: S): Promise<{ data: z.output<S> } | { res: NextResponse }> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { res: fail("Noto‘g‘ri so‘rov (JSON emas)") };
  }
  const p = schema.safeParse(body);
  if (!p.success) return { res: fail("Ma’lumotlar noto‘g‘ri", 400, { issues: p.error.issues.map((i) => ({ path: i.path, message: i.message })) }) };
  return { data: p.data };
}

/** Rol talab qiluvchi endpointlar uchun */
export async function requireUser(...roles: Role[]): Promise<{ user: Session } | { res: NextResponse }> {
  const user = await getSession();
  if (!user) return { res: fail("Tizimga kiring", 401) };
  if (roles.length && !hasRole(user, ...roles)) return { res: fail("Ruxsat yo‘q", 403) };
  return { user };
}

/** Oddiy xotiradagi cheklov: kalit bo‘yicha daqiqada N ta so‘rov */
const hits = new Map<string, number[]>();
export function limited(key: string, perMin = 30) {
  const now = Date.now(), arr = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(key, arr);
  return arr.length > perMin;
}
export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
