"use client";

import React, { useState, useTransition, useMemo } from "react";
import { updateUserAction } from "@/actions/user-actions";
import {
  PERMISSION_GROUPS,
  STAFF_DEFAULT_PERMISSIONS,
  ADMIN_DEFAULT_PERMISSIONS,
  ALL_PERMISSIONS,
} from "@/lib/auth/permissions-meta";
import { Permission, RoleType } from "@prisma/client";
import {
  Pencil,
  X,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Lock,
  Sparkles,
  Search,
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

const STATUS_OPTIONS: SearchableSelectOption[] = [
  {
    value: "active",
    label: "Active Account",
    badge: "Permitted",
    description: "Staff member can log in and execute operations",
  },
  {
    value: "inactive",
    label: "Suspended / Inactive",
    badge: "Locked",
    description: "Account access revoked; cannot log into system",
  },
];

interface EditUserModalProps {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    roleType: RoleType;
    roleName?: string;
    isActive: boolean;
    permissions: Permission[];
    avatarUrl?: string | null;
    avatarKey?: string | null;
  };
  currentUserId: string;
}

export function EditUserModal({ user, currentUserId }: EditUserModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const isSelf = user.id === currentUserId;

  // Form states
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || "");
  const [password, setPassword] = useState("");
  const [roleType, setRoleType] = useState<RoleType>(user.roleType);
  const [isActive, setIsActive] = useState(user.isActive);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl || null);
  const [avatarKey, setAvatarKey] = useState<string | null>(user.avatarKey || null);
  const [permSearch, setPermSearch] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<Set<Permission>>(
    new Set(user.permissions)
  );

  const resetForm = () => {
    setName(user.name);
    setEmail(user.email);
    setPhone(user.phone || "");
    setPassword("");
    setRoleType(user.roleType);
    setIsActive(user.isActive);
    setAvatarUrl(user.avatarUrl || null);
    setAvatarKey(user.avatarKey || null);
    setSelectedPerms(new Set(user.permissions));
    setPermSearch("");
    setError(null);
  };

  const handleOpen = () => {
    resetForm();
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setError(null);
  };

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

  // Toggle individual permission
  const togglePermission = (perm: Permission) => {
    const next = new Set(selectedPerms);
    if (next.has(perm)) {
      next.delete(perm);
    } else {
      next.add(perm);
    }
    setSelectedPerms(next);
  };

  // Toggle whole category
  const toggleCategory = (perms: Permission[]) => {
    const next = new Set(selectedPerms);
    const allSelected = perms.every((p) => next.has(p));
    if (allSelected) {
      perms.forEach((p) => next.delete(p));
    } else {
      perms.forEach((p) => next.add(p));
    }
    setSelectedPerms(next);
  };

  // Apply Role Presets
  const applyPreset = (preset: "STAFF" | "ADMIN" | "ALL" | "NONE") => {
    if (preset === "STAFF") {
      setRoleType(RoleType.STAFF);
      setSelectedPerms(new Set(STAFF_DEFAULT_PERMISSIONS));
    } else if (preset === "ADMIN") {
      setRoleType(RoleType.ADMIN);
      setSelectedPerms(new Set(ADMIN_DEFAULT_PERMISSIONS));
    } else if (preset === "ALL") {
      setSelectedPerms(new Set(ALL_PERMISSIONS));
    } else if (preset === "NONE") {
      setSelectedPerms(new Set());
    }
  };

  // Filter permission groups based on search input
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("userId", user.id);
    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    if (password) formData.append("password", password);
    formData.append("roleType", roleType);
    formData.append("isActive", isActive ? "true" : "false");
    formData.append("avatarUrl", avatarUrl || "");
    formData.append("avatarKey", avatarKey || "");

    // Append permissions
    if (roleType === RoleType.SUPER_ADMIN) {
      ALL_PERMISSIONS.forEach((p) => formData.append("permissions", p));
    } else {
      selectedPerms.forEach((p) => formData.append("permissions", p));
    }

    startTransition(async () => {
      const res = await updateUserAction(null, formData);
      if (res.success) {
        setIsOpen(false);
      } else {
        setError(res.error || "Failed to update member.");
      }
    });
  };

  const isSuperAdminRole = roleType === RoleType.SUPER_ADMIN;

  return (
    <>
      <button
        onClick={handleOpen}
        className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900 active:scale-95 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
        title="Edit member access, role, and permissions"
      >
        <Pencil className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
        <span>Edit Access</span>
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
                <div className="relative">
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-zinc-900 text-sm font-extrabold text-white dark:bg-zinc-100 dark:text-zinc-950">
                    {name.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div
                    className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-zinc-950 ${
                      isActive ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold leading-tight text-zinc-900 dark:text-zinc-50">
                      Edit Staff Access & Profile
                    </h3>
                    {isSelf ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/60 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                        Current Session
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {roleType.replace("_", " ")}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Configure profile information, credentials, and granular permission rights for{" "}
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{name}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 flex shrink-0 items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span className="min-w-0 break-words">{error}</span>
              </div>
            )}

            {/* Modal Form with Horizontal Multi-Column Layout */}
            <form
              onSubmit={handleSubmit}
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
                          Account Profile & Authentication
                        </h4>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                        ID: {user.id.slice(-6)}
                      </span>
                    </div>

                    {/* Profile Photo Upload to Cloudflare R2 */}
                    <ImageUpload
                      label="Profile Picture"
                      urlFieldName="avatarUrl"
                      keyFieldName="avatarKey"
                      initialUrl={avatarUrl}
                      initialKey={avatarKey}
                      folder="users"
                      fallbackInitial={name || "U"}
                      onChange={({ url, key }) => {
                        setAvatarUrl(url);
                        setAvatarKey(key);
                      }}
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
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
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
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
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
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className="h-9 pl-9 font-mono text-xs"
                        />
                      </div>
                    </div>

                    {/* Password Reset */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Reset Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                        <Input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Leave blank to keep current password"
                          minLength={6}
                          className="h-9 pl-9 text-xs"
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                        Only fill if you need to reset this member&apos;s password.
                      </p>
                    </div>

                    {/* Assigned Role Tier with Radix Searchable Dropdown */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Assigned Role Tier <span className="text-rose-500">*</span>
                      </label>
                      <SearchableSelect
                        options={ROLE_OPTIONS}
                        value={roleType}
                        onValueChange={handleRoleChange}
                        disabled={isSelf}
                        placeholder="Select role tier..."
                        searchPlaceholder="Filter role tiers..."
                      />
                      {isSelf && (
                        <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                          You cannot modify your own role tier.
                        </p>
                      )}
                    </div>

                    {/* Account Status with Radix Searchable Dropdown */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Account Status <span className="text-rose-500">*</span>
                      </label>
                      <SearchableSelect
                        options={STATUS_OPTIONS}
                        value={isActive ? "active" : "inactive"}
                        onValueChange={(val) => setIsActive(val === "active")}
                        disabled={isSelf}
                        placeholder="Select account status..."
                        searchPlaceholder="Filter account status..."
                      />
                      {isSelf && (
                        <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
                          You cannot deactivate your own active session.
                        </p>
                      )}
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
                            {isSuperAdminRole
                              ? "Root Bypass"
                              : `${selectedPerms.size} / ${ALL_PERMISSIONS.length}`}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {isSuperAdminRole
                            ? "Super Administrator bypasses all permission restrictions"
                            : "Grant or revoke specific functional capabilities for this user"}
                        </p>
                      </div>

                      {/* Quick Preset Buttons */}
                      {!isSuperAdminRole && (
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

                    {isSuperAdminRole ? (
                      /* Super Admin Unrestricted Banner */
                      <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50 p-5 text-xs text-left dark:border-amber-900/60 dark:bg-amber-950/30" dir="ltr">
                        <div className="flex items-center gap-2.5 text-sm font-bold text-amber-900 dark:text-amber-200">
                          <div className="shrink-0 rounded-md bg-amber-100 p-1.5 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300">
                            <Sparkles className="h-4 w-4" />
                          </div>
                          <span>Unrestricted Root Administrator</span>
                        </div>
                        <p className="text-left text-xs text-wrap leading-relaxed text-amber-800 dark:text-amber-300">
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
                                      onClick={() => toggleCategory(groupPermIds)}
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
                  Permissions and role changes update the active session immediately.
                </span>

                <div className="flex w-full items-center gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={handleClose}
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
                    <span>Save Changes</span>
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
