export interface ScanResult {
  token: string;
  method: "QR" | "NFC";
}

export interface IdentityVerification {
  valid: boolean;
  childId?: string;
  publicId?: string;
  childName?: string;
  error?: string;
}

export interface TransportIdentityService {
  scanQR(token: string): Promise<ScanResult>;
  scanNFC(): Promise<ScanResult>;
  verifyChildIdentity(token: string): Promise<IdentityVerification>;
}

export class MockTransportIdentityService implements TransportIdentityService {
  async scanQR(token: string): Promise<ScanResult> {
    return { token, method: "QR" };
  }

  async scanNFC(): Promise<ScanResult> {
    return {
      token: "RK-NFC-DEMO-001",
      method: "NFC",
    };
  }

  async verifyChildIdentity(token: string): Promise<IdentityVerification> {
    const { prisma } = await import("@/lib/prisma");
    const child = await prisma.child.findFirst({
      where: {
        OR: [{ publicId: token }, { nfcIdentifier: token }],
      },
    });
    if (!child) {
      return { valid: false, error: "Child not found" };
    }
    return {
      valid: true,
      childId: child.id,
      publicId: child.publicId,
      childName: `${child.firstName} ${child.lastName}`,
    };
  }
}

export function getTransportIdentityService(): TransportIdentityService {
  return new MockTransportIdentityService();
}
