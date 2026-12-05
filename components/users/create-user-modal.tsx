"use client";

import React, { useActionState, useState, useMemo } from "react";
import { createUserAction, UserActionResult } from "@/actions/user-actions";
import {
  PERMISSION_GROUPS,
  STAFF_DEFAULT_PERMISSIONS,
  ADMIN_DEFAULT_PERMISSIONS,
  ALL_PERMISSIONS,
} from "@/lib/auth/permissions-meta";
import { Permission, RoleType } from "@prisma/client";
import {
  UserPlus,
  X,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Search,
  Sparkles,
  Lock,
  User,
  Phone,
  Mail,
  UserCog,
} from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { SearchableSelect, SearchableSelectOption } from "@/components/ui/searchable-select";

const ROLE_OPTIONS: SearchableSelectOption[] = [
  {
    value: RoleType.STAFF,
    label: "Staff Operator",
    badge: "Counter Staff",
    description: "Daily counter service intake, orders, and printing jobs",
  },
  {
    value: RoleType.ADMIN,
    label: "Administrator",
    badge: "Shop Manager",
    description: "Inventory, customer profiles, expense tracking, and reports",
  },
  {
    value: RoleType.CUSTOM,
    label: "Custom Access",
    badge: "Selective RBAC",
    description: "Granular custom permissions configured for specific duties",
  },
  {
    value: RoleType.SUPER_ADMIN,
    label: "Super Administrator",
    badge: "Root Control",
    description: "Full unrestricted access across all financial & admin modules",
  },
];

export function CreateUserModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [roleType, setRoleType] = useState<RoleType>(RoleType.STAFF);
  const [permSearch, setPermSearch] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<Set<Permission>>(
    new Set(STAFF_DEFAULT_PERMISSIONS)
  );

  const [state, formAction, isPending] = useActionState(
    async (prev: UserActionResult | null, formData: FormData) => {
      // Ensure roleType is explicitly in formData
      formData.set("roleType", roleType);

      // Append selected permissions
      if (roleType === RoleType.SUPER_ADMIN) {
        ALL_PERMISSIONS.forEach((p) => formData.append("permissions", p));
      } else {
        selectedPerms.forEach((p) => formData.append("permissions", p));
      }

      const res = await createUserAction(prev, formData);
      if (res.success) {
        setIsOpen(false);
        setUserName("");
        setRoleType(RoleType.STAFF);
        setSelectedPerms(new Set(STAFF_DEFAULT_PERMISSIONS));
        setPermSearch("");
      }
      return res;
    },
    null
  );

  const handleRoleChange = (newRoleVal: string) => {
    const newRole = newRoleVal as RoleType;
    setRoleType(newRole);
    if (newRole === RoleType.STAFF) {
      setSelectedPerms(new Set(STAFF_DEFAULT_PERMISSIONS));
    } else if (newRole === RoleType.ADMIN) {
      setSelectedPerms(new Set(ADMIN_DEFAULT_PERMISSIONS));
    } else if (newRole === RoleType.SUPER_ADMIN) {
      setSelectedPerms(new Set(ALL_PERMISSIONS));
    }
  };

  const togglePermission = (perm: Permission) => {
    const next = new Set(selectedPerms);
    if (next.has(perm)) {
      next.delete(perm);
    } else {
      next.add(perm);
    }
    setSelectedPerms(next);
  };

  const applyPreset = (preset: "ALL" | "NONE" | "STAFF" | "ADMIN") => {
    if (preset === "ALL") {
      setSelectedPerms(new Set(ALL_PERMISSIONS));
    } else if (preset === "NONE") {
      setSelectedPerms(new Set());
    } else if (preset === "STAFF") {
      setSelectedPerms(new Set(STAFF_DEFAULT_PERMISSIONS));
    } else if (preset === "ADMIN") {
      setSelectedPerms(new Set(ADMIN_DEFAULT_PERMISSIONS));
    }
  };

  // Filter permission groups based on search
  const filteredGroups = useMemo(() => {
    if (!permSearch.trim()) return PERMISSION_GROUPS;
    const q = permSearch.toLowerCase();
    return PERMISSION_GROUPS.map((group) => {
      const matchingPerms = group.permissions.filter(
        (p) =>
          p.label.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          group.name.toLowerCase().includes(q)
      );
      return {
        ...group,
        permissions: matchingPerms,
      };
    }).filter((group) => group.permissions.length > 0);
  }, [permSearch]);

  const isSuperAdmin = roleType === RoleType.SUPER_ADMIN;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 active:scale-95 transition cursor-pointer"
      >
        <UserPlus className="h-4 w-4" />
        <span>Add Staff Member</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/60 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-200 text-left"
          dir="ltr"
        >
          <div
            className="my-auto flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-md border border-zinc-200 bg-white text-left dark:border-zinc-800 dark:bg-zinc-950"
            dir="ltr"
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight text-zinc-900 dark:text-zinc-50">
                    Add Team Operator
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Configure operator profile, credentials, and granular permission rights
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {state?.error && (
              <div className="mx-6 mt-4 flex shrink-0 items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span className="min-w-0 break-words">{state.error}</span>
              </div>
            )}

            {/* Modal Form with Horizontal Multi-Column Layout */}
            <form
              action={formAction}
              className="flex flex-1 flex-col overflow-y-auto p-6 text-left"
              dir="ltr"
            >
              <div className="grid grid-cols-1 items-start gap-6 text-left lg:grid-cols-12">
                {/* Left Column: Profile & Credentials (5 Cols) */}
                <div className="space-y-4 lg:col-span-5">
                  <div className="space-y-4 rounded-md border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
                    <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                      <div className="flex items-center gap-2">
                        <UserCog className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                          Operator Account Details
                        </h4>
                      </div>
                    </div>

                    {/* Profile Picture Upload to Cloudflare R2 */}
                    <ImageUpload
                      label="Profile Picture"
                      urlFieldName="avatarUrl"
                      keyFieldName="avatarKey"
                      folder="users"
                      fallbackInitial={userName || "U"}
                    />

                    {/* Full Name */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <Input
                          type="text"
                          name="name"
                          required
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          placeholder="e.g. Tariqul Islam"
                          className="h-9 pl-9 text-xs"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Email Address (Login ID) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <Input
                          type="email"
                          name="email"
                          required
                          placeholder="operator@smartstationery.com"
                          className="h-9 pl-9 text-xs"
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Mobile Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <Input
                          type="tel"
                          name="phone"
                          placeholder="017XXXXXXXX"
                          className="h-9 pl-9 font-mono text-xs"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Account Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <Input
                          type="password"
                          name="password"
                          required
                          minLength={6}
                          placeholder="Minimum 6 characters"
                          className="h-9 pl-9 text-xs"
                        />
                      </div>
                    </div>

                    {/* Assigned Role Tier with Radix Searchable Dropdown */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Assigned Role Tier <span className="text-rose-500">*</span>
                      </label>
                      <input type="hidden" name="roleType" value={roleType} />
                      <SearchableSelect
                        options={ROLE_OPTIONS}
                        value={roleType}
                        onValueChange={handleRoleChange}
                        placeholder="Select role tier..."
                        searchPlaceholder="Filter role options..."
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column: Granular Permissions Matrix (7 Cols) */}
                <div className="flex flex-col space-y-3 lg:col-span-7">
                  <div className="flex flex-1 flex-col space-y-3.5 rounded-md border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
                    {/* Permissions Header & Actions */}
                    <div className="flex flex-col justify-between gap-2.5 border-b border-zinc-200 pb-3 dark:border-zinc-800 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            Granular Access Rights
                          </h4>
                          <span className="inline-flex items-center rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            {isSuperAdmin
                              ? "Root Bypass"
                              : `${selectedPerms.size} / ${ALL_PERMISSIONS.length}`}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {isSuperAdmin
                            ? "Super Administrator bypasses all permission restrictions"
                            : "Configure granted functional modules for this account"}
                        </p>
                      </div>

                      {/* Quick Preset Buttons */}
                      {!isSuperAdmin && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => applyPreset("STAFF")}
                            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            Staff Preset
                          </button>
                          <button
                            type="button"
                            onClick={() => applyPreset("ADMIN")}
                            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            Admin Preset
                          </button>
                          <button
                            type="button"
                            onClick={() => applyPreset("ALL")}
                            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            All
                          </button>
                          <button
                            type="button"
                            onClick={() => applyPreset("NONE")}
                            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-500 transition hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      )}
                    </div>

                    {isSuperAdmin ? (
                      /* Super Admin Unrestricted Banner */
                      <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50 p-5 text-xs dark:border-amber-900/60 dark:bg-amber-950/30">
                        <div className="flex items-center gap-2.5 text-sm font-bold text-amber-900 dark:text-amber-200">
                          <div className="rounded-md bg-amber-100 p-1.5 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300">
                            <Sparkles className="h-4 w-4" />
                          </div>
                          <span>Super Administrator Access</span>
                        </div>
                        <p className="text-xs text-wrap leading-relaxed text-amber-800 dark:text-amber-300">
                          This user tier automatically possesses complete system authority over
                          services, customers, finances, cash registers, audit ledgers, and team
                          members. Individual permission toggles are bypassed.
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Permission Search Bar */}
                        <div className="relative">
                          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                          <Input
                            type="text"
                            value={permSearch}
                            onChange={(e) => setPermSearch(e.target.value)}
                            placeholder="Filter permissions... (e.g. orders, delete, expenses, ledger)"
                            className="h-9 bg-white pl-9 pr-8 text-xs dark:bg-zinc-900"
                          />
                          {permSearch && (
                            <button
                              type="button"
                              onClick={() => setPermSearch("")}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Scrollable Grouped Permissions List */}
                        <div className="max-h-[430px] space-y-3 overflow-y-auto pr-1">
                          {filteredGroups.length === 0 ? (
                            <div className="py-10 text-center text-xs text-zinc-400 dark:text-zinc-500">
                              No permissions match &ldquo;{permSearch}&rdquo;
                            </div>
                          ) : (
                            filteredGroups.map((group) => {
                              const groupPermIds = group.permissions.map((p) => p.id);
                              const allGroupSelected = groupPermIds.every((id) =>
                                selectedPerms.has(id)
                              );

                              return (
                                <div
                                  key={group.name}
                                  className="rounded-md border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900"
                                >
                                  {/* Group Header */}
                                  <div className="mb-2.5 flex items-center justify-between border-b border-zinc-100 pb-2 dark:border-zinc-800">
                                    <div>
                                      <h5 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                        {group.name}
                                      </h5>
                                      <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                                        {group.description}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = new Set(selectedPerms);
                                        if (allGroupSelected) {
                                          groupPermIds.forEach((id) => next.delete(id));
                                        } else {
                                          groupPermIds.forEach((id) => next.add(id));
                                        }
                                        setSelectedPerms(next);
                                      }}
                                      className="rounded-md px-2 py-0.5 text-[10px] font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                                    >
                                      {allGroupSelected ? "Deselect Group" : "Select Group"}
                                    </button>
                                  </div>

                                  {/* Group Permission Items */}
                                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {group.permissions.map((p) => {
                                      const checked = selectedPerms.has(p.id);
                                      return (
                                        <label
                                          key={p.id}
                                          className={`flex cursor-pointer select-none items-start gap-2.5 rounded-md border p-2.5 text-left transition ${
                                            checked
                                              ? "border-zinc-900/40 bg-zinc-900/[0.04] text-zinc-900 ring-1 ring-zinc-900/10 dark:border-zinc-500/50 dark:bg-white/[0.05] dark:text-zinc-100"
                                              : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700"
                                          }`}
                                        >
                                          <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => togglePermission(p.id)}
                                            className="mt-0.5 h-3.5 w-3.5 cursor-pointer rounded border-zinc-300 text-zinc-900 focus:ring-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-zinc-300"
                                          />
                                          <div className="min-w-0">
                                            <p className="text-xs font-semibold leading-tight">
                                              {p.label}
                                            </p>
                                            <p className="mt-0.5 line-clamp-2 text-[10px] leading-tight text-zinc-400 dark:text-zinc-500">
                                              {p.description}
                                            </p>
                                          </div>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer Controls */}
              <div className="mt-6 flex shrink-0 flex-col-reverse items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800 sm:flex-row">
                <span className="hidden text-[11px] text-zinc-400 dark:text-zinc-500 sm:inline">
                  Assigned permissions apply upon the member&apos;s initial system login.
                </span>

                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-md border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 sm:flex-none cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-zinc-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-zinc-800 active:scale-95 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 sm:flex-none cursor-pointer"
                  >
                    {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Create Member</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
