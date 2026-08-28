import { describe, it, expect } from "vitest";
import {
  canTransition,
  assertTransition,
} from "@/lib/services/journey-state-machine";
import { PricingService } from "@/lib/services/pricing-service";
import { businessConfig } from "@/config/business";
import { JourneyService } from "@/lib/services/journey-service";

describe("Journey State Machine", () => {
  it("allows valid transitions", () => {
    expect(canTransition("SCHEDULED", "DRIVER_ASSIGNED")).toBe(true);
    expect(canTransition("DRIVER_ASSIGNED", "DRIVER_ARRIVED")).toBe(true);
    expect(canTransition("CHILD_ONBOARD", "EN_ROUTE")).toBe(true);
    expect(canTransition("EN_ROUTE", "ARRIVED_DESTINATION")).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(canTransition("SCHEDULED", "COMPLETED")).toBe(false);
    expect(canTransition("COMPLETED", "EN_ROUTE")).toBe(false);
  });

  it("assertTransition throws on invalid", () => {
    expect(() => assertTransition("SCHEDULED", "COMPLETED")).toThrow();
  });
});

describe("Pricing Service", () => {
  it("calculates breakdown correctly", () => {
    const breakdown = PricingService.calculateBreakdown(299, 1);
    expect(breakdown.grossPrice).toBe(299);
    expect(breakdown.netPrice).toBeCloseTo(299 / 1.19, 1);
    expect(breakdown.platformCommission).toBeCloseTo(
      breakdown.netPrice * 0.2,
      1
    );
    expect(breakdown.isPlanningAssumption).toBe(true);
  });

  it("applies second child discount", () => {
    const family = PricingService.calculateFamilyPricing([
      { name: "Child 1", plan: "STANDARD" },
      { name: "Child 2", plan: "STANDARD" },
    ]);
    expect(family.children[0].price).toBe(299);
    expect(family.children[1].price).toBeCloseTo(269.1, 1);
  });

  it("calculates route capacity utilization", () => {
    const cap = PricingService.calculateRouteCapacity(12, 10);
    expect(cap.utilization).toBe(83);
    expect(cap.available).toBe(2);
    expect(cap.color).toBe("success");
  });
});

describe("Cancellation cutoff", () => {
  it("allows cancellation before cutoff", () => {
    const future = new Date();
    future.setDate(future.getDate() + 1);
    future.setHours(15, 0, 0, 0);
    const pickupTime = "15:00";
    const result = JourneyService.canCancel(pickupTime, future);
    expect(result).toBe(true);
  });
});

describe("Business config", () => {
  it("has configurable VAT rate", () => {
    expect(businessConfig.vatRate).toBe(0.19);
    expect(businessConfig.cancellationCutoffHours).toBe(2);
  });

  it("has plan prices", () => {
    expect(businessConfig.plans.STANDARD.price).toBe(299);
    expect(businessConfig.plans.ONE_WAY.price).toBe(159);
    expect(businessConfig.plans.PREMIUM.price).toBe(349);
  });
});
