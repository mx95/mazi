import { formatInTimeZone } from "date-fns-tz";
import { brand } from "@/config/brand";

export function formatCyprusTime(
  date: Date | string,
  pattern = "HH:mm"
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatInTimeZone(d, brand.timezone, pattern);
}

export function formatCyprusDate(
  date: Date | string,
  pattern = "dd MMM yyyy"
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatInTimeZone(d, brand.timezone, pattern);
}

export function formatCyprusDateTime(date: Date | string): string {
  return formatCyprusTime(date, "dd MMM yyyy HH:mm");
}

export function getCyprusGreeting(): string {
  const hour = parseInt(
    formatInTimeZone(new Date(), brand.timezone, "H"),
    10
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function isToday(date: Date): boolean {
  const today = formatInTimeZone(new Date(), brand.timezone, "yyyy-MM-dd");
  const check = formatInTimeZone(date, brand.timezone, "yyyy-MM-dd");
  return today === check;
}

export function startOfCyprusDay(date: Date = new Date()): Date {
  const dateStr = formatInTimeZone(date, brand.timezone, "yyyy-MM-dd");
  return new Date(`${dateStr}T00:00:00`);
}

export function endOfCyprusDay(date: Date = new Date()): Date {
  const dateStr = formatInTimeZone(date, brand.timezone, "yyyy-MM-dd");
  return new Date(`${dateStr}T23:59:59`);
}
