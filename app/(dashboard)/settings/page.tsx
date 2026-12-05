import React from "react";
import { requireAuth } from "@/lib/auth/rbac";
import { SettingsView } from "@/components/settings/settings-view";
import { getAppSettings } from "@/lib/app-settings";

export default async function SettingsPage() {
  await requireAuth();
  const settings = await getAppSettings();

  return <SettingsView initialSettings={settings} />;
}
