import { businessConfig, type PlanType } from "@/config/business";

export interface PricingBreakdown {
  grossPrice: number;
  netPrice: number;
  vatAmount: number;
  platformCommission: number;
  paymentFee: number;
  gpsAllocation: number;
  softwareAllocation: number;
  supportAllocation: number;
  reserve: number;
  transportProviderAmount: number;
  estimatedContribution: number;
  isPlanningAssumption: boolean;
}

export interface FamilyPricing {
  children: { name: string; plan: PlanType; price: number }[];
  total: number;
}

export class PricingService {
  static getPlanPrice(plan: PlanType): number {
    return businessConfig.plans[plan].price;
  }

  static calculateBreakdown(
    grossPrice: number,
    childCount = 1
  ): PricingBreakdown {
    const vatRate = businessConfig.vatRate;
    const netPrice = grossPrice / (1 + vatRate);
    const vatAmount = grossPrice - netPrice;
    const platformCommission =
      netPrice * businessConfig.platformCommissionRate;
    const paymentFee = grossPrice * businessConfig.paymentFeeRate;
    const gpsAllocation =
      businessConfig.gpsAllocationPerChild * childCount;
    const softwareAllocation =
      businessConfig.softwareAllocationPerChild * childCount;
    const supportAllocation =
      businessConfig.supportAllocationPerChild * childCount;
    const reserve = businessConfig.reservePerChild * childCount;
    const transportProviderAmount =
      netPrice - platformCommission - paymentFee;
    const estimatedContribution =
      platformCommission +
      paymentFee +
      gpsAllocation +
      softwareAllocation +
      supportAllocation +
      reserve;

    return {
      grossPrice,
      netPrice,
      vatAmount,
      platformCommission,
      paymentFee,
      gpsAllocation,
      softwareAllocation,
      supportAllocation,
      reserve,
      transportProviderAmount,
      estimatedContribution,
      isPlanningAssumption: true,
    };
  }

  static calculateFamilyPricing(
    children: { name: string; plan: PlanType }[]
  ): FamilyPricing {
    const priced = children.map((child, index) => {
      let price = this.getPlanPrice(child.plan);
      if (index === 1) {
        price = price * (1 - businessConfig.secondChildDiscount);
      }
      return { ...child, price: Math.round(price * 100) / 100 };
    });
    const total = priced.reduce((sum, c) => sum + c.price, 0);
    return { children: priced, total };
  }

  static getRouteUtilizationColor(utilization: number): string {
    if (utilization >= 80) return "success";
    if (utilization >= 60) return "warning";
    return "error";
  }

  static calculateRouteCapacity(capacity: number, reserved: number) {
    const available = Math.max(0, capacity - reserved);
    const utilization =
      capacity > 0 ? Math.round((reserved / capacity) * 100) : 0;
    return {
      capacity,
      reserved,
      available,
      utilization,
      color: this.getRouteUtilizationColor(utilization),
    };
  }
}
