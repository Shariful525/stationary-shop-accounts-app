import React from "react";
import { requireAuth } from "@/lib/auth/rbac";
import prisma from "@/lib/prisma";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { OrderStatus, LedgerEntryType } from "@prisma/client";
import { getAppSettings } from "@/lib/app-settings";
import {
  buildRevenueTrend,
  getDateRangeForDays,
  getTodayDateKey,
  getZonedDayBounds,
  resolveTimeZone,
} from "@/lib/revenue-trend";
import { getGovtFeeCollected, getShopRevenue } from "@/lib/govt-fee";

export default async function DashboardPage() {
  const user = await requireAuth();
  const settings = await getAppSettings();

  // Start and end of today in the shop's configured timezone.
  const todayKey = getTodayDateKey(settings.timezone);
  const todayBounds = getZonedDayBounds(todayKey, todayKey, settings.timezone);
  const today = todayBounds.start;
  const todayEnd = todayBounds.end;

  // Default revenue trend window: the last 30 days in the shop's timezone.
  const defaultTrendRange = getDateRangeForDays(30, settings.timezone);
  const trendBounds = getZonedDayBounds(
    defaultTrendRange.from,
    defaultTrendRange.to,
    settings.timezone
  );

  // Parallel data fetching for maximum performance
  const [
    cashDrawer,
    customersCount,
    pendingOrdersCount,
    completedOrdersCount,
    todayExpenses,
    totalExpensesAggregate,
    totalWithdrawalsAggregate,
    paidOrders,
    recentOrders,
    recentLedger,
    trendOrders,
  ] = await Promise.all([
    prisma.cashAccount.findFirst({
      where: { isActive: true },
    }),
    prisma.customer.count(),
    prisma.serviceOrder.count({
      where: {
        status: { in: [OrderStatus.PENDING, OrderStatus.IN_PROGRESS] },
      },
    }),
    prisma.serviceOrder.count({
      where: { status: OrderStatus.COMPLETED },
    }),
    prisma.expense.aggregate({
      where: { date: { gte: today, lte: todayEnd } },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
    }),
    prisma.ledgerEntry.aggregate({
      where: { type: LedgerEntryType.WITHDRAWAL },
      _sum: { amount: true },
    }),
    prisma.serviceOrder.findMany({
      select: { paidAmount: true, govtFee: true },
    }),
    prisma.serviceOrder.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true, phone: true } },
        service: { select: { name: true } },
      },
    }),
    prisma.ledgerEntry.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        account: { select: { name: true } },
      },
    }),
    prisma.serviceOrder.findMany({
      where: { createdAt: { gte: trendBounds.start, lte: trendBounds.end } },
      select: { createdAt: true, paidAmount: true, govtFee: true },
    }),
  ]);

  const initialTrend = buildRevenueTrend(
    trendOrders,
    defaultTrendRange.from,
    defaultTrendRange.to,
    settings.timezone
  );

  // Govt fees are pass-through money, so only the shop's own share is revenue.
  const totalRevenue = paidOrders.reduce(
    (sum, order) => sum + getShopRevenue(order.govtFee, order.paidAmount),
    0
  );
  const govtFeeHeld = paidOrders.reduce(
    (sum, order) => sum + getGovtFeeCollected(order.govtFee, order.paidAmount),
    0
  );

  const kpiStats = {
    cashDrawerBalance: cashDrawer?.currentBalance || 0,
    totalRevenue,
    govtFeeHeld,
    totalExpenses: totalExpensesAggregate._sum.amount || 0,
    totalWithdrawals: totalWithdrawalsAggregate._sum.amount || 0,
    activeCustomers: customersCount,
    pendingOrders: pendingOrdersCount,
    completedOrders: completedOrdersCount,
    todayExpenses: todayExpenses._sum.amount || 0,
  };

  const mappedRecentOrders = recentOrders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customer.name,
    customerPhone: o.customer.phone,
    serviceName: o.service.name,
    totalAmount: o.totalAmount,
    paidAmount: o.paidAmount,
    dueAmount: o.dueAmount,
    status: o.status,
    paymentStatus: o.paymentStatus,
    createdAt: o.createdAt,
  }));

  const mappedRecentLedger = recentLedger.map((l) => ({
    id: l.id,
    entryNumber: l.entryNumber,
    accountName: l.account.name,
    type: l.type,
    amount: l.amount,
    direction: l.direction as "INFLOW" | "OUTFLOW",
    note: l.note || "Transaction recorded",
    createdAt: l.createdAt,
  }));

  const formattedDate = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: resolveTimeZone(settings.timezone),
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Welcome back, <span className="font-medium text-zinc-700 dark:text-zinc-200">{user.name}</span>. Here&apos;s your business overview.
          </p>
        </div>
        <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-900 px-3 py-2 rounded-md border border-zinc-200 dark:border-zinc-800 w-fit">
          {formattedDate}
        </div>
      </div>

      <KpiCards stats={kpiStats} />

      <DashboardCharts
        initialTrend={initialTrend}
        initialFrom={defaultTrendRange.from}
        initialTo={defaultTrendRange.to}
      />

      <RecentActivity orders={mappedRecentOrders} ledger={mappedRecentLedger} />
    </div>
  );
}
