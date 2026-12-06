"use server";

import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/rbac";
import { unstable_rethrow } from "next/navigation";
import { getAppSettings } from "@/lib/app-settings";
import {
  buildRevenueTrend,
  countDateKeysInclusive,
  getZonedDayBounds,
  isValidDateKey,
  MAX_REVENUE_TREND_DAYS,
  type RevenueTrendPoint,
} from "@/lib/revenue-trend";

export type RevenueTrendResult =
  | {
      success: true;
      data: RevenueTrendPoint[];
      from: string;
      to: string;
      timezone: string;
    }
  | {
      success: false;
      error: string;
    };

export async function getRevenueTrendAction(
  fromInput: string,
  toInput: string
): Promise<RevenueTrendResult> {
  try {
    await requireAuth();

    const from = String(fromInput || "").trim();
    const to = String(toInput || "").trim();

    if (!isValidDateKey(from) || !isValidDateKey(to)) {
      return { success: false, error: "Select a valid start and end date." };
    }

    if (to < from) {
      return { success: false, error: "The end date must be on or after the start date." };
    }

    const dayCount = countDateKeysInclusive(from, to);
    if (dayCount > MAX_REVENUE_TREND_DAYS) {
      return {
        success: false,
        error: `Please choose a range of ${MAX_REVENUE_TREND_DAYS} days or less.`,
      };
    }

    const settings = await getAppSettings();
    const { start, end } = getZonedDayBounds(from, to, settings.timezone);

    const orders = await prisma.serviceOrder.findMany({
      where: { createdAt: { gte: start, lte: end } },
      select: { createdAt: true, paidAmount: true, govtFee: true },
    });

    return {
      success: true,
      data: buildRevenueTrend(orders, from, to, settings.timezone),
      from,
      to,
      timezone: settings.timezone,
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to load revenue trend:", error);
    return {
      success: false,
      error: "Could not load the revenue trend. Please try again.",
    };
  }
}
