"use client";

import React, { useActionState } from "react";
import { AuthUser } from "@/lib/auth/session";
import {
  changePasswordAction,
  updateMyProfileAction,
  PasswordChangeResult,
  ProfileUpdateResult,
} from "@/actions/auth-actions";
import { ImageUpload } from "@/components/ui/image-upload";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";

interface ProfileViewProps {
  user: AuthUser;
}

export function ProfileView({ user }: ProfileViewProps) {
  const [profileState, profileFormAction, isProfilePending] = useActionState(
    async (prev: ProfileUpdateResult | null, formData: FormData) => {
      return await updateMyProfileAction(prev, formData);
    },
    null
  );

  const [passwordState, passwordFormAction, isPasswordPending] = useActionState(
    async (prev: PasswordChangeResult | null, formData: FormData) => {
      return await changePasswordAction(prev, formData);
    },
    null
  );

  const roleLabel = user.roleType === "SUPER_ADMIN" ? "Super Admin" : user.roleName || "Staff";

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              My Profile
            </h1>
            <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {roleLabel}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage your personal information, profile photo, and account password.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {/* Profile information */}
        <section className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Profile information
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                This is how your name and photo appear across the app.
              </p>
            </div>
          </div>

          <div className="space-y-4 p-5">
            {profileState?.error && <InlineAlert type="error" message={profileState.error} />}
            {profileState?.success && (
              <InlineAlert type="success" message={profileState.message || "Profile updated."} />
            )}

            <form action={profileFormAction} className="space-y-4">
              <div className="rounded-md border border-zinc-200 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
                <ImageUpload
                  label="Profile picture"
                  urlFieldName="avatarUrl"
                  keyFieldName="avatarKey"
                  initialUrl={user.avatarUrl}
                  folder="users"
                  fallbackInitial={user.name}
                />
              </div>

              <Field label="Full name" required>
                <input
                  name="name"
                  required
                  defaultValue={user.name}
                  autoComplete="name"
                  placeholder="Your full name"
                  className={inputClass()}
                />
              </Field>

              <Field label="Email address" hint="Your login ID cannot be changed here.">
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className={`${inputClass()} cursor-not-allowed bg-zinc-100 font-mono text-zinc-500 dark:bg-zinc-900/70 dark:text-zinc-400`}
                />
              </Field>

              <Field label="Mobile phone" hint="Optional. Used for contact and receipts.">
                <input
                  name="phone"
                  type="tel"
                  defaultValue={user.phone || ""}
                  autoComplete="tel"
                  placeholder="e.g. 017XXXXXXXX"
                  className={`${inputClass()} font-mono`}
                />
              </Field>

              <div className="pt-1">
                <button type="submit" disabled={isProfilePending} className={primaryBtnClass()}>
                  {isProfilePending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  )}
                  {isProfilePending ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Password */}
        <section className="overflow-hidden rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:sticky lg:top-6">
          <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Change password
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Choose a strong password you do not use elsewhere.
              </p>
            </div>
          </div>

          <div className="space-y-4 p-5">
            {passwordState?.error && <InlineAlert type="error" message={passwordState.error} />}
            {passwordState?.success && (
              <InlineAlert
                type="success"
                message={passwordState.message || "Password updated."}
              />
            )}

            <form action={passwordFormAction} className="space-y-4">
              <Field label="Current password" required>
                <input
                  type="password"
                  name="currentPassword"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your current password"
                  className={inputClass()}
                />
              </Field>
              <Field label="New password" hint="At least 6 characters." required>
                <input
                  type="password"
                  name="newPassword"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
                  className={inputClass()}
                />
              </Field>
              <Field label="Confirm new password" required>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Re-type the new password"
                  className={inputClass()}
                />
              </Field>

              <div className="pt-1">
                <button type="submit" disabled={isPasswordPending} className={primaryBtnClass()}>
                  {isPasswordPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="h-3.5 w-3.5" />
                  )}
                  {isPasswordPending ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>

            <div className="flex items-start gap-2 rounded-md border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>You will stay signed in on this device after changing your password.</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}

function InlineAlert({ type, message }: { type: "error" | "success"; message: string }) {
  const isError = type === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
        isError
          ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
          : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function inputClass() {
  return "h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100";
}

function primaryBtnClass() {
  return "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-zinc-900 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white";
}
