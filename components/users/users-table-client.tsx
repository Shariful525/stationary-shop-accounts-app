"use client";

import React, { useState, useMemo } from "react";
import { formatDateTime } from "@/lib/utils";
import { EditUserModal } from "@/components/users/edit-user-modal";
import { DeleteUserModal } from "@/components/users/delete-user-modal";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { AuthUser } from "@/lib/auth/session";
import { RoleType, Permission } from "@prisma/client";
import {
  Search,
  Filter,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  XCircle,
  Users,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export interface UserItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  roleType: RoleType;
  isActive: boolean;
  permissions: Permission[];
  avatarUrl?: string | null;
  avatarKey?: string | null;
  lastLoginAt: Date | null;
  role?: {
    name: string;
  } | null;
}

interface UsersTableClientProps {
  users: UserItem[];
  currentUser: AuthUser;
  isSuperAdmin: boolean;
}

const ROLE_FILTER_OPTIONS = [
  { value: "ALL", label: "All Role Tiers" },
  { value: RoleType.SUPER_ADMIN, label: "Super Administrator" },
  { value: RoleType.ADMIN, label: "Administrator" },
  { value: RoleType.STAFF, label: "Staff Operator" },
  { value: RoleType.CUSTOM, label: "Custom Access" },
];

const STATUS_FILTER_OPTIONS = [
  { value: "ALL", label: "All Account Statuses" },
  { value: "ACTIVE", label: "Active Members Only" },
  { value: "DEACTIVATED", label: "Deactivated / Locked" },
];

export function UsersTableClient({
  users,
  currentUser,
  isSuperAdmin,
}: UsersTableClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Search query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesName = u.name.toLowerCase().includes(q);
        const matchesEmail = u.email.toLowerCase().includes(q);
        const matchesPhone = u.phone?.toLowerCase().includes(q);

        if (!matchesName && !matchesEmail && !matchesPhone) {
          return false;
        }
      }

      // Role filter
      if (roleFilter !== "ALL" && u.roleType !== roleFilter) {
        return false;
      }

      // Status filter
      if (statusFilter === "ACTIVE" && !u.isActive) return false;
      if (statusFilter === "DEACTIVATED" && u.isActive) return false;

      return true;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  // Pagination logic
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  const resetFilters = () => {
    setSearchTerm("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    setCurrentPage(1);
  };

  return (
    <div
      className="rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 overflow-hidden"
      dir="ltr"
    >
      {/* Search & Filter Header Bar */}
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
            <Input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search personnel by name, email, or mobile phone..."
              className="pl-10 h-10 text-xs"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
            <div className="w-full sm:w-52">
              <Select
                value={roleFilter}
                onValueChange={(val) => {
                  setRoleFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 text-xs">
                  <div className="flex items-center gap-1.5 truncate">
                    <Filter className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                    <SelectValue placeholder="All Role Tiers" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {ROLE_FILTER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-48">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue placeholder="All Account Statuses" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_FILTER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(searchTerm || roleFilter !== "ALL" || statusFilter !== "ALL") && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 transition"
                title="Reset Filters"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Filter Indicator */}
        <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>
            Found{" "}
            <span className="font-bold text-zinc-900 dark:text-zinc-100">
              {filteredUsers.length}
            </span>{" "}
            personnel member(s)
          </span>
          {users.length !== filteredUsers.length && (
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              Filtered from {users.length} total
            </span>
          )}
        </div>
      </div>

      {/* Users Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-zinc-50/90 border-b border-zinc-200 text-zinc-600 dark:bg-zinc-900/60 dark:border-zinc-800 dark:text-zinc-300">
            <tr>
              <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide whitespace-nowrap">User Details</th>
              <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide whitespace-nowrap">Email</th>
              <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide whitespace-nowrap">Role & Access Tier</th>
              <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide whitespace-nowrap">Granular Permissions</th>
              <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide whitespace-nowrap">Status</th>
              <th className="h-11 px-4 align-middle font-semibold text-xs tracking-wide whitespace-nowrap">Last Login</th>
              {isSuperAdmin && (
                <th className="h-11 px-4 align-middle text-right font-semibold text-xs tracking-wide whitespace-nowrap">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan={isSuperAdmin ? 7 : 6} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Users className="h-8 w-8 text-zinc-400 dark:text-zinc-600" />
                    <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      No team members match your filter criteria
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-1 text-xs text-zinc-900 hover:underline dark:text-zinc-100 font-medium"
                    >
                      Reset search filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedUsers.map((u) => {
                const isUserSuperAdmin = u.roleType === RoleType.SUPER_ADMIN;
                return (
                  <tr
                    key={u.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                  >
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-2.5">
                        {u.avatarUrl ? (
                          <img
                            src={u.avatarUrl}
                            alt={u.name}
                            className="h-9 w-9 shrink-0 rounded-md object-cover border border-zinc-200 dark:border-zinc-700"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-zinc-900 font-bold text-xs border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-100">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                            <span>{u.name}</span>
                            {u.id === currentUser.id && (
                              <span className="text-[10px] bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded font-medium dark:bg-zinc-800 dark:text-zinc-400">
                                You
                              </span>
                            )}
                          </div>
                          {u.phone && (
                            <div className="text-[11px] text-zinc-400 font-mono">
                              {u.phone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 align-middle text-zinc-700 dark:text-zinc-300">
                      {u.email}
                    </td>

                    <td className="px-4 py-3 align-middle">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          isUserSuperAdmin
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200 border border-amber-300 dark:border-amber-800"
                            : u.roleType === RoleType.ADMIN
                            ? "bg-blue-100 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
                            : u.roleType === RoleType.CUSTOM
                            ? "bg-purple-100 text-purple-900 dark:bg-purple-950/40 dark:text-purple-200"
                            : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {isUserSuperAdmin ? (
                          <ShieldCheck className="h-3 w-3 text-amber-600" />
                        ) : (
                          <UserCheck className="h-3 w-3 text-blue-600" />
                        )}
                        {u.roleType === RoleType.SUPER_ADMIN
                          ? "Super Admin"
                          : u.roleType === RoleType.CUSTOM
                          ? "Custom Access"
                          : u.role?.name || u.roleType}
                      </span>
                    </td>

                    <td className="px-4 py-3 align-middle">
                      {isUserSuperAdmin ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200/60 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800">
                          Unrestricted (Full Bypass)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          <span className="font-bold text-blue-600 dark:text-blue-400">
                            {u.permissions.length}
                          </span>{" "}
                          rules granted
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 align-middle">
                      {u.isActive ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-rose-500 font-medium">
                          <XCircle className="h-3 w-3" /> Deactivated
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 align-middle text-zinc-400 whitespace-nowrap">
                      {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never logged in"}
                    </td>

                    {/* Actions Column: Strictly rendered ONLY for Super Admin */}
                    {isSuperAdmin && (
                      <td className="px-4 py-3 align-middle text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <EditUserModal
                            user={{
                              id: u.id,
                              name: u.name,
                              email: u.email,
                              phone: u.phone,
                              roleType: u.roleType,
                              roleName: u.role?.name,
                              isActive: u.isActive,
                              permissions: u.permissions,
                            }}
                            currentUserId={currentUser.id}
                          />
                          <DeleteUserModal
                            user={{
                              id: u.id,
                              name: u.name,
                              email: u.email,
                              roleType: u.roleType,
                              isActive: u.isActive,
                            }}
                            isCurrentUser={u.id === currentUser.id}
                          />
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        pageSizeOptions={[10, 25, 50]}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  );
}
