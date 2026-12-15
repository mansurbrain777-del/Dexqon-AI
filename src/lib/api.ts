"use client";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; issues?: { path: (string | number)[]; message: string }[] };

/** Klient tomonidan backend API ga murojaat (bir xil javob formati: {ok, data | error}) */
export async function api<T>(url: string, init?: { method?: string; body?: unknown }): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method: init?.method ?? (init?.body ? "POST" : "GET"),
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      body: init?.body ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    if (!json.ok && json.issues?.length) json.error = `${json.error}: ${json.issues.map((i: { message: string }) => i.message).join(", ")}`;
    return json;
  } catch (e) {
    return { ok: false, error: (e as Error).message || "Tarmoq xatosi" };
  }
}
