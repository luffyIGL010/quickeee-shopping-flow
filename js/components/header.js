import { read } from "../lib/storage.js";

export function renderHeader(active = "") {
  const bag = read("bag");
  const count = bag.reduce((sum, line) => sum + line.quantity, 0);
  return `<header class="site-header">
    <div class="marquee" aria-label="Store announcement"><div>60 MIN DELIVERY • FREE SHIPPING ABOVE ₹999 • 60 MIN DELIVERY • FREE SHIPPING ABOVE ₹999 •</div></div>
    <div class="header-main">
      <a class="logo" href="index.html" aria-label="DROPZONE home">DROP<span>ZONE</span></a>
      <nav aria-label="Main navigation">
        <a class="${active === "shop" ? "active" : ""}" href="index.html">Shop</a>
        <a href="bag.html" class="bag-link ${active === "bag" ? "active" : ""}" aria-label="Shopping bag with ${count} items">
          Bag <span class="bag-count">${count}</span>
        </a>
      </nav>
    </div>
  </header>`;
}

export function updateBagBadge() {
  const count = read("bag").reduce((sum, line) => sum + line.quantity, 0);
  document.querySelectorAll(".bag-count").forEach(el => el.textContent = count);
  document.querySelectorAll(".bag-link").forEach(el => el.setAttribute("aria-label", `Shopping bag with ${count} items`));
}
