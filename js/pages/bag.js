import { renderHeader, updateBagBadge } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { showToast } from "../components/toast.js";
import { read, write } from "../lib/storage.js";
import { calculatePricing } from "../lib/pricing.js";
import { formatMoney } from "../lib/money.js";
import { getCouponUnavailableReason } from "../lib/couponRules.js";

document.getElementById("header").innerHTML = renderHeader("bag");
document.getElementById("footer").innerHTML = renderFooter();

function renderNotice() {
  const bag = read("bag");
  const coupon = read("coupon");
  if (coupon) {
    const reason = getCouponUnavailableReason(coupon, bag.reduce((sum,line) => sum + line.price * line.quantity, 0));
    if (reason) {
      write("coupon", null);
      showToast(`Coupon removed: ${reason}`);
      return null;
    }
  }
  return coupon;
}
function render() {
  let bag = read("bag");
  const coupon = renderNotice();
  const content = document.getElementById("bag-content");
  updateBagBadge();
  if (!bag.length) {
    content.innerHTML = `<div class="empty-state"><h1>Bag is empty</h1><p>The next drop is waiting.</p><a class="button button-primary" href="index.html">Start shopping</a></div>`;
    return;
  }
  const totals = calculatePricing(bag, coupon);
  content.innerHTML = `<div class="bag-layout">
    <section class="bag-lines" aria-label="Bag items">${bag.map((line,index) => `
      <article class="bag-line">
        <img src="${line.image}" alt="${line.name}" onerror="this.onerror=null;this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22500%22%3E%3Crect width=%22100%25%22 height=%22100%25%22 fill=%22%23ddd%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-family=%22Arial%22 font-size=%2224%22%3EDROPZONE%3C/text%3E%3C/svg%3E'">
        <div class="bag-product">
          <div class="product-brand">${line.brand}</div><h2>${line.name}</h2>
          <label>${line.variantLabel}: <select data-variant="${index}" aria-label="Change ${line.variantLabel}">${line.variants.map(v => `<option ${v === line.variant ? "selected":""}>${v}</option>`).join("")}</select></label>
          <div class="quantity"><button type="button" data-minus="${index}" aria-label="Decrease quantity">−</button><output>${line.quantity}</output><button type="button" data-plus="${index}" aria-label="Increase quantity">+</button></div>
        </div>
        <div class="line-actions"><strong>${formatMoney(line.price * line.quantity)}</strong><button type="button" data-remove="${index}">Remove</button><button type="button" data-wish="${index}">Move to wishlist</button></div>
      </article>`).join("")}</section>
    <aside class="summary-card" aria-label="Price summary">
      <h2>Price drop</h2>
      ${coupon ? `<button class="coupon-remove" id="remove-coupon">Applied ${coupon.code} · Remove</button>` : `<a class="coupon-link" href="coupons.html"><span>Apply coupon</span><strong>›</strong></a>`}
      ${renderSummary(totals)}
      ${totals.remainingForFreeDelivery > 0 ? `<p>Add ${formatMoney(totals.remainingForFreeDelivery)} more for free delivery</p><div class="delivery-progress"><div style="width:${Math.min(100, totals.subtotal / 999 * 100)}%"></div></div>` : `<p>Free delivery unlocked</p><div class="delivery-progress"><div style="width:100%"></div></div>`}
      <a class="button button-primary" style="display:grid;text-align:center;text-decoration:none" href="checkout.html">Continue to checkout</a>
    </aside>
  </div>`;
  wireBagEvents();
}
function renderSummary(t) {
  return `<div class="summary-row"><span>Total MRP</span><strong>${formatMoney(t.mrp)}</strong></div>
    <div class="summary-row"><span>Discount on MRP</span><strong>−${formatMoney(t.mrpDiscount)}</strong></div>
    <div class="summary-row"><span>Coupon discount</span><strong>−${formatMoney(t.couponDiscount)}</strong></div>
    <div class="summary-row"><span>Delivery fee</span><strong>${t.delivery ? formatMoney(t.delivery) : "FREE"}</strong></div>
    <div class="summary-row total"><span>Amount payable</span><strong>${formatMoney(t.payable)}</strong></div>
    <div class="saving">You're saving ${formatMoney(t.savings)}</div>`;
}
function wireBagEvents() {
  let bag = read("bag");
  document.querySelectorAll("[data-plus]").forEach(b => b.addEventListener("click", () => changeQuantity(+b.dataset.plus, 1)));
  document.querySelectorAll("[data-minus]").forEach(b => b.addEventListener("click", () => changeQuantity(+b.dataset.minus, -1)));
  document.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => removeLine(+b.dataset.remove)));
  document.querySelectorAll("[data-wish]").forEach(b => b.addEventListener("click", () => moveToWishlist(+b.dataset.wish)));
  document.querySelectorAll("[data-variant]").forEach(select => select.addEventListener("change", () => changeVariant(+select.dataset.variant, select.value)));
  document.getElementById("remove-coupon")?.addEventListener("click", () => { write("coupon", null); render(); showToast("Coupon removed"); });
  function changeQuantity(index, delta) {
    bag[index].quantity = Math.max(1, Math.min(10, bag[index].quantity + delta));
    write("bag", bag); render();
  }
  function removeLine(index) {
    const removed = bag[index]; bag.splice(index,1); write("bag",bag);
    render();
    showToast("Removed from bag", "Undo", () => { bag = read("bag"); bag.splice(Math.min(index,bag.length),0,removed); write("bag",bag); render(); });
  }
  function moveToWishlist(index) {
    const line = bag[index]; let wishlist = read("wishlist");
    if (!wishlist.includes(line.id)) { wishlist.push(line.id); write("wishlist",wishlist); }
    bag.splice(index,1); write("bag",bag); render();
    showToast("Moved to wishlist");
  }
  function changeVariant(index, variant) {
    const current = bag[index];
    const duplicate = bag.findIndex((line,i) => i !== index && line.id === current.id && line.variant === variant);
    if (duplicate >= 0) {
      bag[duplicate].quantity = Math.min(10, bag[duplicate].quantity + current.quantity);
      bag.splice(index,1);
    } else current.variant = variant;
    write("bag",bag); render(); showToast("Variant updated");
  }
}
render();
