import React from "react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { OrderStatus, PaymentStatus, LedgerEntryType } from "@prisma/client";
import {
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownLeft,
  FileText,
  BookOpen,
} from "lucide-react";
import Link from "next/link";

export interface RecentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  serviceName: string;
  totalAmount: number;
  paidAmount?: number;
  dueAmount?: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: Date;
}

export interface RecentLedger {
  id: string;
  entryNumber: string;
  accountName: string;
  type: LedgerEntryType;
  amount: number;
  direction: "INFLOW" | "OUTFLOW";
  note: string;
  createdAt: Date;
}

export function RecentActivity({
  orders,
  ledger,
}: {
  orders: RecentOrder[];
  ledger: RecentLedger[];
}) {
  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.COMPLETED:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <CheckCircle2 className="h-3 w-3" /> Completed
          </span>
        );
      case OrderStatus.READY_FOR_DELIVERY:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100">
            Ready
          </span>
        );
      case OrderStatus.IN_PROGRESS:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
            <Clock className="h-3 w-3" /> In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            Pending
          </span>
        );
    }
  };

  const getPaymentBadge = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID:
        return (
          <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            PAID
          </span>
        );
      case PaymentStatus.PARTIAL:
        return (
          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
            PARTIAL
          </span>
        );
      default:
        return (
          <span className="rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
            DUE
          </span>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-in fade-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: "180ms", animationFillMode: "both" }}>
      <div className="xl:col-span-7 rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden flex flex-col">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 border border-zinc-200/70 dark:border-zinc-800 shrink-0">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Recent Service Records
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                Latest orders, workflow status, and billing
              </p>
            </div>
          </div>
          <Link
            href="/orders"
            className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors shrink-0"
          >
            View all
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="py-14 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No recent service orders found.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm whitespace-nowrap">
              <thead className="bg-zinc-50/90 border-b border-zinc-200 text-zinc-600 dark:bg-zinc-900/60 dark:border-zinc-800 dark:text-zinc-300">
                <tr>
                  <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide">Order / Time</th>
                  <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide">Customer</th>
                  <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide">Service</th>
                  <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide">Status</th>
                  <th className="h-11 px-4 align-middle text-right font-semibold text-xs tracking-wide">Amount</th>
                  <th className="h-11 px-4 align-middle text-center font-semibold text-xs tracking-wide">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                  >
                    <td className="px-4 py-3 align-middle">
                      <div className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                        {order.orderNumber}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {formatDateTime(order.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100">
                        {order.customerName}
                      </div>
                      {order.customerPhone && (
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                          {order.customerPhone}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 align-middle max-w-[180px]">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate block">
                        {order.serviceName}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-middle">{getStatusBadge(order.status)}</td>
                    <td className="px-4 py-3 align-middle text-right font-semibold text-zinc-900 dark:text-zinc-100 font-mono">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3 align-middle text-center">
                      {getPaymentBadge(order.paymentStatus)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="xl:col-span-5 rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden flex flex-col">
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 border border-zinc-200/70 dark:border-zinc-800 shrink-0">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Cash Ledger Audit
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                Recent inflows and outflows
              </p>
            </div>
          </div>
          <Link
            href="/ledger"
            className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors shrink-0"
          >
            Full ledger
          </Link>
        </div>

        {ledger.length === 0 ? (
          <div className="py-14 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No recent ledger entries found.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm whitespace-nowrap">
              <thead className="bg-zinc-50/90 border-b border-zinc-200 text-zinc-600 dark:bg-zinc-900/60 dark:border-zinc-800 dark:text-zinc-300">
                <tr>
                  <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide">Entry / Time</th>
                  <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide">Description</th>
                  <th className="h-11 px-4 align-middle text-right font-semibold text-xs tracking-wide">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {ledger.map((entry) => {
                  const isInflow = entry.direction === "INFLOW";
                  return (
                    <tr
                      key={entry.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                    >
                      <td className="px-4 py-3 align-middle">
                        <div className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                          {entry.entryNumber}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {formatDateTime(entry.createdAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-middle max-w-[220px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                              isInflow
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                                : "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
                            }`}
                          >
                            {isInflow ? (
                              <ArrowDownLeft className="h-3 w-3" />
                            ) : (
                              <ArrowUpRight className="h-3 w-3" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="font-medium text-zinc-800 dark:text-zinc-200 truncate">
                              {entry.note}
                            </div>
                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {entry.accountName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td
                        className={`px-4 py-3 align-middle text-right font-semibold font-mono ${
                          isInflow
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isInflow ? "+" : "-"}
                        {formatCurrency(entry.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
