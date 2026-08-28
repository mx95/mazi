export const businessConfig = {
  vatRate: 0.19,
  platformCommissionRate: 0.2,
  paymentFeeRate: 0.015,
  gpsAllocationPerChild: 5,
  softwareAllocationPerChild: 2,
  supportAllocationPerChild: 3,
  reservePerChild: 1.5,
  cancellationCutoffHours: 2,
  secondChildDiscount: 0.1,
  additionalJourneyFee: 10,
  geofenceDefaultRadius: 150,
  simulationMode: process.env.SIMULATION_MODE === "true",
  plans: {
    ONE_WAY: { name: "One-Way Transport Plan", price: 159 },
    STANDARD: { name: "Standard Transport Plan", price: 299 },
    PREMIUM: { name: "Premium Transport Plan", price: 349 },
  },
} as const;

export type PlanType = keyof typeof businessConfig.plans;
