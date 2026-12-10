export type PerishabilityType =
  | "SHELF_STABLE"
  | "SEMI_PERISHABLE"
  | "PERISHABLE"
  | "NON_FOOD";

export type StorageType = "ROOM_TEMP" | "REFRIGERATED" | "FROZEN";

export type DeliveryTier = "PICKUP" | "LOCAL_RIDER" | "COURIER";

export const PERISHABILITY_LABELS: Record<PerishabilityType, string> = {
  SHELF_STABLE: "A · Shelf-stable (pili nuts, tuyo, bottled sauce)",
  SEMI_PERISHABLE: "B · Semi-perishable (kakanin, pastries, 1–5 days)",
  PERISHABLE: "C · Perishable (fresh seafood, cooked food, frozen)",
  NON_FOOD: "D · Non-food (pottery, abaca, crafts, bags)",
};

export const DELIVERY_TIER_LABELS: Record<DeliveryTier, string> = {
  PICKUP: "Tier 1 · Store Pickup (Free, same town)",
  LOCAL_RIDER: "Tier 2 · Local Rider (Tiwi & nearby towns)",
  COURIER: "Tier 3 · J&T / LBC Courier (Nationwide)",
};

const BASE_TIERS: Record<PerishabilityType, DeliveryTier[]> = {
  SHELF_STABLE: ["PICKUP", "LOCAL_RIDER", "COURIER"],
  NON_FOOD: ["PICKUP", "LOCAL_RIDER", "COURIER"],
  SEMI_PERISHABLE: ["PICKUP", "LOCAL_RIDER"],
  PERISHABLE: ["PICKUP", "LOCAL_RIDER"],
};

const VALID_PERISHABILITY = new Set<string>(Object.keys(BASE_TIERS));
const VALID_STORAGE = new Set<string>(["ROOM_TEMP", "REFRIGERATED", "FROZEN"]);
const VALID_TIERS = new Set<string>(["PICKUP", "LOCAL_RIDER", "COURIER"]);
const CUTOFF_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface PerishableItemLike {
  name?: string;
  perishabilityType?: string | null;
  isShippable?: boolean | null;
  orderCutoffTime?: string | null;
}

/** Returns current HH:mm in Asia/Manila (UTC+8) for cut-off comparisons. */
function manilaTimeHHMM(now: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

/**
 * Computes the allowed delivery tiers for a set of cart/order items and
 * returns human-readable reasons if any tier is blocked.
 */
export function computeAllowedDeliveryTiers(
  items: PerishableItemLike[],
  now: Date = new Date()
): { allowed: DeliveryTier[]; blockedReasons: Partial<Record<DeliveryTier, string>> } {
  let allowed = new Set<DeliveryTier>(["PICKUP", "LOCAL_RIDER", "COURIER"]);
  const blockedReasons: Partial<Record<DeliveryTier, string>> = {};
  const currentHHMM = manilaTimeHHMM(now);

  for (const item of items) {
    const type = (
      item.perishabilityType && VALID_PERISHABILITY.has(item.perishabilityType)
        ? item.perishabilityType
        : "NON_FOOD"
    ) as PerishabilityType;

    const itemTiers = new Set(BASE_TIERS[type]);
    if (item.isShippable === false) {
      itemTiers.delete("COURIER");
    }

    if (!itemTiers.has("COURIER") && allowed.has("COURIER")) {
      allowed.delete("COURIER");
      blockedReasons.COURIER =
        "Semi-perishable/perishable or non-shippable items cannot be sent via J&T/LBC.";
    }

    if (
      type === "PERISHABLE" &&
      item.orderCutoffTime &&
      CUTOFF_REGEX.test(item.orderCutoffTime) &&
      currentHHMM > item.orderCutoffTime &&
      allowed.has("LOCAL_RIDER")
    ) {
      allowed.delete("LOCAL_RIDER");
      blockedReasons.LOCAL_RIDER = `Past ${item.orderCutoffTime} cut-off time for perishable rider delivery; pickup only.`;
    }
  }

  return {
    allowed: (["PICKUP", "LOCAL_RIDER", "COURIER"] as DeliveryTier[]).filter((t) =>
      allowed.has(t)
    ),
    blockedReasons,
  };
}

export function isValidDeliveryTier(value: unknown): value is DeliveryTier {
  return typeof value === "string" && VALID_TIERS.has(value);
}

/** Validates and normalizes seller-submitted perishability fields. */
export function normalizeProductPerishability(body: Record<string, unknown>) {
  const rawType = String(body?.perishabilityType ?? "NON_FOOD");
  const perishabilityType = (
    VALID_PERISHABILITY.has(rawType) ? rawType : "NON_FOOD"
  ) as PerishabilityType;

  const rawStorage = String(body?.storageType ?? "ROOM_TEMP");
  const storageType = (
    VALID_STORAGE.has(rawStorage) ? rawStorage : "ROOM_TEMP"
  ) as StorageType;

  const shelfLifeDays =
    body?.shelfLifeDays != null && body.shelfLifeDays !== ""
      ? Math.max(1, Math.trunc(Number(body.shelfLifeDays)))
      : null;

  const rawCutoff = body?.orderCutoffTime ? String(body.orderCutoffTime).trim() : null;
  if (rawCutoff && !CUTOFF_REGEX.test(rawCutoff)) {
    throw new Error("Order cut-off time must be in HH:mm 24-hour format (e.g. 14:00).");
  }

  // Launch rule: only Type A (SHELF_STABLE) and Type D (NON_FOOD) can ship via courier.
  const canShipByType =
    perishabilityType === "SHELF_STABLE" || perishabilityType === "NON_FOOD";
  const isShippable = canShipByType && body?.isShippable !== false;

  const allowedDeliveryTiers = isShippable
    ? BASE_TIERS[perishabilityType]
    : BASE_TIERS[perishabilityType].filter((t) => t !== "COURIER");

  return {
    perishabilityType,
    storageType,
    shelfLifeDays: Number.isFinite(shelfLifeDays) ? shelfLifeDays : null,
    packagingType: String(body?.packagingType ?? "").trim().slice(0, 80),
    isShippable,
    allowedDeliveryTiers,
    orderCutoffTime: rawCutoff,
    madeToOrder: Boolean(body?.madeToOrder ?? false),
  };
}
