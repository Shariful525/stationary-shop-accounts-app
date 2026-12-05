import { getShopSettings, type ShopSettingsDTO } from "@/lib/shop-settings";

export type { ShopSettingsDTO };

export async function getAppSettings(): Promise<ShopSettingsDTO> {
  return getShopSettings();
}
