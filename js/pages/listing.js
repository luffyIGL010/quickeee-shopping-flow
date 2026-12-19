import { renderHeader, updateBagBadge } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { listingSkeleton } from "../components/skeleton.js";
import { openVariantSheet } from "../components/variantSheet.js";
import { showToast } from "../components/toast.js";
import { products } from "../data/products.js";
import { read, write } from "../lib/storage.js";
import { formatMoney } from "../lib/money.js";

document.getElementById("header").innerHTML = renderHeader("shop");
document.getElementById("footer").innerHTML = renderFooter();

const grid = document.getElementById("products");
let wishlist = read("wishlist");
grid.innerHTML = listingSkeleton();

const category = document.getElementById("category");
[...new Set(products.map(p => p.category))].sort().forEach(name => {
  category.add(new Option(name, name));
});

function discountPercent(product) {
  return Math.round((product.mrp - product.price) / product.mrp * 100);
}
function imageFallback(event) {
  event.target.onerror = null;
  event.target.removeAttribute("srcset");
  event.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='750'%3E%3Crect width='100%25' height='100%25' fill='%23ddd'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' font-family='Arial' font-size='32'%3EDROPZONE%3C/text%3E%3C/svg%3E";
}
function render() {
  const search = document.getElementById("search").value.trim().toLowerCase();
  const chosenCategory = category.value;
  const min = Number(document.getElementById("min-price").value) || 0;
  const max = Number(document.getElementById("max-price").value) || Infinity;
  let filtered = products.filter(p =>
    (!chosenCategory || p.category === chosenCategory) &&
    p.price >= min && p.price <= max &&
    (!search || `${p.brand} ${p.name} ${p.category}`.toLowerCase().includes(search))
  );
  const sort = document.getElementById("sort").value;
  if (sort === "low") filtered.sort((a,b) => a.price-b.price);
  if (sort === "high") filtered.sort((a,b) => b.price-a.price);
  if (sort === "discount") filtered.sort((a,b) => discountPercent(b)-discountPercent(a));
  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state"><h2>Nothing in this drop</h2><p>Try widening your filters.</p><button class="button button-primary" id="clear">Clear filters</button></div>`;
    document.getElementById("clear").addEventListener("click", clearFilters);
    return;
  }
  grid.innerHTML = `<div class="product-grid">${filtered.map(product => `
    <article class="product-card">
      <div class="discount-badge">${discountPercent(product)}% OFF</div>
      <button class="wish-button ${wishlist.includes(product.id) ? "active" : ""}" type="button" data-wish="${product.id}" aria-label="${wishlist.includes(product.id) ? "Remove from" : "Add to"} wishlist">♥</button>
      <div class="product-image">
        <img src="${product.images[0]}" alt="${product.brand} ${product.name}" onerror="this.onerror=null;this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22600%22 height=%22750%22%3E%3Crect width=%22100%25%22 height=%22100%25%22 fill=%22%23ddd%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22 font-family=%22Arial%22 font-size=%2232%22%3EDROPZONE%3C/text%3E%3C/svg%3E'">
        ${product.images[1] ? `<img class="alt" src="${product.images[1]}" alt="" onerror="this.style.display='none'">` : ""}
      </div>
      <div class="product-info">
        <div class="product-brand">${product.brand}</div><h2>${product.name}</h2>
        <div class="price-row"><strong>${formatMoney(product.price)}</strong><del>${formatMoney(product.mrp)}</del></div>
        <button class="button button-primary" type="button" data-add="${product.id}">Add to bag</button>
      </div>
    </article>`).join("")}</div>`;
  grid.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => {
    const product = products.find(p => p.id === button.dataset.add);
    openVariantSheet(product, variant => addToBag(product, variant));
  }));
  grid.querySelectorAll("[data-wish]").forEach(button => button.addEventListener("click", () => toggleWish(button.dataset.wish)));
}
function toggleWish(id) {
  wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist, id];
  write("wishlist", wishlist);
  render();
  showToast(wishlist.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
}
function addToBag(product, variant) {
  const bag = read("bag");
  const existing = bag.find(line => line.id === product.id && line.variant === variant);
  if (existing) existing.quantity = Math.min(10, existing.quantity + 1);
  else bag.push({ id:product.id, name:product.name, brand:product.brand, price:product.price, mrp:product.mrp, image:product.images[0], variant, variantLabel:product.variantLabel, variants:product.variants, quantity:1 });
  write("bag", bag);
  updateBagBadge();
  showToast(`${product.name} added`, "View bag", () => location.href = "bag.html");
}
function clearFilters() {
  document.getElementById("search").value = "";
  category.value = "";
  document.getElementById("min-price").value = "";
  document.getElementById("max-price").value = "";
  document.getElementById("sort").value = "featured";
  render();
}
["search","category","min-price","max-price","sort"].forEach(id => document.getElementById(id).addEventListener("input", render));
setTimeout(render, 800);
