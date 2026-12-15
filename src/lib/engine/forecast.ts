import { holidayBoost, type Point } from "@/data/seed";
import { sum } from "@/lib/rng";

function solve(A0: number[][], b: number[]) {
  const n = b.length, A = A0.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((r, i) => r[n] / r[i]);
}
function feats(t: number, t0: number) {
  const d = new Date(t), doy = (t - new Date(d.getFullYear(), 0, 1).getTime()) / 864e5, w = (2 * Math.PI * doy) / 365.25, yrs = (t - t0) / (365.25 * 864e5);
  return [1, yrs, Math.cos(w), Math.sin(w), Math.cos(2 * w), Math.sin(2 * w), holidayBoost(d) > 0 ? 1 : 0];
}
function fitOLS(hist: Point[]) {
  const t0 = hist[0].t, X = hist.map((h) => feats(h.t, t0)), y = hist.map((h) => Math.log(h.v)), k = X[0].length;
  const XtX = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => sum(X.map((r) => r[i] * r[j])) + (i === j ? 1e-6 : 0)));
  const Xty = Array.from({ length: k }, (_, i) => sum(X.map((r, n) => r[i] * y[n])));
  const beta = solve(XtX, Xty), pred = (t: number) => Math.exp(sum(feats(t, t0).map((f, i) => f * beta[i])));
  const resid = hist.map((h) => Math.log(h.v) - Math.log(pred(h.t))), sigma = Math.sqrt(sum(resid.map((r) => r * r)) / (resid.length - k));
  return { beta, pred, sigma };
}

export type ForecastPoint = { t: number; v: number; lo: number; hi: number };
export type Forecast =
  | { ok: false; reason: string }
  | { ok: true; hist: Point[]; fc: ForecastPoint[]; now: number; end: ForecastPoint; mape: number; naive: number; sigma: number; n: number; factors: [string, number][] };

/** Log-narx bo‘yicha OLS: Fourier mavsumiylik + trend + bayram; oxirgi 60 kun backtest */
export function forecastModel(hist: Point[], horizonDays: number, cfg = { minHistory: 90, maxHorizon: 90 }): Forecast {
  const days = (hist[hist.length - 1].t - hist[0].t) / 864e5;
  if (days < cfg.minHistory) return { ok: false, reason: `Tarixiy ma’lumot yetarli emas: ${Math.round(days)} kun bor, kamida ${cfg.minHistory} kun kerak.` };
  if (horizonDays > cfg.maxHorizon) return { ok: false, reason: `Admin sozlamasiga ko‘ra eng uzoq prognoz ${cfg.maxHorizon} kun.` };
  const cut = hist.length - 60, train = hist.slice(0, cut), test = hist.slice(cut), mBT = fitOLS(train);
  const mape = (sum(test.map((h) => Math.abs(mBT.pred(h.t) - h.v) / h.v)) / test.length) * 100;
  const naive = (sum(test.map((h) => Math.abs(train[train.length - 1].v - h.v) / h.v)) / test.length) * 100;
  const m = fitOLS(hist), last = hist[hist.length - 1], level = last.v / m.pred(last.t);
  const fc: ForecastPoint[] = [];
  const step = horizonDays <= 3 ? 1 / 4 : horizonDays <= 14 ? 1 : Math.ceil(horizonDays / 45);
  for (let d = 0; d <= horizonDays + 1e-9; d += step) {
    const tt = last.t + d * 864e5, anchor = Math.pow(level, Math.exp(-d / 20)), v = m.pred(tt) * anchor, s = m.sigma * Math.sqrt(1 + d / 7);
    fc.push({ t: tt, v, lo: v * Math.exp(-1.28 * s), hi: v * Math.exp(1.28 * s) });
  }
  const end = fc[fc.length - 1], season = m.pred(end.t) / m.pred(last.t), trend = Math.exp((m.beta[1] * horizonDays) / 365.25);
  return {
    ok: true, hist, fc, now: last.v, end, mape, naive, sigma: m.sigma, n: hist.length,
    factors: [
      ["Mavsumiylik", (season / trend - 1) * 100],
      ["Inflyatsiya / trend", (trend - 1) * 100],
      ["Joriy og‘ish (bozor zarbasi)", -(Math.pow(level, Math.exp(-horizonDays / 20)) / level - 1) * 100],
      ["Bayram talabi", holidayBoost(new Date(end.t)) * 100],
    ],
  };
}
