/**
 * Government fees are collected from the customer on behalf of an office.
 * They are a pass-through liability, never shop income.
 *
 * Payments are applied to the govt fee first; anything left is shop revenue.
 */
export function getGovtFeeCollected(govtFee: number, paidAmount: number): number {
  const fee = Math.max(0, Number(govtFee) || 0);
  const paid = Math.max(0, Number(paidAmount) || 0);
  return Math.min(fee, paid);
}

export function getShopRevenue(govtFee: number, paidAmount: number): number {
  const paid = Math.max(0, Number(paidAmount) || 0);
  return Math.max(0, paid - getGovtFeeCollected(govtFee, paid));
}

/**
 * How much additional govt fee a payment collected, given the amount already
 * paid on the order before this payment.
 */
export function getGovtFeePortion(
  govtFee: number,
  previousPaidAmount: number,
  newPaidAmount: number
): number {
  return Math.max(
    0,
    getGovtFeeCollected(govtFee, newPaidAmount) -
      getGovtFeeCollected(govtFee, previousPaidAmount)
  );
}

/**
 * Shop's own charge for an order. Govt fee is added on top and is never
 * reduced by a discount.
 */
export function getShopCharge(baseCharge: number, extraFee: number, discount: number): number {
  const base = Math.max(0, Number(baseCharge) || 0);
  const extra = Math.max(0, Number(extraFee) || 0);
  const off = Math.max(0, Number(discount) || 0);
  return Math.max(0, base + extra - off);
}
