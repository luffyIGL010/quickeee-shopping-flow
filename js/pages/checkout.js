import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { read, write } from "../lib/storage.js";
import { calculatePricing } from "../lib/pricing.js";
import { formatMoney } from "../lib/money.js";
import { addresses } from "../data/addresses.js";
import { banks } from "../data/banks.js";
import { validPhone, validPincode, validUpi, validCardNumber, validExpiry } from "../lib/validators.js";
import { detectCardType } from "../lib/cardType.js";

document.getElementById("header").innerHTML = renderHeader("bag");
document.getElementById("footer").innerHTML = renderFooter();
const bag = read("bag");
if (!bag.length) { location.href = "index.html"; throw new Error("Redirecting empty bag"); }
const coupon = read("coupon");
const totals = calculatePricing(bag,coupon);

let customAddress = read("addressId") === "new" ? null : null;
let selectedAddressId = read("addressId") || "a1";
let selectedBank = "";
let selectedMethod = read("lastMethod") || "upi";
let processing = false;

function allAddresses() {
  const extra = read("savedAddresses") || [];
  return [...addresses, ...extra];
}
function renderAddress() {
  const address = allAddresses().find(a => a.id === selectedAddressId) || addresses[0];
  selectedAddressId = address.id;
  document.getElementById("address-display").innerHTML = `<div class="address-card"><strong>${address.name}</strong><br>${address.address}<br>${address.city}, ${address.state} — ${address.pincode}<br>Phone: ${address.phone}</div>`;
  write("addressId",address.id);
}
renderAddress();

document.getElementById("change-address").addEventListener("click", () => {
  const list = allAddresses();
  const current = list.findIndex(a => a.id === selectedAddressId);
  selectedAddressId = list[(current + 1) % list.length].id;
  renderAddress();
});
document.getElementById("new-address").addEventListener("click", () => {
  const form = document.getElementById("address-form");
  form.hidden = !form.hidden;
  if (!form.hidden) form.elements.name.focus();
});
document.getElementById("address-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.target);
  const address = Object.fromEntries(data.entries());
  if (!validPhone(address.phone)) { document.getElementById("payment-error").textContent = "Enter a valid 10-digit phone number"; return; }
  if (!validPincode(address.pincode)) { document.getElementById("payment-error").textContent = "Enter a valid 6-digit pincode"; return; }
  address.id = "a" + Date.now();
  const saved = read("savedAddresses") || [];
  saved.push(address); write("savedAddresses",saved);
  selectedAddressId = address.id; write("addressId",address.id);
  event.target.hidden = true; renderAddress();
  document.getElementById("payment-error").textContent = "";
});

function summaryMarkup() {
  return `<h2>Order summary</h2>
    <div class="summary-row"><span>Total MRP</span><strong>${formatMoney(totals.mrp)}</strong></div>
    <div class="summary-row"><span>MRP discount</span><strong>−${formatMoney(totals.mrpDiscount)}</strong></div>
    <div class="summary-row"><span>Coupon</span><strong>−${formatMoney(totals.couponDiscount)}</strong></div>
    <div class="summary-row"><span>Delivery</span><strong>${totals.delivery ? formatMoney(totals.delivery) : "FREE"}</strong></div>
    <div class="summary-row total"><strong>Amount payable</strong><strong>${formatMoney(totals.payable)}</strong></div>
    <button class="button button-primary pay-button" type="button" data-pay>Pay ${formatMoney(totals.payable)}</button>`;
}
document.getElementById("checkout-summary").innerHTML = summaryMarkup();
document.getElementById("mobile-summary").innerHTML = `<strong>Total: ${formatMoney(totals.payable)}</strong><div>${bag.length} item(s)</div>`;
document.getElementById("mobile-pay").querySelector("[data-pay]").textContent = `Pay ${formatMoney(totals.payable)}`;
document.getElementById("mobile-pay").addEventListener("click", event => {
  if (event.target.classList.contains("pay-button")) return;
  document.getElementById("mobile-pay").classList.toggle("open");
});

function chooseMethod(method) {
  selectedMethod = method; write("lastMethod",method);
  document.querySelectorAll(".payment-tab").forEach(tab => tab.classList.toggle("active",tab.dataset.method === method));
  document.querySelectorAll(".payment-panel").forEach(panel => panel.classList.toggle("active",panel.dataset.panel === method));
  validate();
}
document.querySelectorAll(".payment-tab").forEach(tab => tab.addEventListener("click", () => chooseMethod(tab.dataset.method)));
chooseMethod(selectedMethod);

function renderBanks(filter="") {
  document.getElementById("bank-grid").innerHTML = banks.filter(b => b.toLowerCase().includes(filter.toLowerCase())).map(bank =>
    `<button type="button" data-bank="${bank}" class="${selectedBank === bank ? "selected" : ""}">${bank}</button>`).join("");
  document.querySelectorAll("[data-bank]").forEach(button => button.addEventListener("click", () => { selectedBank = button.dataset.bank; renderBanks(document.getElementById("bank-search").value); validate(); }));
}
renderBanks();
document.getElementById("bank-search").addEventListener("input", event => renderBanks(event.target.value));

const codStatus = document.getElementById("cod-status");
function updateCod() {
  if (totals.payable >= 5000) codStatus.innerHTML = `<p class="cod-disabled">COD unavailable for orders of ₹5,000 or more.</p>`;
  else codStatus.innerHTML = `<p>Cash on delivery is available.</p>`;
}
updateCod();

const cardNumber = document.getElementById("card-number");
cardNumber.addEventListener("input", () => {
  const digits = cardNumber.value.replace(/\D/g,"").slice(0,16);
  cardNumber.value = digits.replace(/(\d{4})(?=\d)/g,"$1 ");
  document.getElementById("card-type").textContent = detectCardType(digits);
  validate();
});
["upi-id","card-expiry","card-cvv","card-name","bank-search"].forEach(id => document.getElementById(id)?.addEventListener("input",validate));

function validAddress() {
  const addr = allAddresses().find(a => a.id === selectedAddressId);
  return addr && validPhone(addr.phone) && validPincode(addr.pincode);
}
function validate() {
  if (processing) return false;
  let valid = validAddress();
  let error = "";
  if (selectedMethod === "upi") {
    const upi = document.getElementById("upi-id").value.trim();
    valid = valid && validUpi(upi);
    if (upi && !validUpi(upi)) error = "Enter a UPI ID in name@handle format";
  }
  if (selectedMethod === "card") {
    const number = document.getElementById("card-number").value;
    valid = valid && validCardNumber(number) && validExpiry(document.getElementById("card-expiry").value) && /^\d{3}$/.test(document.getElementById("card-cvv").value) && document.getElementById("card-name").value.trim().length > 1;
  }
  if (selectedMethod === "netbank") valid = valid && !!selectedBank;
  if (selectedMethod === "cod") valid = valid && totals.payable < 5000;
  document.querySelectorAll("[data-pay]").forEach(button => button.disabled = !valid);
  if (error) document.getElementById("payment-error").textContent = error;
  else document.getElementById("payment-error").textContent = "";
  return valid;
}
validate();

function payLabel(button, text) { button.innerHTML = text; }
async function submitPayment() {
  if (processing || !validate()) return;
  if (selectedMethod === "upi" && document.getElementById("upi-id").value.trim().toLowerCase() === "fail@upi") {
    document.getElementById("payment-error").innerHTML = `Payment failed. <button type="button" id="retry-payment" class="button">Retry</button>`;
    document.getElementById("retry-payment").addEventListener("click", () => document.getElementById("payment-error").textContent = "");
    return;
  }
  processing = true;
  document.querySelectorAll("input,select,button").forEach(el => el.disabled = true);
  document.querySelectorAll("[data-pay]").forEach(button => payLabel(button, `<span class="spinner"></span>Processing…`));
  await new Promise(resolve => setTimeout(resolve,2000));
  const order = {
    id:"QK" + Math.random().toString(36).slice(2,10).toUpperCase(),
    amount:totals.payable, method: selectedMethod === "upi" ? "UPI" : selectedMethod === "card" ? "Card" : selectedMethod === "netbank" ? `Net banking (${selectedBank})` : "Cash on delivery",
    date:new Date().toISOString(), items:bag.map(line => ({name:line.name, variant:line.variant, quantity:line.quantity, price:line.price})),
    address:allAddresses().find(a => a.id === selectedAddressId)
  };
  write("lastOrder",order);
  location.href = "success.html";
}
document.querySelectorAll("[data-pay]").forEach(button => button.addEventListener("click",submitPayment));
document.addEventListener("keydown", event => { if (event.key === "Enter" && selectedMethod !== "cod") submitPayment(); });
