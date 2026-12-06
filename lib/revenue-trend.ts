import { getShopRevenue } from "@/lib/govt-fee";

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;
const DEFAULT_TIME_ZONE = "Asia/Dhaka";
const MAX_TREND_DAYS = 366;

export type RevenueTrendOrder = {
  createdAt: Date | string;
  paidAmount: number;
  /** Govt fee is a pass-through and must be excluded from revenue. */
  govtFee?: number;
};

export type RevenueTrendPoint = {
  /** Shop-local calendar date in YYYY-MM-DD format. */
  date: string;
  /** Compact label such as "4 Dec". */
  label: string;
  /** Short weekday such as "Fri". */
  weekday: string;
  /** Full label such as "Friday, 4 December 2026". */
  fullLabel: string;
  revenue: number;
};

type DateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function isValidDateKey(value: string): boolean {
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const validTimeZones = new Set<string>();
const dateTimeFormatters = new Map<string, Intl.DateTimeFormat>();

export function resolveTimeZone(timeZone?: string): string {
  if (!timeZone) return DEFAULT_TIME_ZONE;
  if (validTimeZones.has(timeZone)) return timeZone;

  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
    validTimeZones.add(timeZone);
    return timeZone;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

function getDateTimeFormatter(timeZone: string): Intl.DateTimeFormat {
  const cached = dateTimeFormatters.get(timeZone);
  if (cached) return cached;

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  dateTimeFormatters.set(timeZone, formatter);
  return formatter;
}

function getZonedParts(date: Date, timeZone: string): DateParts {
  const parts = getDateTimeFormatter(timeZone).formatToParts(date);

  const read = (type: Intl.DateTimeFormatPartTypes) => {
    const value = parts.find((part) => part.type === type)?.value;
    return value ? Number(value) : 0;
  };

  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

export function toDateKeyInTimeZone(date: Date | string | number, timeZone?: string): string {
  const value = date instanceof Date ? date : new Date(date);
  const safeDate = Number.isNaN(value.getTime()) ? new Date() : value;
  const { year, month, day } = getZonedParts(safeDate, resolveTimeZone(timeZone));
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function getTodayDateKey(timeZone?: string): string {
  return toDateKeyInTimeZone(new Date(), timeZone);
}

export function shiftDateKey(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function getDateRangeForDays(days: number, timeZone?: string) {
  const safeDays = Number.isFinite(days)
    ? Math.min(MAX_TREND_DAYS, Math.max(1, Math.floor(days)))
    : 30;
  const to = getTodayDateKey(timeZone);
  return {
    from: shiftDateKey(to, -(safeDays - 1)),
    to,
  };
}

export function countDateKeysInclusive(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00.000Z`);
  const end = Date.parse(`${to}T00:00:00.000Z`);

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 0;
  return Math.round((end - start) / MS_PER_DAY) + 1;
}

export function enumerateDateKeys(from: string, to: string): string[] {
  const keys: string[] = [];
  let cursor = from;

  while (cursor <= to && keys.length < MAX_TREND_DAYS) {
    keys.push(cursor);
    cursor = shiftDateKey(cursor, 1);
  }

  return keys;
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = getZonedParts(date, timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );
  const timestamp = Math.floor(date.getTime() / 1000) * 1000;
  return asUtc - timestamp;
}

function zonedDateKeyToUtc(dateKey: string, timeZone: string, endOfDay: boolean): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  const wallClock = Date.UTC(
    year,
    month - 1,
    day,
    endOfDay ? 23 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 59 : 0,
    endOfDay ? 999 : 0
  );

  let timestamp = wallClock;
  // Two passes converge on the right offset around daylight-saving transitions.
  for (let i = 0; i < 2; i++) {
    timestamp = wallClock - getTimeZoneOffsetMs(new Date(timestamp), timeZone);
  }

  return new Date(timestamp);
}

export function getZonedDayBounds(from: string, to: string, timeZone?: string) {
  const tz = resolveTimeZone(timeZone);
  return {
    start: zonedDateKeyToUtc(from, tz, false),
    end: zonedDateKeyToUtc(to, tz, true),
  };
}

export function formatDateKeyLabel(dateKey: string): string {
  const midday = new Date(`${dateKey}T12:00:00.000Z`);
  return midday.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function buildRevenueTrend(
  orders: RevenueTrendOrder[],
  from: string,
  to: string,
  timeZone?: string
): RevenueTrendPoint[] {
  const tz = resolveTimeZone(timeZone);
  const totals = new Map<string, number>();

  for (const order of orders) {
    const createdAt = order.createdAt instanceof Date ? order.createdAt : new Date(order.createdAt);
    if (Number.isNaN(createdAt.getTime())) continue;

    const key = toDateKeyInTimeZone(createdAt, tz);
    const amount = getShopRevenue(order.govtFee ?? 0, Number(order.paidAmount));
    totals.set(key, (totals.get(key) ?? 0) + (Number.isFinite(amount) ? amount : 0));
  }

  return enumerateDateKeys(from, to).map((date) => {
    const midday = new Date(`${date}T12:00:00.000Z`);
    return {
      date,
      label: midday.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      weekday: midday.toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC",
      }),
      fullLabel: midday.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
      revenue: totals.get(date) ?? 0,
    };
  });
}

export const MAX_REVENUE_TREND_DAYS = MAX_TREND_DAYS;
