export type ShippingSettings = {
  shippingCostToman: number;
  freeShippingThresholdToman: number | null;
};

export const DEFAULT_SHIPPING_SETTINGS: ShippingSettings = {
  shippingCostToman: 0,
  freeShippingThresholdToman: null,
};

export function resolveShippingCost(subtotalToman: number, settings: ShippingSettings): number {
  const baseCost = Math.max(settings.shippingCostToman, 0);
  const threshold = settings.freeShippingThresholdToman;
  if (threshold !== null && threshold >= 0 && subtotalToman >= threshold) {
    return 0;
  }
  return baseCost;
}
