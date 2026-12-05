import { cache } from "react";
import prisma from "@/lib/prisma";

export type ShopSettingsDTO = {
  shopName: string;
  shopPhone: string | null;
  shopEmail: string | null;
  shopAddress: string | null;
  invoiceFooter: string | null;
  currencyCode: string;
  currencySymbol: string;
  timezone: string;
  autoPrint: boolean;
};

export const CURRENCY_OPTIONS = [
  { code: "BDT", symbol: "৳", label: "Bangladeshi Taka (BDT)" },
  { code: "USD", symbol: "$", label: "US Dollar (USD)" },
  { code: "EUR", symbol: "€", label: "Euro (EUR)" },
  { code: "GBP", symbol: "£", label: "British Pound (GBP)" },
  { code: "INR", symbol: "₹", label: "Indian Rupee (INR)" },
  { code: "SAR", symbol: "﷼", label: "Saudi Riyal (SAR)" },
  { code: "AED", symbol: "د.إ", label: "UAE Dirham (AED)" },
  { code: "MYR", symbol: "RM", label: "Malaysian Ringgit (MYR)" },
  { code: "SGD", symbol: "S$", label: "Singapore Dollar (SGD)" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar (CAD)" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar (AUD)" },
] as const;

export const TIMEZONE_OPTIONS = [
  { value: "Asia/Dhaka", label: "Asia/Dhaka (UTC+06:00)" },
  { value: "Asia/Kolkata", label: "Asia/Kolkata (UTC+05:30)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (UTC+04:00)" },
  { value: "Asia/Riyadh", label: "Asia/Riyadh (UTC+03:00)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (UTC+08:00)" },
  { value: "Asia/Kuala_Lumpur", label: "Asia/Kuala_Lumpur (UTC+08:00)" },
  { value: "Europe/London", label: "Europe/London (UTC+00:00/+01:00)" },
  { value: "Europe/Berlin", label: "Europe/Berlin (UTC+01:00/+02:00)" },
  { value: "America/New_York", label: "America/New_York (UTC-05:00/-04:00)" },
  { value: "America/Chicago", label: "America/Chicago (UTC-06:00/-05:00)" },
  { value: "America/Los_Angeles", label: "America/Los_Angeles (UTC-08:00/-07:00)" },
  { value: "Australia/Sydney", label: "Australia/Sydney (UTC+10:00/+11:00)" },
  { value: "UTC", label: "UTC (UTC+00:00)" },
] as const;

export const DEFAULT_SHOP_SETTINGS: ShopSettingsDTO = {
  shopName: "SmartStationery & Citizen Online Services",
  shopPhone: "+880 1700-000000",
  shopEmail: null,
  shopAddress: "Holding 42, Road 7, Dhanmondi, Dhaka-1205, Bangladesh",
  invoiceFooter:
    "Thank you for choosing SmartStationery! Official government fees & printed documents are non-refundable after delivery.",
  currencyCode: "BDT",
  currencySymbol: "৳",
  timezone: "Asia/Dhaka",
  autoPrint: true,
};

type ShopSettingsRecord = ShopSettingsDTO & {
  id: string;
  key: string;
};

type ShopSettingsDelegate = {
  findUnique(args: { where: { key: string } }): Promise<ShopSettingsRecord | null>;
  create(args: { data: { key: string } }): Promise<ShopSettingsRecord>;
};

function getShopSettingsDelegate(): ShopSettingsDelegate | undefined {
  return (prisma as unknown as { shopSettings?: ShopSettingsDelegate }).shopSettings;
}

function normalizeCurrencySymbol(
  value: string | null | undefined,
  currencyCode?: string | null
): string {
  const symbol = value?.trim();
  if (symbol && symbol !== "?") return symbol;

  const match = CURRENCY_OPTIONS.find((currency) => currency.code === currencyCode);
  return match?.symbol ?? DEFAULT_SHOP_SETTINGS.currencySymbol;
}

function normalize(settings: Partial<ShopSettingsRecord> | null | undefined): ShopSettingsDTO {
  const currencyCode = settings?.currencyCode ?? DEFAULT_SHOP_SETTINGS.currencyCode;

  return {
    shopName: settings?.shopName ?? DEFAULT_SHOP_SETTINGS.shopName,
    shopPhone: settings?.shopPhone ?? DEFAULT_SHOP_SETTINGS.shopPhone,
    shopEmail: settings?.shopEmail ?? DEFAULT_SHOP_SETTINGS.shopEmail,
    shopAddress: settings?.shopAddress ?? DEFAULT_SHOP_SETTINGS.shopAddress,
    invoiceFooter: settings?.invoiceFooter ?? DEFAULT_SHOP_SETTINGS.invoiceFooter,
    currencyCode,
    currencySymbol: normalizeCurrencySymbol(settings?.currencySymbol, currencyCode),
    timezone: settings?.timezone ?? DEFAULT_SHOP_SETTINGS.timezone,
    autoPrint:
      typeof settings?.autoPrint === "boolean" ? settings.autoPrint : DEFAULT_SHOP_SETTINGS.autoPrint,
  };
}

export const getShopSettings = cache(async (): Promise<ShopSettingsDTO> => {
  try {
    const delegate = getShopSettingsDelegate();
    if (!delegate) return DEFAULT_SHOP_SETTINGS;

    const existing = await delegate.findUnique({ where: { key: "default" } });
    if (existing) return normalize(existing);

    const created = await delegate.create({
      data: { key: "default" },
    });
    return normalize(created);
  } catch {
    // Safe fallback when Prisma client/model is not generated yet or DB unavailable
    return DEFAULT_SHOP_SETTINGS;
  }
});
