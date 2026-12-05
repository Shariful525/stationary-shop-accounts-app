"use client";

import { useEffect } from "react";
import { useAppSettings } from "@/components/providers/app-settings-provider";
import { setRuntimeFormatConfig } from "@/lib/utils";

export function AppSettingsRuntimeSync() {
  const settings = useAppSettings();

  useEffect(() => {
    setRuntimeFormatConfig({
      currencyCode: settings.currencyCode,
      currencySymbol: settings.currencySymbol,
      locale: "en-US",
      timezone: settings.timezone,
    });
  }, [settings.currencyCode, settings.currencySymbol, settings.timezone]);

  return null;
}
