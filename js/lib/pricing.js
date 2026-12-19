import { formatMoney } from "./money.js";

export function calculatePricing(bag, coupon) {
  const subtotal = bag.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const mrp = bag.reduce((sum, line) => sum + (line.mrp || line.price) * line.quantity, 0);
  const mrpDiscount = mrp - subtotal;
  let couponDiscount = 0;
  if (coupon) {
    if (subtotal >= coupon.minOrder) {
      couponDiscount = coupon.type === "flat"
        ? coupon.value
        : Math.min(subtotal * coupon.value / 100, coupon.maxDiscount);
    }
  }
  couponDiscount = Math.min(couponDiscount, subtotal);
  // Delivery is free only strictly above ₹999.
  const delivery = subtotal > 999 ? 0 : (bag.length ? 49 : 0);
  const payable = Math.max(0, subtotal - couponDiscount + delivery);
  return { subtotal, mrp, mrpDiscount, couponDiscount, delivery, payable,
    savings: mrpDiscount + couponDiscount,
    remainingForFreeDelivery: subtotal <= 999 ? 999 - subtotal : 0 };
}
