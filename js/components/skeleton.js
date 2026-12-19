export function listingSkeleton(count = 8) {
  return `<div class="product-grid">${Array.from({length:count}, () => `<div class="product-card skeleton-card"><div class="skeleton image-skeleton"></div><div class="skeleton line-skeleton"></div><div class="skeleton line-skeleton short"></div></div>`).join("")}</div>`;
}
