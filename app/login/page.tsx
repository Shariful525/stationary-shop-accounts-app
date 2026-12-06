import React from "react";
import { LoginForm } from "@/components/auth/login-form";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ShieldCheck } from "lucide-react";
import { Metadata } from "next";
import { getAppSettings } from "@/lib/app-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAppSettings();
  return {
    title: `Login | ${settings.shopName}`,
    description:
      "Sign in to manage computer stationary sales, citizen services, customer CRM, and ledger accounts.",
  };
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

export default async function LoginPage() {
  const settings = await getAppSettings();
  const initials = getInitials(settings.shopName);
  const year = new Date().getFullYear();

  return (
    <div className="relative flex min-h-screen flex-col bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Soft ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-zinc-200/60 blur-3xl dark:bg-zinc-800/40" />
        <div className="absolute -bottom-32 right-0 h-72 w-72 rounded-full bg-zinc-200/50 blur-3xl dark:bg-zinc-800/30" />
      </div>

      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[420px]">
          {/* Brand */}
          <div className="flex flex-col items-center text-center">
            
            <h1 className="mt-4 text-lg font-extrabold tracking-tight">{settings.shopName}</h1>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">
              Accounts &amp; Services
            </p>
          </div>

          {/* Sign-in card */}
          <div className="mt-7 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="mb-6">
              <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                Welcome back
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Sign in to continue to your shop workspace.
              </p>
            </div>

            <LoginForm />
          </div>

          <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Secure sign-in</span>
          </div>
          <p className="mt-1.5 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
            © {year} {settings.shopName}
          </p>
        </div>
      </main>
    </div>
  );
}
