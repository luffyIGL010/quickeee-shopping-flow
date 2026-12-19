export function showToast(message, actionLabel, action) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span>${message}</span>${actionLabel ? `<button type="button">${actionLabel}</button>` : ""}`;
  toast.classList.add("show");
  const button = toast.querySelector("button");
  if (button && action) button.addEventListener("click", () => { action(); toast.classList.remove("show"); });
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 5000);
}
