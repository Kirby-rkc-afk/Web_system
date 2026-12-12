import { describe, it, expect } from "vitest";
import {
  isValidPhPhone,
  isValidPhPostal,
  isValidEmail,
  normalizePhone,
  ORDER_TRANSITIONS,
  deriveParentOrderStatus,
} from "@/lib/validators";

describe("validators", () => {
  describe("isValidPhPhone", () => {
    it("accepts valid 09 format", () => {
      expect(isValidPhPhone("09171234567")).toBe(true);
      expect(isValidPhPhone("0917-123-4567")).toBe(true);
      expect(isValidPhPhone("0917 123 4567")).toBe(true);
    });

    it("accepts valid +63 format", () => {
      expect(isValidPhPhone("+639171234567")).toBe(true);
      expect(isValidPhPhone("+63 917 123 4567")).toBe(true);
    });

    it("rejects invalid formats", () => {
      expect(isValidPhPhone("0917123456")).toBe(false); // too short
      expect(isValidPhPhone("08171234567")).toBe(false); // wrong prefix
      expect(isValidPhPhone("1234567890")).toBe(false);
      expect(isValidPhPhone("")).toBe(false);
    });
  });

  describe("isValidPhPostal", () => {
    it("accepts valid 4-digit codes", () => {
      expect(isValidPhPostal("4500")).toBe(true);
      expect(isValidPhPostal(" 4500 ")).toBe(true);
      expect(isValidPhPostal("1000")).toBe(true);
    });

    it("rejects invalid codes", () => {
      expect(isValidPhPostal("450")).toBe(false);
      expect(isValidPhPostal("45000")).toBe(false);
      expect(isValidPhPostal("abcd")).toBe(false);
      expect(isValidPhPostal("")).toBe(false);
    });
  });

  describe("isValidEmail", () => {
    it("accepts valid emails", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
      expect(isValidEmail("user.name@domain.co.uk")).toBe(true);
      expect(isValidEmail("user+tag@example.org")).toBe(true);
    });

    it("rejects invalid emails", () => {
      expect(isValidEmail("invalid")).toBe(false);
      expect(isValidEmail("@example.com")).toBe(false);
      expect(isValidEmail("test@")).toBe(false);
      expect(isValidEmail("")).toBe(false);
      expect(isValidEmail("a@b")).toBe(false); // too short domain
    });
  });

  describe("normalizePhone", () => {
    it("strips formatting", () => {
      expect(normalizePhone("0917-123-4567")).toBe("09171234567");
      expect(normalizePhone("+63 917 123 4567")).toBe("+639171234567");
      expect(normalizePhone("(0917) 123-4567")).toBe("09171234567");
    });
  });

  describe("ORDER_TRANSITIONS", () => {
    it("defines valid next statuses", () => {
      expect(ORDER_TRANSITIONS.Pending).toEqual(["Packed", "Cancelled"]);
      expect(ORDER_TRANSITIONS.Packed).toEqual(["Shipped"]);
      expect(ORDER_TRANSITIONS.Shipped).toEqual(["Delivered"]);
      expect(ORDER_TRANSITIONS.Delivered).toEqual([]);
      expect(ORDER_TRANSITIONS.Cancelled).toEqual([]);
    });
  });

  describe("deriveParentOrderStatus", () => {
    it("returns Pending for all pending items", () => {
      expect(deriveParentOrderStatus(["Pending", "Pending"])).toBe("Pending");
    });

    it("returns Delivered when all active items delivered", () => {
      expect(deriveParentOrderStatus(["Delivered", "Delivered"])).toBe("Delivered");
      expect(deriveParentOrderStatus(["Delivered", "Cancelled"])).toBe("Delivered");
    });

    it("returns Shipped when all active items shipped or delivered", () => {
      expect(deriveParentOrderStatus(["Shipped", "Delivered"])).toBe("Shipped");
      expect(deriveParentOrderStatus(["Shipped", "Shipped"])).toBe("Shipped");
    });

    it("returns Cancelled when all items cancelled", () => {
      expect(deriveParentOrderStatus(["Cancelled", "Cancelled"])).toBe("Cancelled");
    });

    it("returns Processing for mixed active statuses", () => {
      expect(deriveParentOrderStatus(["Pending", "Packed"])).toBe("Processing");
      expect(deriveParentOrderStatus(["Packed", "Shipped"])).toBe("Processing");
    });

    it("handles empty array", () => {
      expect(deriveParentOrderStatus([])).toBe("Pending");
    });
  });
});