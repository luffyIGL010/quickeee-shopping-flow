export function validPhone(value) { return /^\d{10}$/.test(value.trim()); }
export function validPincode(value) { return /^\d{6}$/.test(value.trim()); }
export function validUpi(value) { return /^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(value.trim()); }
export function validCardNumber(value) {
  const digits = value.replace(/\D/g, "");
  return /^\d{16}$/.test(digits) && luhn(digits);
}
export function luhn(number) {
  let sum = 0;
  let doubleNext = false;
  for (let i = number.length - 1; i >= 0; i--) {
    let digit = Number(number[i]);
    if (doubleNext) { digit *= 2; if (digit > 9) digit -= 9; }
    sum += digit;
    doubleNext = !doubleNext;
  }
  return sum % 10 === 0;
}
export function validExpiry(value) {
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]), year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}
