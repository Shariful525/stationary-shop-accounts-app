"use client";

import React, { useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Eye, MoreVertical, Receipt } from "lucide-react";
import { ManageOrderModal } from "@/components/orders/manage-order-modal";
import { OrderInvoiceModal } from "@/components/orders/order-invoice-modal";
import type { OrderRowData } from "@/components/orders/order-types";
import { AuthUser } from "@/lib/auth/session";

interface OrderRowActionsProps {
  order: OrderRowData;
  user: AuthUser;
}

export function OrderRowActions({ order, user }: OrderRowActionsProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition active:scale-95"
            title="Order actions"
            aria-label="Open order actions"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={6}
            className="z-50 min-w-[176px] rounded-md border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-900 animate-in fade-in zoom-in-95 duration-150"
          >
            <DropdownMenu.Item
              onSelect={() => setDetailsOpen(true)}
              className="flex cursor-pointer items-center gap-2 rounded px-2.5 py-2 text-xs font-semibold text-zinc-700 outline-none transition hover:bg-zinc-100 focus:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800"
            >
              <Eye className="h-3.5 w-3.5 text-zinc-500" />
              View Details
            </DropdownMenu.Item>

            <DropdownMenu.Item
              onSelect={() => setInvoiceOpen(true)}
              className="flex cursor-pointer items-center gap-2 rounded px-2.5 py-2 text-xs font-semibold text-zinc-700 outline-none transition hover:bg-zinc-100 focus:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800"
            >
              <Receipt className="h-3.5 w-3.5 text-zinc-500" />
              View Invoice
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <ManageOrderModal
        order={order}
        user={user}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        hideTrigger
      />

      <OrderInvoiceModal
        order={order}
        open={invoiceOpen}
        onOpenChange={setInvoiceOpen}
        hideTrigger
      />
    </>
  );
}
