"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/rbac";
import { z } from "zod";
import { CURRENCY_OPTIONS, TIMEZONE_OPTIONS } from "@/lib/shop-settings";

export type SettingsActionResult = {
  success?: boolean;
  error?: string;
  message?: string;
};

const shopSettingsSchema = z.object({
  shopName: z.string().trim().min(2, "Shop name is required"),
  shopPhone: z.string().trim().optional().or(z.literal("")),
  shopEmail: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  shopAddress: z.string().trim().optional().or(z.literal("")),
  invoiceFooter: z.string().trim().optional().or(z.literal("")),
  currencyCode: z.string().trim().min(2).max(10),
  currencySymbol: z.string().trim().min(1).max(8),
  timezone: z.string().trim().min(3),
  autoPrint: z.boolean().optional(),
});

type ShopSettingsWriteData = {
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

type ShopSettingsDelegate = {
  upsert(args: {
    where: { key: string };
    update: ShopSettingsWriteData;
    create: ShopSettingsWriteData & { key: string };
  }): Promise<unknown>;
};

function getShopSettingsDelegate(): ShopSettingsDelegate | undefined {
  return (prisma as unknown as { shopSettings?: ShopSettingsDelegate }).shopSettings;
}

export async function updateShopSettingsAction(
  _prevState: SettingsActionResult | null,
  formData: FormData
): Promise<SettingsActionResult> {
  try {
    await requireAuth();

    const currencyCode = String(formData.get("currencyCode") || "BDT").trim().toUpperCase();
    const selectedCurrency = CURRENCY_OPTIONS.find((c) => c.code === currencyCode);
    const submittedSymbol = String(formData.get("currencySymbol") || "").trim();
    const currencySymbol =
      submittedSymbol && submittedSymbol !== "?"
        ? submittedSymbol
        : selectedCurrency?.symbol || "৳";
    const timezoneRaw = String(formData.get("timezone") || "Asia/Dhaka").trim();
    const timezone = TIMEZONE_OPTIONS.some((t) => t.value === timezoneRaw) ? timezoneRaw : "Asia/Dhaka";

    const raw = {
      shopName: formData.get("shopName"),
      shopPhone: formData.get("shopPhone"),
      shopEmail: formData.get("shopEmail"),
      shopAddress: formData.get("shopAddress"),
      invoiceFooter: formData.get("invoiceFooter"),
      currencyCode,
      currencySymbol,
      timezone,
      autoPrint: formData.get("autoPrint") === "on" || formData.get("autoPrint") === "true",
    };

    const parsed = shopSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message || "Invalid settings data" };
    }

    const delegate = getShopSettingsDelegate();
    if (!delegate) {
      return {
        error:
          "Settings could not be saved to the database. Run `npx prisma generate` and `npx prisma db push`, then try again.",
      };
    }

    const settingsData: ShopSettingsWriteData = {
      shopName: parsed.data.shopName,
      shopPhone: parsed.data.shopPhone || null,
      shopEmail: parsed.data.shopEmail || null,
      shopAddress: parsed.data.shopAddress || null,
      invoiceFooter: parsed.data.invoiceFooter || null,
      currencyCode: parsed.data.currencyCode,
      currencySymbol: parsed.data.currencySymbol,
      timezone: parsed.data.timezone,
      autoPrint: !!parsed.data.autoPrint,
    };

    try {
      await delegate.upsert({
        where: { key: "default" },
        update: settingsData,
        create: { key: "default", ...settingsData },
      });
    } catch {
      // Common case: schema not pushed / prisma client not regenerated yet
      return {
        error:
          "Settings could not be saved to the database. Run `npx prisma generate` and `npx prisma db push`, then try again.",
      };
    }

    // Revalidate broadly so currency/timezone/shop details refresh everywhere.
    revalidatePath("/", "layout");
    revalidatePath("/settings");
    revalidatePath("/dashboard");
    revalidatePath("/orders");
    revalidatePath("/ledger");
    revalidatePath("/reports");

    return { success: true, message: "Shop settings saved successfully." };
  } catch (error) {
    unstable_rethrow(error);
    return {
      error: error instanceof Error ? error.message : "Failed to save shop settings.",
    };
  }
}
