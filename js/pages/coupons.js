import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { coupons } from "../data/coupons.js";
import { read, write } from "../lib/storage.js";
import { calculatePricing } from "../lib/pricing.js";
import { formatMoney } from "../lib/money.js";
import { getCouponSaving, getCouponUnavailableReason, isExpired } from "../lib/couponRules.js";

document.getElementById("header").innerHTML = renderHeader("bag");
document.getElementById("footer").innerHTML = renderFooter();

const bag = read("bag");
const subtotal = bag.reduce((sum,line) => sum + line.price * line.quantity, 0);
const savings = coupons.map(c => getCouponSaving(c,subtotal)).sort((a,b) => b-a)[0];
document.getElementById("coupon-subtotal").innerHTML = `<div class="summary-row"><span>After MRP discount</span><strong>${formatMoney(calculatePricing(bag,null).subtotal)}</strong></div>`;

function card(coupon) {
  const reason = getCouponUnavailableReason(coupon,subtotal);
  const available = !reason;
  const best = available && getCouponSaving(coupon,subtotal) === savings && savings > 0;
  return `<article class="coupon-card ${available ? "" : "unavailable"}">
    ${best ? `<span class="best-badge">BEST OFFER</span>` : ""}
    <div><h3>${coupon.title}</h3><p>${coupon.description}</p><div class="coupon-code"><span>${coupon.code}</span><button type="button" data-copy="${coupon.code}" aria-label="Copy ${coupon.code}">Copy</button></div></div>
    <div class="coupon-actions">${available ? `<button class="button button-primary" type="button" data-apply="${coupon.code}">Apply</button>` : ""}</div>
    ${reason ? `<p class="coupon-reason">${reason}</p>` : ""}
    <details class="terms"><summary>View terms</summary><p>Minimum order ${formatMoney(coupon.minOrder)}. ${isExpired(coupon) ? "This code has expired." : "Valid for one order and cannot be combined."}</p></details>
  </article>`;
}
document.getElementById("available").innerHTML = coupons.filter(c => !getCouponUnavailableReason(c,subtotal)).map(card).join("") || `<p>No coupons available yet.</p>`;
document.getElementById("unavailable").innerHTML = coupons.filter(c => getCouponUnavailableReason(c,subtotal)).map(card).join("") || `<p>Everything is available.</p>`;

function applyCoupon(code) {
  const normalized = code.trim().toUpperCase();
  const error = document.getElementById("coupon-error");
  if (!normalized) { error.textContent = "Enter a coupon code"; return; }
  const coupon = coupons.find(c => c.code === normalized);
  if (!coupon) { error.textContent = "Invalid code"; return; }
  if (isExpired(coupon)) { error.textContent = "Coupon expired"; return; }
  if (subtotal < coupon.minOrder) { error.textContent = `Add ${formatMoney(coupon.minOrder-subtotal)} more to use this coupon`; return; }
  write("coupon", coupon);
  location.href = "bag.html";
}
document.getElementById("coupon-form").addEventListener("submit", event => {
  event.preventDefault();
  applyCoupon(document.getElementById("coupon-code").value);
});
document.querySelectorAll("[data-apply]").forEach(button => button.addEventListener("click", () => applyCoupon(button.dataset.apply)));
document.querySelectorAll("[data-copy]").forEach(button => button.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(button.dataset.copy); showToast("Coupon code copied"); }
  catch (error) { showToast(`Code: ${button.dataset.copy}`); }
}));
