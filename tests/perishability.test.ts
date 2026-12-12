import { describe, it, expect } from "vitest";
import {
  computeAllowedDeliveryTiers,
  isValidDeliveryTier,
  normalizeProductPerishability,
  DELIVERY_TIER_LABELS,
  PERISHABILITY_LABELS,
} from "@/lib/modules/perishability";

describe("perishability module", () => {
  describe("computeAllowedDeliveryTiers", () => {
    it("allows all tiers for NON_FOOD", () => {
      const result = computeAllowedDeliveryTiers([
        { perishabilityType: "NON_FOOD", isShippable: true },
      ]);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER", "COURIER"]);
      expect(result.blockedReasons).toEqual({});
    });

    it("allows all tiers for SHELF_STABLE", () => {
      const result = computeAllowedDeliveryTiers([
        { perishabilityType: "SHELF_STABLE", isShippable: true },
      ]);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER", "COURIER"]);
    });

    it("blocks COURIER for SEMI_PERISHABLE", () => {
      const result = computeAllowedDeliveryTiers([
        { perishabilityType: "SEMI_PERISHABLE", isShippable: true },
      ]);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER"]);
      expect(result.blockedReasons.COURIER).toContain("Semi-perishable");
    });

    it("blocks COURIER for PERISHABLE", () => {
      const result = computeAllowedDeliveryTiers([
        { perishabilityType: "PERISHABLE", isShippable: true },
      ]);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER"]);
      expect(result.blockedReasons.COURIER).toContain("perishable");
    });

    it("blocks COURIER when isShippable=false", () => {
      const result = computeAllowedDeliveryTiers([
        { perishabilityType: "NON_FOOD", isShippable: false },
      ]);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER"]);
      expect(result.blockedReasons.COURIER).toContain("non-shippable");
    });

    it("blocks LOCAL_RIDER for PERISHABLE past cutoff", () => {
      // Use a time in the past (Manila time)
      const pastCutoff = "10:00";
      const futureTime = new Date("2024-01-15T12:00:00+08:00"); // 12:00 Manila
      const result = computeAllowedDeliveryTiers([
        {
          perishabilityType: "PERISHABLE",
          isShippable: true,
          orderCutoffTime: pastCutoff,
        },
      ], futureTime);
      expect(result.allowed).toEqual(["PICKUP"]);
      expect(result.blockedReasons.LOCAL_RIDER).toContain("Past 10:00 cut-off");
    });

    it("allows LOCAL_RIDER for PERISHABLE before cutoff", () => {
      const futureCutoff = "14:00";
      const currentTime = new Date("2024-01-15T12:00:00+08:00"); // 12:00 Manila
      const result = computeAllowedDeliveryTiers([
        {
          perishabilityType: "PERISHABLE",
          isShippable: true,
          orderCutoffTime: futureCutoff,
        },
      ], currentTime);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER"]);
      expect(result.blockedReasons.LOCAL_RIDER).toBeUndefined();
    });

    it("most restrictive tier wins for mixed items", () => {
      const result = computeAllowedDeliveryTiers([
        { perishabilityType: "NON_FOOD", isShippable: true },
        { perishabilityType: "PERISHABLE", isShippable: true },
      ]);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER"]);
    });

    it("handles unknown perishability type as NON_FOOD", () => {
      const result = computeAllowedDeliveryTiers([
        { perishabilityType: "UNKNOWN_TYPE", isShippable: true },
      ]);
      expect(result.allowed).toEqual(["PICKUP", "LOCAL_RIDER", "COURIER"]);
    });
  });

  describe("isValidDeliveryTier", () => {
    it("accepts valid tiers", () => {
      expect(isValidDeliveryTier("PICKUP")).toBe(true);
      expect(isValidDeliveryTier("LOCAL_RIDER")).toBe(true);
      expect(isValidDeliveryTier("COURIER")).toBe(true);
    });

    it("rejects invalid tiers", () => {
      expect(isValidDeliveryTier("INVALID")).toBe(false);
      expect(isValidDeliveryTier("")).toBe(false);
      expect(isValidDeliveryTier(null)).toBe(false);
      expect(isValidDeliveryTier(123)).toBe(false);
    });
  });

  describe("normalizeProductPerishability", () => {
    it("defaults to NON_FOOD for invalid type", () => {
      const result = normalizeProductPerishability({ perishabilityType: "INVALID" });
      expect(result.perishabilityType).toBe("NON_FOOD");
    });

    it("accepts valid types", () => {
      expect(normalizeProductPerishability({ perishabilityType: "SEMI_PERISHABLE" }).perishabilityType)
        .toBe("SEMI_PERISHABLE");
      expect(normalizeProductPerishability({ perishabilityType: "PERISHABLE" }).perishabilityType)
        .toBe("PERISHABLE");
      expect(normalizeProductPerishability({ perishabilityType: "SHELF_STABLE" }).perishabilityType)
        .toBe("SHELF_STABLE");
    });

    it("defaults storage to ROOM_TEMP", () => {
      expect(normalizeProductPerishability({ storageType: "INVALID" }).storageType)
        .toBe("ROOM_TEMP");
      expect(normalizeProductPerishability({ storageType: "REFRIGERATED" }).storageType)
        .toBe("REFRIGERATED");
      expect(normalizeProductPerishability({ storageType: "FROZEN" }).storageType)
        .toBe("FROZEN");
    });

    it("validates shelfLifeDays (minimum 1 day)", () => {
      expect(normalizeProductPerishability({ shelfLifeDays: 5 }).shelfLifeDays).toBe(5);
      expect(normalizeProductPerishability({ shelfLifeDays: "3" }).shelfLifeDays).toBe(3);
      expect(normalizeProductPerishability({ shelfLifeDays: 0 }).shelfLifeDays).toBe(1); // clamped to minimum 1
      expect(normalizeProductPerishability({ shelfLifeDays: -1 }).shelfLifeDays).toBe(1); // clamped to minimum 1
      expect(normalizeProductPerishability({}).shelfLifeDays).toBeNull();
    });

    it("validates orderCutoffTime format", () => {
      expect(() => normalizeProductPerishability({ orderCutoffTime: "25:00" })).toThrow();
      expect(() => normalizeProductPerishability({ orderCutoffTime: "12:60" })).toThrow();
      expect(() => normalizeProductPerishability({ orderCutoffTime: "abc" })).toThrow();
      expect(normalizeProductPerishability({ orderCutoffTime: "14:30" }).orderCutoffTime)
        .toBe("14:30");
      expect(normalizeProductPerishability({ orderCutoffTime: "" }).orderCutoffTime)
        .toBeNull();
    });

    it("computes isShippable based on type", () => {
      // SHELF_STABLE and NON_FOOD can ship
      expect(normalizeProductPerishability({ perishabilityType: "SHELF_STABLE" }).isShippable).toBe(true);
      expect(normalizeProductPerishability({ perishabilityType: "NON_FOOD" }).isShippable).toBe(true);
      // SEMI_PERISHABLE and PERISHABLE cannot ship via courier
      expect(normalizeProductPerishability({ perishabilityType: "SEMI_PERISHABLE" }).isShippable).toBe(false);
      expect(normalizeProductPerishability({ perishabilityType: "PERISHABLE" }).isShippable).toBe(false);
    });

    it("respects explicit isShippable=false", () => {
      expect(normalizeProductPerishability({ perishabilityType: "SHELF_STABLE", isShippable: false }).isShippable)
        .toBe(false);
    });

    it("computes allowedDeliveryTiers", () => {
      const result = normalizeProductPerishability({ perishabilityType: "SEMI_PERISHABLE" });
      expect(result.allowedDeliveryTiers).toEqual(["PICKUP", "LOCAL_RIDER"]);
    });

    it("handles madeToOrder", () => {
      expect(normalizeProductPerishability({ madeToOrder: true }).madeToOrder).toBe(true);
      expect(normalizeProductPerishability({ madeToOrder: "true" }).madeToOrder).toBe(true);
      expect(normalizeProductPerishability({}).madeToOrder).toBe(false);
    });
  });

  describe("constants", () => {
    it("has delivery tier labels", () => {
      expect(DELIVERY_TIER_LABELS.PICKUP).toContain("Pickup");
      expect(DELIVERY_TIER_LABELS.LOCAL_RIDER).toContain("Local Rider");
      expect(DELIVERY_TIER_LABELS.COURIER).toContain("Courier");
    });

    it("has perishability labels", () => {
      expect(PERISHABILITY_LABELS.NON_FOOD).toContain("Non-food");
      expect(PERISHABILITY_LABELS.SHELF_STABLE).toContain("Shelf-stable");
      expect(PERISHABILITY_LABELS.SEMI_PERISHABLE).toContain("Semi-perishable");
      expect(PERISHABILITY_LABELS.PERISHABLE).toContain("Perishable");
    });
  });
});