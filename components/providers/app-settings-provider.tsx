"use client";

import React, { createContext, useContext } from "react";

export type AppSettingsContextValue = {
  shopName: string;
  shopPhone: string | null;
  shopEmail: string | null;
  shopAddress: string | null;
  invoiceFooter: string | null;
  currencyCode: string;
  currencySymbol: string;
  timezone: string;
  autoPrint: boolean;
};

const defaultValue: AppSettingsContextValue = {
  shopName: "SmartStationery & Citizen Online Services",
  shopPhone: "+880 1700-000000",
  shopEmail: null,
  shopAddress: "Holding 42, Road 7, Dhanmondi, Dhaka-1205, Bangladesh",
  invoiceFooter:
    "Thank you for choosing SmartStationery! Official government fees & printed documents are non-refundable after delivery.",
  currencyCode: "BDT",
  currencySymbol: "৳",
  timezone: "Asia/Dhaka",
  autoPrint: true,
};

const AppSettingsContext = createContext<AppSettingsContextValue>(defaultValue);

export function AppSettingsProvider({
  value,
  children,
}: {
  value: AppSettingsContextValue;
  children: React.ReactNode;
}) {
  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
}

export function useAppSettings() {
  return useContext(AppSettingsContext);
}
