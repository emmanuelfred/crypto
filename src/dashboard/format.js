import { money } from "@/config/site";

export const cash = (value) => money(value, 2);
// Live counters show more digits so the growth can be seen.
export const exact = (value) => `$${(value ?? 0).toFixed(4)}`;
export const signed = (value) =>
  `${value >= 0 ? "+" : "−"}${cash(Math.abs(value))}`;
export const signedExact = (v) =>
  `${v < 0 ? "−" : "+"}$${Math.abs(v ?? 0).toFixed(4)}`;
export const everyText = (seconds) =>
  seconds === 60
    ? "every minute"
    : seconds % 60 === 0
      ? `every ${seconds / 60} minutes`
      : `every ${seconds} seconds`;
export const day = (value) => new Date(value).toLocaleDateString();
export const r2 = (n) => Math.round((n || 0) * 100) / 100;

// Same maths as the server: how much profit a run has earned at `now`.
export function accruedAt(run, now) {
  const start = new Date(run.startedAt).getTime();
  if (run.kind === "bot") return run.accrued ?? 0; // the server works out the bot's moves
  const end = new Date(run.endsAt).getTime();
  const target = run.targetPercent ?? run.capPercent;
  const share = Math.min(
    1,
    Math.max(0, (now - start) / Math.max(1, end - start)),
  );
  return ((run.amount * target) / 100) * share;
}

export const isMatured = (run, now) =>
  run.kind === "bot" || now >= new Date(run.endsAt).getTime();

export function duration(ms) {
  const m = Math.floor(ms / 60000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m % 60}m`;
  return `${m}m ${Math.floor((ms / 1000) % 60)}s`;
}
