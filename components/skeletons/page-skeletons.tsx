import React from "react";

/* -------------------------------------------------------------------------- */
/*  Shared skeleton primitives                                                */
/* -------------------------------------------------------------------------- */

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-zinc-200/80 dark:bg-zinc-800 ${className}`}
    />
  );
}

export function PageHeaderSkeleton({
  action = true,
  badge = true,
  description = true,
}: {
  action?: boolean;
  badge?: boolean;
  description?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-56 sm:w-72" />
          {badge && <Skeleton className="h-5 w-20 rounded-full" />}
        </div>
        {description && <Skeleton className="h-3.5 w-80 max-w-[80vw]" />}
      </div>
      {action && <Skeleton className="h-10 w-40 shrink-0 rounded-md" />}
    </div>
  );
}

export function StatCardsSkeleton({
  count = 4,
  gridClassName = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
}: {
  count?: number;
  gridClassName?: string;
}) {
  return (
    <div className={`grid gap-4 ${gridClassName}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-md border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-5 rounded-md" />
          </div>
          <Skeleton className="mt-3 h-8 w-32" />
          <Skeleton className="mt-2 h-3 w-36 max-w-full" />
        </div>
      ))}
    </div>
  );
}

export function TableFiltersSkeleton({
  selects = 2,
  indicator = true,
}: {
  selects?: number;
  indicator?: boolean;
}) {
  return (
    <div className="space-y-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Skeleton className="h-10 flex-1 rounded-md" />
        <div className="flex flex-col gap-2 sm:flex-row">
          {Array.from({ length: selects }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-md sm:w-48" />
          ))}
        </div>
      </div>
      {indicator && (
        <div className="flex items-center justify-between border-t border-zinc-100 pt-2 dark:border-zinc-800/60">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-3 w-24" />
        </div>
      )}
    </div>
  );
}

export function TableRowsSkeleton({
  columns = 6,
  rows = 8,
  pagination = true,
}: {
  columns?: number;
  rows?: number;
  pagination?: boolean;
}) {
  const gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;

  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[720px]">
          <div
            className="grid h-11 items-center gap-4 border-b border-zinc-200 bg-zinc-50/90 px-4 dark:border-zinc-800 dark:bg-zinc-900/60"
            style={{ gridTemplateColumns }}
          >
            {Array.from({ length: columns }).map((_, i) => (
              <Skeleton key={i} className="h-3 w-16 max-w-full" />
            ))}
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {Array.from({ length: rows }).map((_, row) => (
              <div
                key={row}
                className="grid items-center gap-4 px-4 py-4"
                style={{ gridTemplateColumns }}
              >
                {Array.from({ length: columns }).map((__, col) => (
                  <div key={col} className="min-w-0">
                    <div
                      className="h-4 animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-800"
                      style={{ width: `${70 + ((row + col) % 3) * 10}%` }}
                    />
                    {col === 0 && (
                      <div className="mt-1.5 h-2.5 w-1/2 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      {pagination && (
        <div className="flex flex-col gap-3 border-t border-zinc-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
          <Skeleton className="h-3 w-44" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="h-8 w-16 rounded-md" />
            <Skeleton className="h-8 w-8 rounded-md" />
            <Skeleton className="h-8 w-8 rounded-md" />
          </div>
        </div>
      )}
    </>
  );
}

export function TableCardSkeleton({
  columns = 6,
  rows = 8,
  selects = 2,
  filters = true,
  pagination = true,
}: {
  columns?: number;
  rows?: number;
  selects?: number;
  filters?: boolean;
  pagination?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      {filters && <TableFiltersSkeleton selects={selects} />}
      <TableRowsSkeleton columns={columns} rows={rows} pagination={pagination} />
    </div>
  );
}

export function CardSkeleton({
  icon = true,
  titleWidth = "w-32",
  descriptionWidth = "w-52",
  footer = false,
  children,
  className = "",
}: {
  icon?: boolean;
  titleWidth?: string;
  descriptionWidth?: string;
  footer?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 ${className}`}
    >
      {icon && (
        <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <Skeleton className="h-9 w-9 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className={`h-4 ${titleWidth}`} />
            <Skeleton className={`h-3 ${descriptionWidth} max-w-full`} />
          </div>
        </div>
      )}
      <div className="space-y-4 p-5">{children}</div>
      {footer && (
        <div className="border-t border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
      )}
    </section>
  );
}

export function FieldSkeleton({
  labelWidth = "w-24",
  tall = false,
}: {
  labelWidth?: string;
  tall?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Skeleton className={`h-3 ${labelWidth}`} />
      <Skeleton className={`w-full rounded-md ${tall ? "h-20" : "h-10"}`} />
    </div>
  );
}

export function NumberedCardSkeleton({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-50/60 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/40">
        <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56 max-w-full" />
        </div>
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Customers                                                                 */
/* -------------------------------------------------------------------------- */

export function CustomersPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <PageHeaderSkeleton />
      <div className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Skeleton className="h-10 flex-1 rounded-md" />
          <Skeleton className="h-10 w-full rounded-md md:w-56" />
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2 dark:border-zinc-800">
          <Skeleton className="h-3 w-44" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <TableRowsSkeleton columns={6} rows={8} />
      </div>
    </div>
  );
}

export function CustomerDetailPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <Skeleton className="mt-1 h-9 w-9 shrink-0 rounded-md" />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-8 w-52" />
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-64 max-w-[70vw]" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-10 w-40 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
          <Skeleton className="h-9 w-9 rounded-md" />
        </div>
      </div>

      {/* Balance / stats summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="h-3.5 w-3.5 rounded-sm" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="mt-2 h-6 w-24" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: profile + services + documents */}
        <div className="space-y-6 lg:col-span-1">
          <div className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2 border-b border-zinc-200 p-4 dark:border-zinc-800">
              <Skeleton className="h-4 w-4 rounded-sm" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="p-4">
              <div className="mb-4 flex items-center gap-3">
                <Skeleton className="h-14 w-14 shrink-0 rounded-md" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <Skeleton className="h-6 w-6 shrink-0 rounded" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-2.5 w-20" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2 border-b border-zinc-200 p-4 dark:border-zinc-800">
              <Skeleton className="h-4 w-4 rounded-sm" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-2 p-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-2 rounded-md border border-zinc-100 px-3 py-2 dark:border-zinc-800"
                >
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-2.5 w-20" />
                  </div>
                  <Skeleton className="h-4 w-8 rounded-full" />
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2 border-b border-zinc-200 p-4 dark:border-zinc-800">
              <Skeleton className="h-4 w-4 rounded-sm" />
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="space-y-3 p-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-2">
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-36" />
                    <Skeleton className="h-2.5 w-20" />
                  </div>
                  <Skeleton className="h-3 w-10" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: order history */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-4 rounded-sm" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <TableRowsSkeleton columns={7} rows={5} pagination={false} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Expenses                                                                  */
/* -------------------------------------------------------------------------- */

export function ExpensesPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <PageHeaderSkeleton />
      <StatCardsSkeleton count={3} gridClassName="grid-cols-1 sm:grid-cols-3" />
      <TableCardSkeleton columns={7} rows={8} selects={2} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Ledger                                                                    */
/* -------------------------------------------------------------------------- */

export function LedgerPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <PageHeaderSkeleton />
      <StatCardsSkeleton count={4} />
      <TableCardSkeleton columns={7} rows={8} selects={2} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Orders                                                                    */
/* -------------------------------------------------------------------------- */

export function OrdersPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <PageHeaderSkeleton />
      <TableCardSkeleton columns={9} rows={8} selects={2} />
    </div>
  );
}

export function NewOrderPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="mx-auto flex max-w-6xl items-start gap-3">
        <Skeleton className="mt-0.5 h-9 w-9 shrink-0 rounded-md" />
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-3.5 w-96 max-w-[70vw]" />
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <NumberedCardSkeleton>
            <FieldSkeleton labelWidth="w-28" />
            <div className="rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </NumberedCardSkeleton>

          <NumberedCardSkeleton>
            <FieldSkeleton labelWidth="w-24" />
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-md border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/40"
                >
                  <Skeleton className="h-2.5 w-16" />
                  <Skeleton className="mt-2 h-4 w-20" />
                </div>
              ))}
            </div>
            <div className="rounded-md border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
              <Skeleton className="h-3 w-28" />
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FieldSkeleton labelWidth="w-20" />
                <FieldSkeleton labelWidth="w-24" />
              </div>
            </div>
          </NumberedCardSkeleton>
        </div>

        <aside className="space-y-4">
          <NumberedCardSkeleton>
            <div className="space-y-2 rounded-md border border-zinc-200 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-3">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
            <FieldSkeleton labelWidth="w-24" />
            <FieldSkeleton labelWidth="w-28" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-10 rounded-md" />
              <Skeleton className="h-10 rounded-md" />
            </div>
            <Skeleton className="h-10 w-full rounded-md" />
          </NumberedCardSkeleton>
        </aside>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Services                                                                  */
/* -------------------------------------------------------------------------- */

export function ServicesPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <PageHeaderSkeleton />
      <div className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Skeleton className="h-10 flex-1 rounded-md" />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Skeleton className="h-10 w-full rounded-md sm:w-52" />
            <Skeleton className="h-10 w-full rounded-md sm:w-40" />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2 dark:border-zinc-800">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <TableRowsSkeleton columns={8} rows={8} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Users                                                                     */
/* -------------------------------------------------------------------------- */

export function UsersPageSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <PageHeaderSkeleton />
      <div className="rounded-md border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
        <div className="flex items-start gap-3">
          <Skeleton className="h-9 w-9 shrink-0 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-56 max-w-full" />
            <Skeleton className="h-3 w-full max-w-3xl" />
            <Skeleton className="h-3 w-2/3 max-w-xl" />
          </div>
        </div>
      </div>
      <TableCardSkeleton columns={7} rows={8} selects={2} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Shop settings                                                             */
/* -------------------------------------------------------------------------- */

export function SettingsPageSkeleton() {
  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-5 w-28 rounded-full" />
        </div>
        <Skeleton className="h-3.5 w-96 max-w-[80vw]" />
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <CardSkeleton titleWidth="w-32" descriptionWidth="w-64">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <FieldSkeleton labelWidth="w-32" />
              </div>
              <FieldSkeleton labelWidth="w-28" />
              <FieldSkeleton labelWidth="w-24" />
              <div className="md:col-span-2">
                <FieldSkeleton labelWidth="w-24" tall />
              </div>
            </div>
          </CardSkeleton>

          <div className="space-y-5">
            <CardSkeleton titleWidth="w-36" descriptionWidth="w-56">
              <FieldSkeleton labelWidth="w-28" tall />
              <div className="flex items-center justify-between gap-3 rounded-md border border-zinc-200 px-3.5 py-3 dark:border-zinc-800">
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-2.5 w-40 max-w-full" />
                </div>
                <Skeleton className="h-5 w-9 rounded-full" />
              </div>
            </CardSkeleton>

            <CardSkeleton titleWidth="w-40" descriptionWidth="w-60">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FieldSkeleton labelWidth="w-20" />
                <FieldSkeleton labelWidth="w-16" />
              </div>
              <FieldSkeleton labelWidth="w-20" />
            </CardSkeleton>
          </div>
        </div>

        <div className="flex items-center justify-end border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <Skeleton className="h-10 w-36 rounded-md" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  My profile                                                                */
/* -------------------------------------------------------------------------- */

export function ProfilePageSkeleton() {
  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-3.5 w-96 max-w-[80vw]" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <CardSkeleton titleWidth="w-36" descriptionWidth="w-64" footer>
          <div className="rounded-md border border-zinc-200 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="flex items-center gap-3">
              <Skeleton className="h-16 w-16 shrink-0 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-40 max-w-full" />
              </div>
            </div>
          </div>
          <FieldSkeleton labelWidth="w-20" />
          <FieldSkeleton labelWidth="w-28" />
          <FieldSkeleton labelWidth="w-24" />
        </CardSkeleton>

        <CardSkeleton titleWidth="w-32" descriptionWidth="w-60" footer>
          <FieldSkeleton labelWidth="w-28" />
          <FieldSkeleton labelWidth="w-24" />
          <FieldSkeleton labelWidth="w-36" />
          <div className="space-y-1.5">
            <Skeleton className="h-2.5 w-2/3" />
            <Skeleton className="h-2.5 w-1/2" />
          </div>
        </CardSkeleton>
      </div>
    </div>
  );
}
