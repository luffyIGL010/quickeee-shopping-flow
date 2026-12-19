const PREFIX = "dropzone:";
const defaults = { bag:[], wishlist:[], coupon:null, addressId:"a1", lastMethod:"upi", lastOrder:null };

export function read(key) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : structuredClone(defaults[key] ?? null);
  } catch (error) {
    // Corrupted values fall back safely instead of breaking every screen.
    return structuredClone(defaults[key] ?? null);
  }
}
export function write(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
  catch (error) { console.error("Could not save", key); }
}
