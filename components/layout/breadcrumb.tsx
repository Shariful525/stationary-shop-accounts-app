"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

const LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  orders: "Orders",
  customers: "Customers",
  services: "Services",
  expenses: "Expenses",
  ledger: "Ledger",
  reports: "Reports",
  users: "Users",
  settings: "Settings",
  profile: "My Profile",
  new: "New",
};

function toLabel(segment: string) {
  if (LABELS[segment]) return LABELS[segment];
  if (/^[a-z0-9-]{20,}$/i.test(segment) || /^[a-f0-9-]{8,}$/i.test(segment)) return "Details";
  return segment
    .split("-")
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

export function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((seg, idx) => {
    const href = "/" + segments.slice(0, idx + 1).join("/");
    return { href, label: toLabel(seg), isLast: idx === segments.length - 1 };
  });

  if (crumbs.length === 0) {
    crumbs.push({ href: "/dashboard", label: "Dashboard", isLast: true });
  }

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm min-w-0">
        {crumbs.map((crumb, idx) => (
          <li key={crumb.href} className="flex items-center gap-1.5 min-w-0">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500 shrink-0" />}
            {crumb.isLast ? (
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">{crumb.label}</span>
            ) : (
              <Link
                href={crumb.href}
                className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors truncate"
              >
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
