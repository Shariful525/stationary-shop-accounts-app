import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth/rbac";
import prisma from "@/lib/prisma";
import { OrderStatus, PaymentStatus, Permission } from "@prisma/client";
import { PermissionGate } from "@/components/auth/permission-gate";
import { CollectDueModal } from "@/components/customers/collect-due-modal";
import { CustomerCardActions } from "@/components/customers/customer-card-actions";
import { OrderInvoiceModal } from "@/components/orders/order-invoice-modal";
import { ManageOrderModal } from "@/components/orders/manage-order-modal";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  FileText,
  Wallet,
  Plus,
  Clock,
  CheckCircle2,
  Receipt,
  Layers,
  Sparkles,
  CalendarDays,
  User,
} from "lucide-react";

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  switch (status) {
    case OrderStatus.COMPLETED:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" /> Completed
        </span>
      );
    case OrderStatus.READY_FOR_DELIVERY:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
          Ready For Pickup
        </span>
      );
    case OrderStatus.IN_PROGRESS:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
          <Clock className="h-3 w-3" /> In Progress
        </span>
      );
    case OrderStatus.AWAITING_GOVT_DOC:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
          Govt Portal Review
        </span>
      );
    case OrderStatus.CANCELLED:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          Pending
        </span>
      );
  }
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  switch (status) {
    case PaymentStatus.PAID:
      return (
        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          PAID
        </span>
      );
    case PaymentStatus.PARTIAL:
      return (
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          PARTIAL
        </span>
      );
    default:
      return (
        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
          DUE
        </span>
      );
  }
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5 py-2">
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
          {label}
        </div>
        <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200 break-words">
          {value}
        </div>
      </div>
    </div>
  );
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      serviceOrders: {
        orderBy: { createdAt: "desc" },
        include: {
          service: {
            select: {
              id: true,
              name: true,
              code: true,
              category: { select: { name: true } },
            },
          },
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
              nidNumber: true,
              birthRegNumber: true,
              currentDue: true,
            },
          },
          servedBy: { select: { name: true } },
        },
      },
    },
  });

  if (!customer) {
    notFound();
  }

  const orders = customer.serviceOrders;
  const totalOrders = orders.length;
  const totalPaid = orders.reduce((sum, order) => sum + order.paidAmount, 0);
  const activeOrders = orders.filter(
    (order) =>
      order.status !== OrderStatus.COMPLETED && order.status !== OrderStatus.CANCELLED
  ).length;

  // Aggregate the distinct services this customer has ordered.
  const servicesAvailed = Array.from(
    orders
      .reduce((map, order) => {
        const existing = map.get(order.serviceId);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(order.serviceId, {
            id: order.serviceId,
            name: order.service.name,
            code: order.service.code,
            count: 1,
          });
        }
        return map;
      }, new Map<string, { id: string; name: string; code: string; count: number }>())
      .values()
  );

  const addressLine = [
    customer.address?.street,
    customer.address?.area,
    customer.address?.upazila,
    customer.address?.district,
    customer.address?.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href="/customers"
            className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 transition"
            title="Back to customers"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white truncate">
                {customer.name}
              </h1>
              {customer.currentDue > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  Due {formatCurrency(customer.currentDue)}
                </span>
              )}
              {customer.advanceBalance > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  Advance {formatCurrency(customer.advanceBalance)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Customer since {formatDate(customer.createdAt)} • {customer.phone}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-40 shrink-0">
            <CollectDueModal customer={customer} />
          </div>
          <PermissionGate user={user} permission={Permission.ORDERS_CREATE}>
            <Link
              href={`/orders/new?customerId=${customer.id}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Order</span>
            </Link>
          </PermissionGate>
          <CustomerCardActions customer={customer} user={user} showView={false} />
        </div>
      </div>

      {/* Balance / Stats Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <Wallet className="h-3.5 w-3.5 text-rose-500" />
            Outstanding Due
          </div>
          <div className="mt-2 font-mono text-xl font-extrabold text-rose-600 dark:text-rose-400">
            {formatCurrency(customer.currentDue)}
          </div>
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            Advance Credit
          </div>
          <div className="mt-2 font-mono text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(customer.advanceBalance)}
          </div>
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <Receipt className="h-3.5 w-3.5 text-blue-500" />
            Total Orders
          </div>
          <div className="mt-2 font-mono text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {totalOrders}
            <span className="ml-1 text-xs font-medium text-zinc-400">
              ({activeOrders} active)
            </span>
          </div>
        </div>
        <div className="rounded-md border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            <Wallet className="h-3.5 w-3.5 text-zinc-500" />
            Total Paid
          </div>
          <div className="mt-2 font-mono text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {formatCurrency(totalPaid)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: profile + services availed */}
        <div className="space-y-6 lg:col-span-1">
          {/* Profile card */}
          <div className="rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between border-b border-zinc-150 p-4 dark:border-zinc-800">
              <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                <User className="h-4 w-4 text-zinc-500" />
                Customer Profile
              </h2>
            </div>

            <div className="p-4">
              <div className="mb-3 flex items-center gap-3">
                {customer.profilePhotoUrl ? (
                  <img
                    src={customer.profilePhotoUrl}
                    alt={customer.name}
                    className="h-14 w-14 shrink-0 rounded-md border border-zinc-200 object-cover dark:border-zinc-700"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 font-mono text-lg font-bold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate font-bold text-zinc-900 dark:text-zinc-100">
                    {customer.name}
                  </div>
                  <div className="text-[11px] text-zinc-400">Customer Profile</div>
                </div>
              </div>

              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                <InfoRow
                  icon={<Phone className="h-3.5 w-3.5" />}
                  label="Mobile Phone"
                  value={<span className="font-mono">{customer.phone}</span>}
                />
                <InfoRow
                  icon={<Mail className="h-3.5 w-3.5" />}
                  label="Email"
                  value={customer.email || "—"}
                />
                <InfoRow
                  icon={<FileText className="h-3.5 w-3.5" />}
                  label="NID Number"
                  value={
                    customer.nidNumber ? (
                      <span className="font-mono">{customer.nidNumber}</span>
                    ) : (
                      "—"
                    )
                  }
                />
                <InfoRow
                  icon={<FileText className="h-3.5 w-3.5" />}
                  label="Birth Reg. (BRIS)"
                  value={
                    customer.birthRegNumber ? (
                      <span className="font-mono">{customer.birthRegNumber}</span>
                    ) : (
                      "—"
                    )
                  }
                />
                <InfoRow
                  icon={<MapPin className="h-3.5 w-3.5" />}
                  label="Address"
                  value={addressLine || "—"}
                />
                <InfoRow
                  icon={<CalendarDays className="h-3.5 w-3.5" />}
                  label="Customer Since"
                  value={formatDate(customer.createdAt)}
                />
                {customer.notes && (
                  <InfoRow
                    icon={<FileText className="h-3.5 w-3.5" />}
                    label="Notes"
                    value={customer.notes}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Services availed */}
          <div className="rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="border-b border-zinc-150 p-4 dark:border-zinc-800">
              <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                <Layers className="h-4 w-4 text-zinc-500" />
                Services Availed
              </h2>
            </div>
            <div className="p-4">
              {servicesAvailed.length === 0 ? (
                <p className="text-xs text-zinc-400">No services ordered yet.</p>
              ) : (
                <ul className="space-y-2">
                  {servicesAvailed.map((service) => (
                    <li
                      key={service.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-zinc-100 bg-zinc-50/60 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/40"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          {service.name}
                        </div>
                        <div className="font-mono text-[10px] uppercase text-zinc-400">
                          {service.code}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        ×{service.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Documents vault */}
          {customer.documents.length > 0 && (
            <div className="rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <div className="border-b border-zinc-150 p-4 dark:border-zinc-800">
                <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  <FileText className="h-4 w-4 text-zinc-500" />
                  Document Vault
                </h2>
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {customer.documents.map((doc) => (
                  <li key={doc.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                        {doc.title}
                      </div>
                      <div className="text-[10px] uppercase text-zinc-400">
                        {doc.documentType}
                      </div>
                    </div>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Open
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right column: order history */}
        <div className="lg:col-span-2">
          <div className="rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-150 p-4 dark:border-zinc-800">
              <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                <Receipt className="h-4 w-4 text-zinc-500" />
                Order History &amp; Services
              </h2>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {totalOrders} order(s)
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 p-12 text-center">
                <Receipt className="h-8 w-8 text-zinc-300 dark:text-zinc-600" />
                <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  This customer has no orders yet
                </p>
                <PermissionGate user={user} permission={Permission.ORDERS_CREATE}>
                  <Link
                    href={`/orders/new?customerId=${customer.id}`}
                    className="mt-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Create the first service order
                  </Link>
                </PermissionGate>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-zinc-50/90 border-b border-zinc-200 text-zinc-600 dark:bg-zinc-900/60 dark:border-zinc-800 dark:text-zinc-300">
                    <tr>
                      <th className="h-10 px-4 align-middle text-xs font-semibold tracking-wide whitespace-nowrap">
                        Order / Date
                      </th>
                      <th className="h-10 px-4 align-middle text-xs font-semibold tracking-wide whitespace-nowrap">
                        Service
                      </th>
                      <th className="h-10 px-4 align-middle text-xs font-semibold tracking-wide whitespace-nowrap">
                        Status
                      </th>
                      <th className="h-10 px-4 align-middle text-xs font-semibold tracking-wide whitespace-nowrap">
                        Payment
                      </th>
                      <th className="h-10 px-4 align-middle text-right text-xs font-semibold tracking-wide whitespace-nowrap">
                        Total
                      </th>
                      <th className="h-10 px-4 align-middle text-right text-xs font-semibold tracking-wide whitespace-nowrap">
                        Due
                      </th>
                      <th className="h-10 px-4 align-middle text-right text-xs font-semibold tracking-wide whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                      >
                        <td className="px-4 py-3 align-middle">
                          <div className="font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                            {order.orderNumber}
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            {formatDateTime(order.createdAt)}
                          </div>
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <div className="max-w-[180px] truncate font-medium text-zinc-800 dark:text-zinc-200">
                            {order.service.name}
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            {order.service.category?.name || "General"}
                          </div>
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="px-4 py-3 align-middle whitespace-nowrap text-right font-bold text-zinc-900 dark:text-zinc-100">
                          {formatCurrency(order.totalAmount)}
                        </td>
                        <td className="px-4 py-3 align-middle whitespace-nowrap text-right font-medium">
                          {order.dueAmount > 0 ? (
                            <span className="font-bold text-rose-600 dark:text-rose-400">
                              {formatCurrency(order.dueAmount)}
                            </span>
                          ) : (
                            <span className="text-zinc-400">
                              {formatCurrency(0)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-middle text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <OrderInvoiceModal order={order} />
                            <ManageOrderModal order={order} user={user} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
