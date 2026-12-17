export const demo = {
  email: "aanya@example.com",
  password: "Creator@123",
  code: "123456",
};

export function emailPath(email: string) {
  const address = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(address) || address.includes("..")) return null;
  return address === demo.email ? "login" : "register";
}

export function phoneNumber(input: string) {
  const digits = input.replace(/[\s()-]/g, "").replace(/^(?:\+?91)(?=\d{10}$)/, "");
  return /^\d{10}$/.test(digits) ? "+91 " + digits.slice(0, 5) + " " + digits.slice(5) : null;
}

export function strong(value: string) {
  return value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value) && /[^\p{L}\p{N}\s]/u.test(value);
}

export function insertDigits(current: string[], start: number, text: string) {
  const digits = text.replace(/\D/g, "").slice(0, 6);
  const next = [...current];
  const offset = digits.length === 6 ? 0 : start;
  next.splice(offset, digits.length, ...digits);
  return { next: next.slice(0, 6), focus: Math.min(5, offset + digits.length) };
}
