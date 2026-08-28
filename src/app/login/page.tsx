"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { brand } from "@/config/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield } from "lucide-react";

const demoAccounts = [
  { label: "Parent Demo", email: "parent@routekid.cy", role: "PARENT" },
  { label: "Driver Demo", email: "driver@routekid.cy", role: "DRIVER" },
  { label: "Admin Demo", email: "admin@routekid.cy", role: "ADMIN" },
  {
    label: "Activity Centre Demo",
    email: "activity@routekid.cy",
    role: "ACTIVITY_CENTRE",
  },
];

const roleRedirects: Record<string, string> = {
  PARENT: "/parent",
  DRIVER: "/driver",
  ADMIN: "/admin",
  ACTIVITY_CENTRE: "/activity",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (loginEmail?: string, loginPassword?: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail ?? email,
          password: loginPassword ?? password,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error ?? "Login failed");
        return;
      }
      router.push(roleRedirects[json.data.user.role] ?? "/parent");
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-md mx-auto w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-[16px] bg-primary flex items-center justify-center">
            <Shield className="text-white" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">{brand.name}</h1>
            <p className="text-sm text-text-secondary">{brand.tagline}</p>
          </div>
        </div>

        <div className="w-full space-y-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-text-secondary">
              <input type="checkbox" className="rounded" defaultChecked />
              Remember me
            </label>
            <button className="text-primary font-medium">Forgot password?</button>
          </div>

          {error && (
            <p className="text-sm text-error text-center">{error}</p>
          )}

          <Button
            className="w-full"
            size="lg"
            loading={loading}
            onClick={() => handleLogin()}
          >
            Log in
          </Button>
        </div>

        <div className="w-full mt-8">
          <p className="text-xs text-text-secondary text-center mb-3 uppercase tracking-wide font-semibold">
            Demo access
          </p>
          <div className="grid grid-cols-2 gap-2">
            {demoAccounts.map((account) => (
              <Button
                key={account.email}
                variant="secondary"
                size="sm"
                onClick={() => handleLogin(account.email, "demo1234")}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
