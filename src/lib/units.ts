import type { Unit } from "@/lib/fitforge-store";

const LB_PER_KG = 2.2046226218;

/** Weights are stored in kg; convert only when showing or reading input. */
export function fromKg(kg: number, unit: Unit): number {
  return unit === "kg" ? kg : kg * LB_PER_KG;
}

export function toKg(value: number, unit: Unit): number {
  return unit === "kg" ? value : value / LB_PER_KG;
}

function trim(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatWeight(kg: number, unit: Unit): string {
  return `${trim(fromKg(kg, unit))} ${unit}`;
}

/** Volume gets large fast, so abbreviate past a thousand. */
export function formatVolume(kg: number, unit: Unit): string {
  const value = fromKg(kg, unit);
  if (value >= 1000) return `${trim(value / 1000)}k ${unit}`;
  return `${Math.round(value)} ${unit}`;
}

export function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(timestamp);
  day.setHours(0, 0, 0, 0);

  const diffDays = Math.round((today.getTime() - day.getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return date.toLocaleDateString(undefined, { weekday: "long" });
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
