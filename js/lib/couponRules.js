export function isExpired(coupon, today = new Date()) {
  const expiry = new Date(coupon.expiry + "T23:59:59");
  return expiry < today;
}
export function getCouponSaving(coupon, subtotal) {
  if (isExpired(coupon) || subtotal < coupon.minOrder) return 0;
  return coupon.type === "flat"
    ? coupon.value
    : Math.min(subtotal * coupon.value / 100, coupon.maxDiscount);
}
export function getCouponUnavailableReason(coupon, subtotal) {
  if (isExpired(coupon)) return `Expired on ${formatDate(coupon.expiry)}`;
  if (subtotal < coupon.minOrder) return `Add ₹${(coupon.minOrder - subtotal).toLocaleString("en-IN")} more to unlock`;
  return "";
}
export function formatDate(dateString) {
  return new Date(dateString + "T12:00:00").toLocaleDateString("en-IN", { day:"2-digit", month:"short" });
}
