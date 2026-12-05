import React from "react";

export function DashboardKpiSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-md border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-3 flex-1">
              <div className="h-3 w-24 rounded bg-zinc-200/80 dark:bg-zinc-800 animate-pulse" />
              <div className="h-8 w-28 rounded bg-zinc-200/80 dark:bg-zinc-800 animate-pulse" />
            </div>
            <div className="h-10 w-10 rounded-md bg-zinc-100 dark:bg-zinc-800/80 animate-pulse" />
          </div>
          <div className="mt-4 h-3 w-36 rounded bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
        </div>
      ))}
    </div>
  );
}

export function DashboardTableSkeleton({ rows = 5, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden">
      <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-md bg-zinc-200/80 dark:bg-zinc-800 animate-pulse" />
          <div className="space-y-2">
            <div className="h-4 w-36 rounded bg-zinc-200/80 dark:bg-zinc-800 animate-pulse" />
            <div className="h-3 w-52 max-w-[45vw] rounded bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
          </div>
        </div>
        <div className="h-3 w-16 rounded bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
      </div>
      <div className="p-4 space-y-3">
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, i) => (
            <div key={i} className="h-3 rounded bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, row) => (
          <div key={row} className="grid gap-3 items-center" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }).map((__, col) => (
              <div
                key={col}
                className="h-4 rounded bg-zinc-200/70 dark:bg-zinc-800 animate-pulse"
                style={{ width: `${70 + ((row + col) % 3) * 10}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div className="space-y-2">
          <div className="h-8 w-40 rounded bg-zinc-200/80 dark:bg-zinc-800 animate-pulse" />
          <div className="h-4 w-72 max-w-[80vw] rounded bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
        </div>
        <div className="h-9 w-44 rounded-md bg-zinc-100 dark:bg-zinc-800/70 animate-pulse" />
      </div>
      <DashboardKpiSkeleton />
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
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7"><DashboardTableSkeleton rows={5} columns={6} /></div>
        <div className="xl:col-span-5"><DashboardTableSkeleton rows={5} columns={3} /></div>
      </div>
    </div>
  );
}
