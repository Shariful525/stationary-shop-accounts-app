"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthUser } from "@/lib/auth/session";
import { useAppSettings } from "@/components/providers/app-settings-provider";
import {
  LayoutDashboard,
  FileCheck2,
  Users,
  Receipt,
  Wallet,
  Settings2,
  Layers,
  ChevronRight,
  Menu,
  X,
  ShieldAlert,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Permission, RoleType } from "@prisma/client";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user: AuthUser;
}

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  permission?: Permission;
  superAdminOnly?: boolean;
}

const navItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Service Orders", href: "/orders", icon: FileCheck2, permission: Permission.ORDERS_VIEW },
  { title: "Services Catalog", href: "/services", icon: Layers, permission: Permission.SERVICES_VIEW },
  { title: "Customers CRM", href: "/customers", icon: Users, permission: Permission.CUSTOMERS_VIEW },
  { title: "Expenses", href: "/expenses", icon: Receipt, permission: Permission.EXPENSES_VIEW },
  { title: "Cash Ledger", href: "/ledger", icon: Wallet, permission: Permission.LEDGER_VIEW },
  { title: "Team & RBAC", href: "/users", icon: ShieldAlert, permission: Permission.USERS_VIEW },
  { title: "Shop Settings", href: "/settings", icon: Settings2, permission: Permission.SETTINGS_MANAGE },
];

const MIN_WIDTH = 220;
const MAX_WIDTH = 360;
const DEFAULT_WIDTH = 280;
const COLLAPSED_WIDTH = 76;

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const { shopName } = useAppSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [resizing, setResizing] = useState(false);

  const brandInitials = (() => {
    const parts = shopName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "S";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  })();

  /* eslint-disable react-hooks/set-state-in-effect -- Restore persisted sidebar layout after mount to avoid hydration mismatches. */
  useEffect(() => {
    try {
      const savedCollapsed = localStorage.getItem("sidebar_collapsed");
      const savedWidth = localStorage.getItem("sidebar_width");
      if (savedCollapsed) setCollapsed(savedCollapsed === "1");
      if (savedWidth) {
        const n = Number(savedWidth);
        if (!Number.isNaN(n)) setWidth(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, n)));
      }
    } catch {}
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const root = document.documentElement;
    const px = collapsed ? `${COLLAPSED_WIDTH}px` : `${width}px`;
    root.style.setProperty("--sidebar-width", px);
    try {
      localStorage.setItem("sidebar_collapsed", collapsed ? "1" : "0");
      localStorage.setItem("sidebar_width", String(width));
    } catch {}
  }, [collapsed, width]);

  useEffect(() => {
    if (!resizing) return;
    const onMove = (e: MouseEvent) => {
      const next = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX));
      setWidth(next);
    };
    const onUp = () => setResizing(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [resizing]);

  const visibleNavItems = navItems.filter((item) => {
    if (user.roleType === RoleType.SUPER_ADMIN) return true;
    if (item.superAdminOnly) return false;
    if (item.permission && !user.permissions.includes(item.permission)) return false;
    return true;
  });

  const sidebarWidth = collapsed ? COLLAPSED_WIDTH : width;

  return (
    <>
      <div className="lg:hidden fixed top-3 left-3 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white/95 text-zinc-800 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 dark:text-zinc-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden cursor-pointer"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        style={{ width: sidebarWidth }}
        className={cn(
          "fixed top-0 bottom-0 left-0 z-40 flex h-screen flex-col border-r border-zinc-200 bg-white text-zinc-900 transition-[transform,width] duration-200 ease-out dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center border-b border-zinc-200 px-4 dark:border-zinc-800">
          {collapsed ? (
            <div className="flex w-full items-center justify-center">
              <span
                className="text-sm font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
                title={shopName}
              >
                {brandInitials}
              </span>
            </div>
          ) : (
            <div className="min-w-0">
              <div
                className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
                title={shopName}
              >
                {shopName}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">
                Accounts &amp; Services
              </div>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
          {!collapsed && (
            <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 dark:text-zinc-500">
              Workspace
            </div>
          )}
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.title : undefined}
                className={cn(
                  "group flex items-center rounded-md px-2.5 py-2.5 text-sm font-medium transition-colors",
                  collapsed ? "justify-center" : "justify-between",
                  isActive
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                )}
              >
                <div className={cn("flex items-center gap-3 min-w-0", collapsed && "gap-0")}>
                  <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-current" : "text-zinc-500 group-hover:text-current dark:text-zinc-500")} />
                  {!collapsed && <span className="truncate">{item.title}</span>}
                </div>
                {!collapsed && isActive && <ChevronRight className="h-3.5 w-3.5 opacity-70" />}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-200 p-2 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "flex w-full items-center rounded-md border border-zinc-200 bg-white px-2.5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100 transition-colors",
              collapsed ? "justify-center" : "gap-3"
            )}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4 shrink-0" /> : <PanelLeftClose className="h-4 w-4 shrink-0" />}
            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        </div>

        {!collapsed && (
          <button
            type="button"
            aria-label="Resize sidebar"
            onMouseDown={() => setResizing(true)}
            className={cn(
              "absolute top-0 right-0 hidden h-full w-1.5 cursor-col-resize lg:block transition-colors",
              resizing ? "bg-zinc-300 dark:bg-zinc-700" : "hover:bg-zinc-200 dark:hover:bg-zinc-800"
            )}
          />
        )}
      </aside>
    </>
  );
}
