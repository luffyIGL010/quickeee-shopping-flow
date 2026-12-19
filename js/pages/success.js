import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { read, write } from "../lib/storage.js";
import { formatMoney } from "../lib/money.js";

document.getElementById("header").innerHTML = renderHeader();
document.getElementById("footer").innerHTML = renderFooter();
const order = read("lastOrder");
if (!order) { location.href = "index.html"; throw new Error("Redirecting without completed order"); }

const date = new Date(order.date);
const delivery = new Date(date);
delivery.setDate(delivery.getDate() + 1);
document.getElementById("success-content").innerHTML = `<article class="success-card">
<div class="checkmark-wrap"><div class="confetti"></div><div class="checkmark" aria-label="Order confirmed">✓</div></div>
<h1>Order placed</h1><div class="order-amount">${formatMoney(order.amount)}</div>
<div class="order-meta">
<div><span>Order ID</span><strong>${order.id}</strong></div><div><span>Payment</span><strong>${order.method}</strong></div>
<div><span>Date & time</span><strong>${date.toLocaleString("en-IN")}</strong></div><div><span>Estimated delivery</span><strong>${delivery.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}</strong></div>
</div><section class="items-summary" aria-label="Items summary">${order.items.map(item => `<div><span>${item.quantity} × ${item.name} (${item.variant})</span><strong>${formatMoney(item.price*item.quantity)}</strong></div>`).join("")}</section>
<div class="success-actions"><button class="button" type="button" id="receipt">Download receipt</button><button class="button button-primary" type="button" id="continue">Continue shopping</button></div>
</article>`;

document.getElementById("continue").addEventListener("click", () => {
  write("bag",[]);
  write("coupon",null);
  location.href = "index.html";
});
document.getElementById("receipt").addEventListener("click", () => {
  const text = [
    "DROPZONE — ORDER RECEIPT",
    `Order ID: ${order.id}`,
    `Amount paid: ${formatMoney(order.amount)}`,
    `Payment method: ${order.method}`,
    `Date: ${date.toLocaleString("en-IN")}`,
    `Estimated delivery: ${delivery.toLocaleDateString("en-IN")}`,
    "",
    ...order.items.map(item => `${item.quantity} × ${item.name} (${item.variant}) — ${formatMoney(item.price*item.quantity)}`)
  ].join("\n");
  const blob = new Blob([text],{type:"text/plain"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = `${order.id}-receipt.txt`; link.click();
  URL.revokeObjectURL(url);
});
