import React from "react";
import { AuthUser } from "@/lib/auth/session";
import { Wallet } from "lucide-react";
import prisma from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { UserMenu } from "@/components/layout/user-menu";

interface HeaderProps {
  user: AuthUser;
}

export async function Header({ user }: HeaderProps) {
  const cashAccounts = await prisma.cashAccount.findMany({
    where: { isActive: true },
    select: { currentBalance: true },
  });

  const totalVirtualCash = cashAccounts.reduce((sum, acc) => sum + acc.currentBalance, 0);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-zinc-200 bg-white/90 px-4 sm:px-6 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="flex items-center gap-3 pl-12 lg:pl-0 min-w-0">
        <Breadcrumb />
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <div className="hidden md:flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
          <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <div className="leading-tight">
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">Cash drawer</div>
            <div className="font-semibold font-mono">{formatCurrency(totalVirtualCash)}</div>
          </div>
        </div>

        <ThemeToggle />

        <UserMenu user={user} />
      </div>
    </header>
  );
}
