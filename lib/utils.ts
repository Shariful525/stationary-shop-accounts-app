import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type CurrencyConfig = {
  currencyCode?: string;
  currencySymbol?: string;
  locale?: string;
};

export type AppFormatConfig = CurrencyConfig & {
  timezone?: string;
};

const DEFAULT_CURRENCY: Required<CurrencyConfig> = {
  currencyCode: "BDT",
  currencySymbol: "৳",
  locale: "en-US",
};

let runtimeCurrency: Required<CurrencyConfig> = { ...DEFAULT_CURRENCY };
let runtimeTimezone = "Asia/Dhaka";

export function setRuntimeCurrencyConfig(config?: CurrencyConfig) {
  runtimeCurrency = {
    currencyCode: config?.currencyCode || DEFAULT_CURRENCY.currencyCode,
    currencySymbol: config?.currencySymbol || DEFAULT_CURRENCY.currencySymbol,
    locale: config?.locale || DEFAULT_CURRENCY.locale,
  };
}

export function setRuntimeFormatConfig(config?: AppFormatConfig) {
  if (config?.currencyCode || config?.currencySymbol || config?.locale) {
    setRuntimeCurrencyConfig(config);
  }
  if (config?.timezone && isValidTimeZone(config.timezone)) {
    runtimeTimezone = config.timezone;
  }
}

export function getRuntimeCurrencyConfig() {
  return runtimeCurrency;
}

export function getRuntimeTimezone() {
  return runtimeTimezone;
}

function isValidTimeZone(timeZone?: string) {
  if (!timeZone) return false;
  try {
    Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function normalizeCurrencyConfig(
  currencyOrConfig?: string | CurrencyConfig,
  legacySymbol?: string
): Required<CurrencyConfig> {
  if (typeof currencyOrConfig === "string") {
    return {
      currencyCode: currencyOrConfig || runtimeCurrency.currencyCode,
      currencySymbol:
        legacySymbol ||
        (currencyOrConfig === runtimeCurrency.currencyCode
          ? runtimeCurrency.currencySymbol
          : runtimeCurrency.currencySymbol),
      locale: runtimeCurrency.locale,
    };
  }
  return {
    currencyCode: currencyOrConfig?.currencyCode || runtimeCurrency.currencyCode,
    currencySymbol: currencyOrConfig?.currencySymbol || runtimeCurrency.currencySymbol,
    locale: currencyOrConfig?.locale || runtimeCurrency.locale,
  };
}

export function formatCurrency(
  amount: number,
  currencyOrConfig: string | CurrencyConfig = runtimeCurrency.currencyCode,
  legacySymbol?: string
) {
  const cfg = normalizeCurrencyConfig(currencyOrConfig, legacySymbol);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formattedNumber = new Intl.NumberFormat(cfg.locale || "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);

  return `${cfg.currencySymbol}${formattedNumber}`;
}

export function formatCompactNumber(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safeValue);
  const sign = safeValue < 0 ? "-" : "";
  const format = (n: number, suffix: string) => {
    const fixed = n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2);
    return `${sign}${fixed.replace(/\.0+$|(\.[0-9]*[1-9])0+$/, "$1")}${suffix}`;
  };

  if (abs >= 1_000_000_000_000) return format(abs / 1_000_000_000_000, "T");
  if (abs >= 1_000_000_000) return format(abs / 1_000_000_000, "B");
  if (abs >= 1_000_000) return format(abs / 1_000_000, "M");
  if (abs >= 1_000) return format(abs / 1_000, "K");
  return `${safeValue}`;
}

export function formatCompactCurrency(amount: number, currencyOrConfig?: string | CurrencyConfig) {
  const cfg = normalizeCurrencyConfig(currencyOrConfig);
  return `${cfg.currencySymbol}${formatCompactNumber(amount)}`;
}

function safeDate(value: Date | string | number) {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

function resolveTimeZone(timeZone?: string) {
  const candidate = timeZone || runtimeTimezone;
  return isValidTimeZone(candidate) ? candidate : "Asia/Dhaka";
}

export function formatDate(date: Date | string | number, timeZone?: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: resolveTimeZone(timeZone),
  }).format(safeDate(date));
}

export function formatDateTime(date: Date | string | number, timeZone?: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: resolveTimeZone(timeZone),
  }).format(safeDate(date));
}
