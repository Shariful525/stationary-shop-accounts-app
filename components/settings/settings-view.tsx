"use client";

import React, { useActionState, useMemo, useState } from "react";
import { updateShopSettingsAction, type SettingsActionResult } from "@/actions/settings-actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertCircle,
  CheckCircle2,
  Globe2,
  Loader2,
  ReceiptText,
  Save,
  Store,
} from "lucide-react";

type ShopSettingsInitial = {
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

interface SettingsViewProps {
  initialSettings: ShopSettingsInitial;
}

const CURRENCY_OPTIONS = [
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

const TIMEZONE_OPTIONS = [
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

export function SettingsView({ initialSettings }: SettingsViewProps) {
  const [currencyCode, setCurrencyCode] = useState(initialSettings.currencyCode || "BDT");
  const [timezone, setTimezone] = useState(initialSettings.timezone || "Asia/Dhaka");
  const [autoPrint, setAutoPrint] = useState(!!initialSettings.autoPrint);
  const [shop, setShop] = useState({
    shopName: initialSettings.shopName || "",
    shopPhone: initialSettings.shopPhone || "",
    shopEmail: initialSettings.shopEmail || "",
    shopAddress: initialSettings.shopAddress || "",
    invoiceFooter: initialSettings.invoiceFooter || "",
  });

  const selectedCurrency = useMemo(
    () => CURRENCY_OPTIONS.find((c) => c.code === currencyCode) || CURRENCY_OPTIONS[0],
    [currencyCode]
  );

  const [state, formAction, isPending] = useActionState(
    async (prev: SettingsActionResult | null, formData: FormData) => {
      formData.set("currencyCode", currencyCode);
      formData.set("currencySymbol", selectedCurrency.symbol);
      formData.set("timezone", timezone);
      formData.set("autoPrint", autoPrint ? "true" : "false");
      return await updateShopSettingsAction(prev, formData);
    },
    null
  );

  const updateShop = (key: keyof typeof shop) => (value: string) =>
    setShop((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Shop Settings
          </h1>
          <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            Business profile
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Manage your shop identity, invoice details, and regional formatting used across the app.
        </p>
      </div>

      <form action={formAction} className="space-y-5">
        {state?.error && <InlineAlert type="error" message={state.error} />}
        {state?.success && (
          <InlineAlert type="success" message={state.message || "Shop settings saved."} />
        )}

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <Section
            icon={Store}
            title="Shop identity"
            description="The business name and contact details used on receipts and invoices."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Field label="Shop / business name" required>
                  <input
                    name="shopName"
                    required
                    value={shop.shopName}
                    onChange={(e) => updateShop("shopName")(e.target.value)}
                    placeholder="e.g. SmartStationery & Citizen Services"
                    className={inputClass()}
                  />
                </Field>
              </div>

              <Field label="Shop phone / WhatsApp">
                <input
                  name="shopPhone"
                  value={shop.shopPhone}
                  onChange={(e) => updateShop("shopPhone")(e.target.value)}
                  placeholder="e.g. +880 17XX-XXXXXX"
                  className={`${inputClass()} font-mono`}
                />
              </Field>

              <Field label="Shop email">
                <input
                  name="shopEmail"
                  type="email"
                  value={shop.shopEmail}
                  onChange={(e) => updateShop("shopEmail")(e.target.value)}
                  placeholder="e.g. shop@example.com"
                  className={inputClass()}
                />
              </Field>

              <div className="md:col-span-2">
                <Field label="Shop address">
                  <textarea
                    name="shopAddress"
                    rows={2}
                    value={shop.shopAddress}
                    onChange={(e) => updateShop("shopAddress")(e.target.value)}
                    placeholder="Street, area, city, postal code"
                    className={textareaClass()}
                  />
                </Field>
              </div>
            </div>
          </Section>

          <div className="space-y-5">
            <Section
              icon={ReceiptText}
              title="Invoice & printing"
              description="Control what customers see on printed bills and how printing behaves."
            >
            <Field
              label="Invoice footer note"
              hint="Shown at the bottom of every printed invoice. Keep it short and useful."
            >
              <textarea
                name="invoiceFooter"
                rows={3}
                value={shop.invoiceFooter}
                onChange={(e) => updateShop("invoiceFooter")(e.target.value)}
                placeholder="e.g. Thank you for your business. Government fees are non-refundable."
                className={textareaClass()}
              />
            </Field>

            <div className="flex items-start justify-between gap-3 rounded-md border border-zinc-200 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Auto-open print preview
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Open the print flow automatically after an order is finalized.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAutoPrint((value) => !value)}
                aria-pressed={autoPrint}
                aria-label="Toggle auto print"
                className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                  autoPrint
                    ? "border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100"
                    : "border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform dark:bg-zinc-900 ${
                    autoPrint ? "translate-x-6 dark:bg-zinc-950" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </Section>

            <Section
              icon={Globe2}
              title="Currency & timezone"
              description="Formatting used in amount fields, tables, dashboards, and date displays."
            >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Currency">
                <Select value={currencyCode} onValueChange={setCurrencyCode}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCY_OPTIONS.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.label} ({currency.symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field
                label="Currency symbol"
                hint="Automatically applied from the selected currency."
              >
                <input
                  value={selectedCurrency.symbol}
                  readOnly
                  className={`${inputClass()} bg-zinc-50 font-semibold dark:bg-zinc-900/50`}
                />
              </Field>

              <div className="md:col-span-2">
                <Field label="Timezone" hint="Used for order timestamps, invoices, and reports.">
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONE_OPTIONS.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>
            </Section>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button type="submit" disabled={isPending} className={primaryBtnClass()}>
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isPending ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
        </div>
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}

function InlineAlert({ type, message }: { type: "error" | "success"; message: string }) {
  const isError = type === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
        isError
          ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
          : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function inputClass() {
  return "h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100";
}

function textareaClass() {
  return "w-full resize-y rounded-md border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100";
}

function primaryBtnClass() {
  return "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-zinc-900 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white";
}
