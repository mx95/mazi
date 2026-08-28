export interface PaymentMethod {
  brand: string;
  last4: string;
  expiryMonth: number;
  expiryYear: number;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

export interface PaymentProvider {
  processPayment(amount: number, method: PaymentMethod): Promise<PaymentResult>;
  getDefaultMethod(): PaymentMethod;
}

export class DemoPaymentProvider implements PaymentProvider {
  async processPayment(
    amount: number,
    _method: PaymentMethod
  ): Promise<PaymentResult> {
    return {
      success: true,
      transactionId: `DEMO-${Date.now()}`,
    };
  }

  getDefaultMethod(): PaymentMethod {
    return {
      brand: "Visa",
      last4: "4242",
      expiryMonth: 12,
      expiryYear: 2028,
    };
  }
}

export function getPaymentProvider(): PaymentProvider {
  return new DemoPaymentProvider();
}
