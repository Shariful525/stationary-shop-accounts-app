import React from "react";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";
import { TrendingUp, Receipt, Users, ArrowUpRight, Landmark } from "lucide-react";

interface KpiStats {
  cashDrawerBalance?: number;
  totalExpenses: number;
  totalWithdrawals: number;
  totalRevenue: number;
  govtFeeHeld?: number;
  activeCustomers: number;
  todayExpenses: number;
}

export function KpiCards({ stats }: { stats: KpiStats }) {
  const cards = [
    {
      title: "All-time Revenue",
      value: formatCompactCurrency(stats.totalRevenue),
      fullValue: formatCurrency(stats.totalRevenue),
      description: "Shop service income (excludes govt fees)",
      icon: TrendingUp,
      iconWrap:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
      valueClass: "text-zinc-900 dark:text-zinc-100",
    },
    {
      title: "Govt Fee Held",
      value: formatCompactCurrency(stats.govtFeeHeld || 0),
      fullValue: formatCurrency(stats.govtFeeHeld || 0),
      description: "Held for govt offices (not our income)",
      icon: Landmark,
      iconWrap:
        "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400",
      valueClass: "text-zinc-900 dark:text-zinc-100",
    },
    {
      title: "Total Expenses",
      value: formatCompactCurrency(stats.totalExpenses),
      fullValue: formatCurrency(stats.totalExpenses),
      description: `Today: ${formatCurrency(stats.todayExpenses)}`,
      icon: Receipt,
      iconWrap:
        "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400",
      valueClass: "text-zinc-900 dark:text-zinc-100",
    },
    {
      title: "Total Withdrawals",
      value: formatCompactCurrency(stats.totalWithdrawals),
      fullValue: formatCurrency(stats.totalWithdrawals),
      description: "Cash withdrawn from shop",
      icon: ArrowUpRight,
      iconWrap:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
      valueClass: "text-zinc-900 dark:text-zinc-100",
    },
    {
      title: "Active Customers",
      value: formatCompactNumberSafe(stats.activeCustomers),
      fullValue: String(stats.activeCustomers),
      description: "Registered in database",
      icon: Users,
      iconWrap: "bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400",
      valueClass: "text-zinc-900 dark:text-zinc-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="rounded-md border border-zinc-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 dark:hover:border-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 animate-in fade-in slide-in-from-bottom-2"
            style={{
              animationDelay: `${idx * 60}ms`,
              animationFillMode: "both",
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
                  {card.title}
                </p>
                <p
                  className={`mt-2 text-2xl sm:text-3xl leading-none font-extrabold tracking-tight font-mono ${card.valueClass}`}
                  title={card.fullValue}
                >
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${card.iconWrap}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p
              className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 truncate"
              title={card.description}
            >
              {card.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function formatCompactNumberSafe(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000_000) return `${trimNum(abs / 1_000_000_000_000)}T`;
  if (abs >= 1_000_000_000) return `${trimNum(abs / 1_000_000_000)}B`;
  if (abs >= 1_000_000) return `${trimNum(abs / 1_000_000)}M`;
  if (abs >= 1_000) return `${trimNum(abs / 1_000)}K`;
  return String(value);
}

function trimNum(n: number) {
  const fixed = n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2);
  return fixed.replace(/\.0+$|(\.[0-9]*[1-9])0+$/, "$1");
}
