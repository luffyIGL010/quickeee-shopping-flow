export function openVariantSheet(product, onAdd) {
  let sheet = document.querySelector(".variant-modal");
  if (!sheet) {
    sheet = document.createElement("div");
    sheet.className = "variant-modal";
    document.body.appendChild(sheet);
  }
  sheet.innerHTML = `<div class="sheet-backdrop" data-close></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-labelledby="variant-title">
      <button class="sheet-close" type="button" aria-label="Close variant picker" data-close>×</button>
      <div class="sheet-product"><img src="${product.images[0]}" alt=""><div><strong>${product.brand}</strong><h2 id="variant-title">${product.name}</h2></div></div>
      <fieldset><legend>Choose ${product.variantLabel}</legend><div class="variant-options">${product.variants.map((v,i) => `<label><input type="radio" name="variant" value="${v}" ${i === 0 ? "checked" : ""}><span>${v}</span></label>`).join("")}</div></fieldset>
      <button type="button" class="button button-primary sheet-add">Add to bag</button>
    </section>`;
  sheet.classList.add("open");
  sheet.querySelector(".sheet-add").addEventListener("click", () => {
    const variant = sheet.querySelector("input[name='variant']:checked").value;
    onAdd(variant);
    sheet.classList.remove("open");
  });
  sheet.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", () => sheet.classList.remove("open")));
  sheet.querySelector("input").focus();
}
