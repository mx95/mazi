"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { QrCode, X } from "lucide-react";

interface QrScannerProps {
  onScan: (token: string) => void;
  onClose: () => void;
}

export function QrScanner({ onScan, onClose }: QrScannerProps) {
  const [manualToken, setManualToken] = useState("");
  const [mode, setMode] = useState<"camera" | "manual">("manual");

  return (
    <div className="fixed inset-0 z-50 bg-dark-navy/80 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Scan Child QR</h2>
          <button onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {mode === "camera" ? (
          <div className="aspect-square bg-dark-navy rounded-[16px] flex flex-col items-center justify-center text-white">
            <QrCode size={64} className="mb-4 opacity-50" />
            <p className="text-sm text-center px-4 opacity-75">
              Camera scanning requires device permissions.
              <br />
              Use manual entry for demo.
            </p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => setMode("manual")}
            >
              Enter QR Code Manually
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="aspect-video bg-background rounded-[16px] border-2 border-dashed border-border flex items-center justify-center">
              <QrCode size={48} className="text-muted" />
            </div>
            <Input
              label="Child QR Token"
              placeholder="RK-CHILD-XXXXXX"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value.toUpperCase())}
            />
            <p className="text-xs text-text-secondary">
              Demo: Enter a child&apos;s QR token (e.g. RK-CHILD-9F3A72)
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={!manualToken.trim()}
            onClick={() => onScan(manualToken.trim())}
          >
            Scan
          </Button>
        </div>
      </Card>
    </div>
  );
}
