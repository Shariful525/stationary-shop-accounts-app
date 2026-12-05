import React from "react";
import { requireAuth } from "@/lib/auth/rbac";
import prisma from "@/lib/prisma";
import { NewOrderForm } from "@/components/orders/new-order-form";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  await requireAuth();
  const { customerId } = await searchParams;

  const [customers, services, accounts] = await Promise.all([
    prisma.customer.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, phone: true, advanceBalance: true, currentDue: true },
    }),
    prisma.service.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        baseCharge: true,
        govtFee: true,
        customFields: true,
      },
    }),
    prisma.cashAccount.findMany({
      where: { isActive: true },
      orderBy: { isDefault: "desc" },
      select: { id: true, name: true, currentBalance: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="mx-auto flex max-w-6xl items-start gap-3">
        <Link
          href="/orders"
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          aria-label="Back to orders"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              New Service Application
            </h1>
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
              Intake
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
            Select a customer, capture the service details, and settle the counter payment.
          </p>
        </div>
      </div>

      <NewOrderForm
        customers={customers}
        services={services}
        accounts={accounts}
        initialCustomerId={customerId}
      />
    </div>
  );
}
