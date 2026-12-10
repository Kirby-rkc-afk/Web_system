export const PH_MOBILE_REGEX = /^(?:0|\+?63)9\d{9}$/;
export const PH_POSTAL_REGEX = /^\d{4}$/;

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s()-]/g, "").trim();
}

export function isValidPhPhone(phone: string): boolean {
  return PH_MOBILE_REGEX.test(normalizePhone(phone));
}

export function isValidPhPostal(postalCode: string): boolean {
  return PH_POSTAL_REGEX.test(postalCode.trim());
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  return (
    trimmed.length > 3 &&
    trimmed.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
  );
}

export const ORDER_TRANSITIONS: Record<string, string[]> = {
  Pending: ["Packed", "Cancelled"],
  Packed: ["Shipped"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

export function deriveParentOrderStatus(itemStatuses: string[]): string {
  if (itemStatuses.length === 0) return "Pending";
  if (itemStatuses.every((s) => s === "Cancelled")) return "Cancelled";
  const active = itemStatuses.filter((s) => s !== "Cancelled");
  if (active.every((s) => s === "Delivered")) return "Delivered";
  if (active.every((s) => s === "Shipped" || s === "Delivered")) return "Shipped";
  if (active.every((s) => s === "Pending")) return "Pending";
  return "Processing";
}
