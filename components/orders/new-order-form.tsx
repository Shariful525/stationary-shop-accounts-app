"use client";

import React, { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppSettings } from "@/components/providers/app-settings-provider";
import { createOrderAction, OrderActionResult } from "@/actions/order-actions";
import { formatCurrency } from "@/lib/utils";
import { getShopCharge } from "@/lib/govt-fee";
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileCheck2,
  Info,
  Loader2,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";

interface Customer {
  id: string;
  name: string;
  phone: string;
  advanceBalance?: number;
  currentDue?: number;
}

interface ServiceCustomField {
  fieldId: string;
  label: string;
  fieldType: string;
  required: boolean;
  placeholder?: string | null;
  options?: string[];
  helpText?: string | null;
}

interface Service {
  id: string;
  name: string;
  baseCharge: number;
  govtFee: number;
  customFields: ServiceCustomField[];
}

interface CashAccount {
  id: string;
  name: string;
  currentBalance: number;
}

const PAYMENT_METHODS = [
  { value: "CASH", label: "Cash in hand" },
  { value: "BKASH", label: "bKash" },
  { value: "NAGAD", label: "Nagad" },
  { value: "ROCKET", label: "Rocket" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "OTHER", label: "Other" },
];

function inputTypeFor(fieldType: string) {
  if (fieldType === "number") return "number";
  if (fieldType === "date") return "date";
  if (fieldType === "email") return "email";
  if (fieldType === "tel") return "tel";
  return "text";
}

export function NewOrderForm({
  customers,
  services,
  accounts,
  initialCustomerId,
}: {
  customers: Customer[];
  services: Service[];
  accounts: CashAccount[];
  initialCustomerId?: string;
}) {
  const router = useRouter();
  const { currencySymbol, currencyCode } = useAppSettings();

  const resolvedInitialCustomerId =
    initialCustomerId && customers.some((c) => c.id === initialCustomerId)
      ? initialCustomerId
      : customers[0]?.id || "";

  const [selectedCustomerId, setSelectedCustomerId] = useState(resolvedInitialCustomerId);
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || "");
  const [selectedAccountId, setSelectedAccountId] = useState(accounts[0]?.id || "");
  const [paymentMethod, setPaymentMethod] = useState("CASH");

  const [extraFee, setExtraFee] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [govtFee, setGovtFee] = useState(services[0]?.govtFee || 0);
  const [paidAmount, setPaidAmount] = useState<number | "">(0);

  // Dynamic field key-value state
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];
  const customerAdvance = selectedCustomer?.advanceBalance || 0;
  const customerDue = selectedCustomer?.currentDue || 0;

  const selectedService = services.find((s) => s.id === selectedServiceId) || services[0];
  const baseCharge = selectedService?.baseCharge || 0;
  // The govt fee is editable at the counter, but starts from the service default.
  const safeGovtFee = Math.max(0, govtFee || 0);
  // A discount reduces the shop charge only; the govt challan is never discounted.
  const shopCharge = getShopCharge(baseCharge, extraFee, discount);
  const totalAmount = shopCharge + safeGovtFee;
  const heldGovtFee = Math.min(safeGovtFee, totalAmount);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  const numericPaid = typeof paidAmount === "number" ? paidAmount : 0;
  const paidExceedsTotal = numericPaid > totalAmount;

  const initialDue = Math.max(0, totalAmount - numericPaid);
  const advanceApplied = Math.min(customerAdvance, initialDue);
  const finalDue = Math.max(0, initialDue - advanceApplied);
  const isFullySettled = finalDue === 0;

  const customerOptions = useMemo(
    () =>
      customers.map((customer) => {
        const advance = customer.advanceBalance || 0;
        const due = customer.currentDue || 0;
        return {
          value: customer.id,
          label: customer.name,
          description: customer.phone,
          badge: due > 0 ? `DUE ${formatCurrency(due)}` : advance > 0 ? `ADV ${formatCurrency(advance)}` : undefined,
        };
      }),
    [customers]
  );

  const serviceOptions = useMemo(
    () =>
      services.map((service) => ({
        value: service.id,
        label: service.name,
        description:
          service.govtFee > 0
            ? `Base ${formatCurrency(service.baseCharge)} + Govt ${formatCurrency(service.govtFee)}`
            : `Base ${formatCurrency(service.baseCharge)}`,
        badge: service.govtFee > 0 ? "GOVT" : undefined,
      })),
    [services]
  );

  const [state, formAction, isPending] = useActionState(
    async (prev: OrderActionResult | null, formData: FormData) => {
      // Serialize dynamic custom field responses
      const formattedCustomValues = (selectedService?.customFields || []).map((field) => ({
        fieldId: field.fieldId,
        label: field.label,
        value: customFieldValues[field.fieldId] || "",
      }));
      formData.set("customValuesJson", JSON.stringify(formattedCustomValues));

      const res = await createOrderAction(prev, formData);
      if (res.success) {
        router.push("/orders");
        router.refresh();
      }
      return res;
    },
    null
  );

  if (customers.length === 0 || services.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-md border border-dashed border-zinc-300 bg-white p-8 text-center dark:border-zinc-700 dark:bg-zinc-950">
        <FileCheck2 className="mx-auto h-9 w-9 text-zinc-400" />
        <h2 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {customers.length === 0 ? "Add a customer first" : "Add a service first"}
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
          {customers.length === 0
            ? "A service application needs a customer profile before it can be created."
            : "A service application needs at least one active service before it can be created."}
        </p>
        <div className="mt-4 flex flex-col items-center justify-center gap-2 sm:flex-row">
          {customers.length === 0 && (
            <Link
              href="/customers"
              className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
            >
              Go to customers
            </Link>
          )}
          {services.length === 0 && (
            <Link
              href="/services"
              className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
            >
              Go to services
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]"
    >
      {state?.error && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300 lg:col-span-2">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* Step 1: Customer */}
        <section className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/60 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-zinc-950">
                1
              </span>
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <User className="h-4 w-4 text-zinc-400" />
                  Customer
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Who is this application for?
                </p>
              </div>
            </div>
            <Link
              href="/customers"
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Manage
            </Link>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Select customer <span className="text-rose-500">*</span>
              </label>
              <input type="hidden" name="customerId" value={selectedCustomerId} />
              <SearchableSelect
                options={customerOptions}
                value={selectedCustomerId}
                onValueChange={setSelectedCustomerId}
                placeholder="Search customer by name or phone..."
                searchPlaceholder="Type name or phone number..."
                triggerClassName="h-10 text-sm"
              />
            </div>

            {selectedCustomer && (
              <div className="rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {selectedCustomer.name}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      {selectedCustomer.phone}
                    </p>
                  </div>
                  <Link
                    href={`/customers/${selectedCustomer.id}`}
                    className="shrink-0 text-xs font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    View profile
                  </Link>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Advance credit
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(customerAdvance)}
                    </span>
                  </div>
                  <div className="rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Outstanding due
                    </span>
                    <span
                      className={
                        customerDue > 0
                          ? "text-xs font-bold text-rose-600 dark:text-rose-400"
                          : "text-xs font-bold text-zinc-600 dark:text-zinc-300"
                      }
                    >
                      {formatCurrency(customerDue)}
                    </span>
                  </div>
                </div>

                {customerDue > 0 && (
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                    <Info className="mt-0.5 h-3 w-3 shrink-0" />
                    <span>
                      This customer already has an outstanding balance. Any unpaid amount on this
                      order will be added to it.
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Step 2: Service & application details */}
        <section className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/60 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-zinc-950">
                2
              </span>
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <FileCheck2 className="h-4 w-4 text-zinc-400" />
                  Service & application details
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Pick the service and capture the required documents.
                </p>
              </div>
            </div>
            <Link
              href="/services"
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Services
            </Link>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Select service <span className="text-rose-500">*</span>
              </label>
              <input type="hidden" name="serviceId" value={selectedServiceId} />
              <SearchableSelect
                options={serviceOptions}
                value={selectedServiceId}
                onValueChange={(val) => {
                  setSelectedServiceId(val);
                  const nextService = services.find((s) => s.id === val);
                  setGovtFee(nextService?.govtFee || 0);
                  setCustomFieldValues({});
                }}
                placeholder="Search service by name..."
                searchPlaceholder="Type service name..."
                triggerClassName="h-10 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-md border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Base fee
                </span>
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(baseCharge)}
                </span>
              </div>
              <div className="rounded-md border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Govt fee
                </span>
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(govtFee)}
                </span>
              </div>
              <div className="rounded-md border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Service total
                </span>
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(baseCharge + govtFee)}
                </span>
              </div>
            </div>

            {/* Dynamic custom fields rendered from the selected service schema */}
            {selectedService?.customFields && selectedService.customFields.length > 0 && (
              <div className="rounded-md border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                    Application inputs
                  </h3>
                  <span className="text-[10px] font-semibold text-zinc-400">
                    {selectedService.customFields.length} field(s)
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {selectedService.customFields.map((field) => {
                    const value = customFieldValues[field.fieldId] || "";
                    const setValue = (next: string) =>
                      setCustomFieldValues((prev) => ({ ...prev, [field.fieldId]: next }));

                    return (
                      <div key={field.fieldId} className="min-w-0">
                        <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          {field.label}
                          {field.required && <span className="text-rose-500"> *</span>}
                        </label>

                        {field.fieldType === "select" ? (
                          <select
                            required={field.required}
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-xs text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                          >
                            <option value="">{field.placeholder || "Select an option"}</option>
                            {(field.options || []).map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : field.fieldType === "boolean" ? (
                          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                            <input
                              type="checkbox"
                              checked={value === "true"}
                              onChange={(e) => setValue(e.target.checked ? "true" : "")}
                              className="h-3.5 w-3.5 accent-zinc-900 dark:accent-zinc-100"
                            />
                            {field.placeholder || "Yes"}
                          </label>
                        ) : field.fieldType === "textarea" ? (
                          <textarea
                            required={field.required}
                            rows={2}
                            placeholder={field.placeholder || `Enter ${field.label}`}
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        ) : (
                          <input
                            type={inputTypeFor(field.fieldType)}
                            required={field.required}
                            placeholder={field.placeholder || `Enter ${field.label}`}
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                          />
                        )}

                        {field.helpText && (
                          <p className="mt-1 text-[10px] text-zinc-400">{field.helpText}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Counter notes / instructions
              </label>
              <textarea
                name="notes"
                rows={2}
                placeholder="Special instructions or document receipt notes..."
                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Step 3: Pricing & settlement */}
      <aside className="space-y-4 lg:sticky lg:top-6">
        <section className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-50/60 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-zinc-950">
              3
            </span>
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <Calculator className="h-4 w-4 text-zinc-400" />
                Payment & settlement
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Review the bill and record the counter payment.
              </p>
            </div>
          </div>

          <div className="space-y-4 p-5">
            {/* Bill breakdown */}
            <div className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50/60 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Base service charge</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(baseCharge)}
                </span>
              </div>
              {heldGovtFee > 0 && (
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span className="flex items-center gap-1">
                    Govt fee / challan
                    <span className="rounded bg-sky-100 px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                      Held
                    </span>
                  </span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {formatCurrency(heldGovtFee)}
                  </span>
                </div>
              )}
              {extraFee > 0 && (
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Extra / urgent fee</span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {formatCurrency(extraFee)}
                  </span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount</span>
                  <span className="font-semibold">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-zinc-200 pt-2 text-sm font-bold text-zinc-900 dark:border-zinc-700 dark:text-zinc-100">
                <span>Total payable</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
             
            </div>

            {/* Govt fee input */}
            <div className="space-y-1.5 ">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Govt fee / challan ({currencySymbol})
                </label>
                <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                  Pass-through
                </span>
              </div>
              <input
                type="number"
                name="govtFee"
                min="0"
                step="0.01"
                value={safeGovtFee}
                onChange={(e) => setGovtFee(Math.max(0, parseFloat(e.target.value) || 0))}
                className="h-10 w-full rounded-md border border-sky-200 bg-white px-3 text-sm font-bold text-zinc-900 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 dark:border-sky-900/60 dark:bg-zinc-950 dark:text-zinc-100"
              />
             
            </div>

            {/* Adjustments */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Extra fee ({currencySymbol})
                </label>
                <input
                  type="number"
                  name="extraFee"
                  min="0"
                  step="0.01"
                  value={extraFee}
                  onChange={(e) => setExtraFee(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Discount ({currencySymbol})
                </label>
                <input
                  type="number"
                  name="discount"
                  min="0"
                  step="0.01"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
            </div>

            {/* Amount received */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Amount received ({currencySymbol} {currencyCode}) <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPaidAmount(totalAmount)}
                    className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Full
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaidAmount(Math.round((totalAmount / 2) * 100) / 100)}
                    className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Half
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaidAmount(0)}
                    className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <input
                type="number"
                name="paidAmount"
                min="0"
                max={totalAmount}
                step="0.01"
                required
                value={paidAmount}
                onChange={(e) =>
                  setPaidAmount(e.target.value === "" ? "" : Math.max(0, parseFloat(e.target.value) || 0))
                }
                className={`h-11 w-full rounded-md border bg-white px-3 text-sm font-bold text-zinc-900 outline-none focus:ring-1 dark:bg-zinc-950 dark:text-white ${
                  paidExceedsTotal
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500"
                    : "border-zinc-200 focus:border-zinc-500 focus:ring-zinc-500 dark:border-zinc-800"
                }`}
              />
              {paidExceedsTotal ? (
                <p className="flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-3 w-3" />
                  Received amount cannot be more than the total payable.
                </p>
              ) : (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Leave at 0 to record the full amount as customer due.
                </p>
              )}
            
            </div>

            {/* Payment method & cash account */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Payment method
                </label>
                <input type="hidden" name="paymentMethod" value={paymentMethod} />
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Credit account
                </label>
                <input type="hidden" name="accountId" value={selectedAccountId} />
                <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Cash drawer" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedAccount && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-900/40">
                <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                  <Wallet className="h-3.5 w-3.5" />
                  {selectedAccount.name} balance
                </span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(selectedAccount.currentBalance)}
                </span>
              </div>
            )}

            {accounts.length === 0 && (
              <p className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  No active cash account was found. The order will be created, but the payment will
                  not be credited to a drawer.
                </span>
              </p>
            )}

            {/* Advance credit applied */}
            {advanceApplied > 0 && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Advance credit applied
                </span>
                <span>-{formatCurrency(advanceApplied)}</span>
              </div>
            )}

            {/* Remaining due / settled indicator */}
            <div
              className={`flex items-center justify-between rounded-md border px-3 py-3 text-xs font-semibold ${
                isFullySettled
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
              }`}
            >
              <span className="flex items-center gap-1.5">
                {isFullySettled ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                {isFullySettled ? "Fully settled" : "Remaining due"}
              </span>
              <span className="text-sm font-bold">{formatCurrency(finalDue)}</span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                disabled={isPending || paidExceedsTotal}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-zinc-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating order...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {numericPaid > 0
                        ? `Create order • Collect ${formatCurrency(numericPaid)}`
                        : "Create order"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <Link
                href="/orders"
                className="flex w-full items-center justify-center rounded-md border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                Cancel
              </Link>
            </div>
          </div>
        </section>
      </aside>
    </form>
  );
}
