"use client";

import React, { useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { cn, formatCompactCurrency, formatCurrency } from "@/lib/utils";
import { getRevenueTrendAction } from "@/actions/dashboard-actions";
import {
  formatDateKeyLabel,
  getDateRangeForDays,
  type RevenueTrendPoint,
} from "@/lib/revenue-trend";
import { useAppSettings } from "@/components/providers/app-settings-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CalendarDays, Loader2, TrendingUp } from "lucide-react";

type PresetKey = "7d" | "14d" | "30d" | "custom";

const PRESETS: { key: Exclude<PresetKey, "custom">; label: string; days: number; title: string }[] = [
  { key: "7d", label: "7D", days: 7, title: "Last 7 days" },
  { key: "14d", label: "14D", days: 14, title: "Last 14 days" },
  { key: "30d", label: "1M", days: 30, title: "Last 30 days" },
];

const emptySubscribe = () => () => {};

interface DashboardChartsProps {
  initialTrend: RevenueTrendPoint[];
  initialFrom: string;
  initialTo: string;
}

export function DashboardCharts({
  initialTrend,
  initialFrom,
  initialTo,
}: DashboardChartsProps) {
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { currencyCode, currencySymbol, timezone } = useAppSettings();

  const [trend, setTrend] = useState<RevenueTrendPoint[]>(initialTrend);
  const [range, setRange] = useState({ from: initialFrom, to: initialTo });
  const [fromInput, setFromInput] = useState(initialFrom);
  const [toInput, setToInput] = useState(initialTo);
  const [activePreset, setActivePreset] = useState<PresetKey>("30d");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const requestIdRef = useRef(0);

  const totalRevenue = useMemo(
    () => trend.reduce((sum, point) => sum + point.revenue, 0),
    [trend]
  );

  const trendByDate = useMemo(() => {
    const map = new Map<string, RevenueTrendPoint>();
    for (const point of trend) map.set(point.date, point);
    return map;
  }, [trend]);

  const rangeLabel = useMemo(
    () => `${formatDateKeyLabel(range.from)} – ${formatDateKeyLabel(range.to)}`,
    [range.from, range.to]
  );

  function loadRange(from: string, to: string, preset: PresetKey) {
    if (!from || !to) {
      setError("Choose both a start and an end date.");
      return;
    }
    if (to < from) {
      setError("The end date must be on or after the start date.");
      return;
    }

    const previousPreset = activePreset;
    const requestId = ++requestIdRef.current;

    setError(null);
    setActivePreset(preset);

    startTransition(async () => {
      try {
        const result = await getRevenueTrendAction(from, to);
        if (requestId !== requestIdRef.current) return;

        if (!result.success) {
          setActivePreset(previousPreset);
          setError(result.error);
          return;
        }

        setTrend(result.data);
        setRange({ from: result.from, to: result.to });
        setFromInput(result.from);
        setToInput(result.to);
      } catch {
        if (requestId !== requestIdRef.current) return;
        setActivePreset(previousPreset);
        setError("Could not load the revenue trend. Please try again.");
      }
    });
  }

  function applyPreset(preset: (typeof PRESETS)[number]) {
    const nextRange = getDateRangeForDays(preset.days, timezone);
    setFromInput(nextRange.from);
    setToInput(nextRange.to);
    loadRange(nextRange.from, nextRange.to, preset.key);
  }

  function applyCustomRange() {
    loadRange(fromInput, toInput, "custom");
  }

  if (!isMounted) {
    return <DashboardChartSkeleton />;
  }

  return (
    <div
      className="rounded-md border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-950 animate-in fade-in slide-in-from-bottom-2"
      style={{ animationDelay: "120ms", animationFillMode: "both" }}
    >
      <div className="mb-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 border border-zinc-200/70 dark:border-zinc-800">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
                Revenue Trend
              </h3>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Daily revenue from {rangeLabel}
                {isPending && (
                  <span className="ml-2 inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Updating
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 w-fit">
            <span className="h-2 w-2 rounded-full bg-zinc-800 dark:bg-zinc-200" />
            Revenue
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-900 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((preset) => (
                <Button
                  key={preset.key}
                  type="button"
                  size="sm"
                  variant={activePreset === preset.key ? "default" : "outline"}
                  className="h-8 px-3 text-xs"
                  onClick={() => applyPreset(preset)}
                  disabled={isPending}
                  aria-pressed={activePreset === preset.key}
                  title={preset.title}
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            <span className="mx-1 hidden h-5 w-px bg-zinc-200 dark:bg-zinc-800 sm:block" />

            <div className="flex w-full items-center gap-1.5 sm:w-auto">
              <Input
                type="date"
                aria-label="Revenue trend start date"
                value={fromInput}
                max={toInput || undefined}
                disabled={isPending}
                onChange={(event) => {
                  setFromInput(event.target.value);
                  setActivePreset("custom");
                  setError(null);
                }}
                className="h-8 min-w-0 flex-1 text-xs sm:w-[148px] sm:flex-none dark:[color-scheme:dark]"
              />
              <span className="text-xs text-zinc-400 dark:text-zinc-500">to</span>
              <Input
                type="date"
                aria-label="Revenue trend end date"
                value={toInput}
                min={fromInput || undefined}
                disabled={isPending}
                onChange={(event) => {
                  setToInput(event.target.value);
                  setActivePreset("custom");
                  setError(null);
                }}
                className="h-8 min-w-0 flex-1 text-xs sm:w-[148px] sm:flex-none dark:[color-scheme:dark]"
              />
              <Button
                type="button"
                size="sm"
                variant={activePreset === "custom" ? "default" : "outline"}
                className="h-8 shrink-0 px-3 text-xs"
                onClick={applyCustomRange}
                disabled={isPending || !fromInput || !toInput}
              >
                Apply
              </Button>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 w-fit">
            <CalendarDays className="h-3.5 w-3.5" />
            <span className="text-zinc-500 dark:text-zinc-400">Range total</span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(totalRevenue, { currencyCode, currencySymbol })}
            </span>
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
        )}
      </div>

      <div
        className={cn(
          "relative h-[280px] w-full transition-opacity duration-200 sm:h-[340px]",
          isPending && "opacity-50"
        )}
        aria-busy={isPending}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#71717a" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#71717a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="currentColor"
              className="text-zinc-200 dark:text-zinc-800"
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              minTickGap={26}
              interval="preserveStartEnd"
              tick={{ fontSize: 12, fill: "#71717a" }}
              tickFormatter={(value) => {
                const point = trendByDate.get(String(value));
                if (!point) return String(value);
                return trend.length <= 7 ? point.weekday : point.label;
              }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#71717a" }}
              tickFormatter={(value) =>
                formatCompactCurrency(Number(value), { currencyCode, currencySymbol })
              }
              width={64}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: "#a1a1aa", strokeWidth: 1, strokeDasharray: "4 4" }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#52525b"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorRevenue)"
              dot={
                trend.length <= 7
                  ? { r: 2.5, strokeWidth: 0, fill: "#52525b" }
                  : false
              }
              activeDot={{ r: 5, fill: "#3f3f46", stroke: "#fff", strokeWidth: 2 }}
              animationDuration={450}
            />
          </AreaChart>
        </ResponsiveContainer>

        {totalRevenue === 0 && !isPending && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
            <div className="rounded-md border border-zinc-200 bg-white/90 px-3 py-2 text-center text-xs text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90 dark:text-zinc-400">
              No revenue recorded in this date range.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

type RevenueTooltipEntry = {
  color?: string;
  stroke?: string;
  name?: string;
  value?: number | string;
  payload?: RevenueTrendPoint;
};

type RevenueTooltipProps = {
  active?: boolean;
  payload?: RevenueTooltipEntry[];
};

function CustomTooltip({ active, payload }: RevenueTooltipProps) {
  const { currencyCode, currencySymbol } = useAppSettings();

  if (!active || !payload || !payload.length) return null;

  const point = payload[0]?.payload;

  return (
    <div className="rounded-md border border-zinc-200 bg-white/95 p-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 min-w-[170px]">
      <p className="mb-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
        {point?.fullLabel ?? point?.label ?? "Revenue"}
      </p>
      <div className="space-y-1.5">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.stroke }}
              />
              <span className="text-zinc-500 dark:text-zinc-400">{entry.name}</span>
            </div>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 font-mono">
              {formatCurrency(Number(entry.value ?? 0), { currencyCode, currencySymbol })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardChartSkeleton() {
  return (
    <div className="rounded-md border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-md bg-zinc-200/80 dark:bg-zinc-800 animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-zinc-200/80 dark:bg-zinc-800 animate-pulse" />
              <div className="h-3 w-56 max-w-[60vw] rounded bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
            </div>
          </div>
          <div className="h-7 w-20 rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
        </div>
        <div className="flex flex-col gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-900 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="h-8 w-12 rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
            <div className="h-8 w-12 rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
            <div className="h-8 w-12 rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
            <div className="ml-2 h-8 w-[148px] rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
            <div className="h-8 w-[148px] rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
          </div>
          <div className="h-7 w-36 rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
        </div>
      </div>
      <div className="h-[280px] sm:h-[340px] w-full rounded-md border border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/30 p-4">
        <div className="h-full w-full animate-pulse rounded bg-gradient-to-t from-zinc-200/70 to-transparent dark:from-zinc-800/60" />
      </div>
    </div>
  );
}
