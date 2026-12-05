"use client";

import React, { useTransition } from "react";
import Link from "next/link";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Loader2, LogOut, UserRound } from "lucide-react";
import { AuthUser } from "@/lib/auth/session";
import { logoutAction } from "@/actions/auth-actions";

export function UserMenu({ user }: { user: AuthUser }) {
  const roleLabel =
    user.roleType === "SUPER_ADMIN" ? "Super Admin" : user.roleName || "Staff";
  const [isSigningOut, startSignOut] = useTransition();

  // Radix unmounts the menu item as soon as it is selected, which cancels a
  // native form submit. Invoking the server action directly keeps the request
  // alive and lets the action's redirect take over.
  const handleSignOut = (event: Event) => {
    event.preventDefault();
    startSignOut(async () => {
      await logoutAction();
    });
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-white transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
          title={`${user.name} - Account menu`}
          aria-label="Open account menu"
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-64 rounded-md border border-zinc-200 bg-white p-1 shadow-lg animate-in fade-in zoom-in-95 duration-150 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{user.email}</p>
            <span className="mt-1.5 inline-flex rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {roleLabel}
            </span>
          </div>

          <DropdownMenu.Separator className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />

          <DropdownMenu.Item asChild>
            <Link
              href="/profile"
              className="flex cursor-pointer items-center gap-2 rounded px-2.5 py-2 text-xs font-semibold text-zinc-700 outline-none transition hover:bg-zinc-100 focus:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus:bg-zinc-800"
            >
              <UserRound className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              My Profile
            </Link>
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />

          <DropdownMenu.Item
            disabled={isSigningOut}
            onSelect={handleSignOut}
            className="flex w-full cursor-pointer items-center gap-2 rounded px-2.5 py-2 text-xs font-semibold text-rose-600 outline-none transition hover:bg-rose-50 focus:bg-rose-50 data-[disabled]:cursor-wait data-[disabled]:opacity-70 dark:text-rose-400 dark:hover:bg-rose-950/30 dark:focus:bg-rose-950/30"
          >
            {isSigningOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" />
            )}
            {isSigningOut ? "Signing out..." : "Sign out"}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
