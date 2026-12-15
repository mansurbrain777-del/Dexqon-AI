"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

/** GET so‘rov holati: ma’lumot, yuklanish, xato va qayta yuklash */
export function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!!url);
  const load = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    const r = await api<T>(url);
    if (r.ok) {
      setData(r.data);
      setError(null);
    } else setError(r.error);
    setLoading(false);
  }, [url]);
  useEffect(() => {
    void load();
  }, [load]);
  return { data, error, loading, reload: load, setData };
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const cell = (x: string | number) => `"${String(typeof x === "string" && /^[=+@\-\t\r]/.test(x) ? "'" + x : x).replaceAll('"', '""')}"`;
  const blob = new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
