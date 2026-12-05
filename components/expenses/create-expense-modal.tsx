"use client";

import React, { useActionState, useState } from "react";
import { useAppSettings } from "@/components/providers/app-settings-provider";
import { useRouter } from "next/navigation";
import { createExpenseAction, ExpenseActionResult } from "@/actions/expense-actions";
import { formatCurrency } from "@/lib/utils";
import { ReceiptText, X, AlertCircle, Loader2, Tag } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface Category {
  id: string;
  name: string;
}

interface CashAccount {
  id: string;
  name: string;
  currentBalance: number;
}

export function CreateExpenseModal({
  categories,
  accounts,
}: {
  categories: Category[];
  accounts: CashAccount[];
}) {
  const router = useRouter();
  const { currencySymbol, currencyCode } = useAppSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id || "");

  const [state, formAction, isPending] = useActionState(
    async (prev: ExpenseActionResult | null, formData: FormData) => {
      const res = await createExpenseAction(prev, formData);
      if (res.success) {
        router.refresh();
        setIsOpen(false);
        setIsCustomCategory(false);
        setCustomCategoryName("");
      }
      return res;
    },
    null
  );

  return (
    <>
      <Button
        onClick={() => {
          setIsCustomCategory(false);
          setCustomCategoryName("");
          setSelectedCategoryId(categories[0]?.id || "");
          setIsOpen(true);
        }}
        className="gap-2"
      >
        <ReceiptText className="h-4 w-4" />
        <span>Record expense</span>
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-sm">
          <div className="relative flex w-full max-w-lg max-h-[90vh] flex-col overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50/70 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex items-center gap-3">
                <div className="rounded-md bg-rose-50 p-2.5 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                  <ReceiptText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">Record shop expense</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Deducts from cash drawer and logs an outflow</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-md p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form action={formAction} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                {state?.error && (
                  <div className="flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{state.error}</span>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Expense title *</label>
                  <input
                    type="text"
                    name="title"
                    required
                    placeholder="e.g. A4 paper, electricity bill"
                    className="flex h-9 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-zinc-300"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Category *</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomCategory(!isCustomCategory);
                        if (!isCustomCategory) setCustomCategoryName("");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-100"
                    >
                      <Tag className="h-3 w-3" />
                      <span>{isCustomCategory ? "Choose from list" : "Add new category"}</span>
                    </button>
                  </div>

                  {isCustomCategory ? (
                    <div>
                      <input
                        type="text"
                        name="customCategoryName"
                        required
                        value={customCategoryName}
                        onChange={(e) => setCustomCategoryName(e.target.value)}
                        placeholder="Type a category name"
                        className="flex h-9 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-zinc-300"
                        autoFocus
                      />
                      <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">This category will be saved for future expenses.</p>
                    </div>
                  ) : (
                    <>
                      <input type="hidden" name="categoryId" value={selectedCategoryId} />
                      <Select
                        value={selectedCategoryId}
                        onValueChange={(val) => {
                          if (val === "__NEW__") {
                            setIsCustomCategory(true);
                            setCustomCategoryName("");
                          } else {
                            setSelectedCategoryId(val);
                          }
                        }}
                      >
                        <SelectTrigger className="h-9 text-sm">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                          <SelectItem value="__NEW__" className="font-medium text-zinc-900 dark:text-zinc-100">
                            + Add new category...
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Amount ({currencySymbol} {currencyCode}) *</label>
                    <input
                      type="number"
                      step="0.01"
                      name="amount"
                      min="1"
                      required
                      placeholder="0.00"
                      className="flex h-9 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-zinc-300"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Date</label>
                    <input
                      type="date"
                      name="date"
                      defaultValue={new Date().toISOString().split("T")[0]}
                      className="flex h-9 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-zinc-300"
                    />
                  </div>
                </div>

                <input type="hidden" name="accountId" value={accounts[0]?.id || ""} />
                <input type="hidden" name="paymentMethod" value="CASH" />
                <div className="flex flex-col gap-1.5 rounded-md border border-zinc-200 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
                    Paid from: <span className="font-medium text-zinc-900 dark:text-zinc-100">{accounts[0]?.name || "Shop Cash Drawer"}</span>
                  </span>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Balance: {formatCurrency(accounts[0]?.currentBalance || 0)}
                  </span>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">Note (optional)</label>
                  <textarea
                    name="note"
                    rows={2}
                    placeholder="Receipt number, supplier, or remarks..."
                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-zinc-300"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse items-center justify-end gap-2 border-t border-zinc-200 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/40 sm:flex-row sm:p-5">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto">Cancel</Button>
                <Button type="submit" disabled={isPending} variant="destructive" className="w-full sm:w-auto">
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save expense
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

