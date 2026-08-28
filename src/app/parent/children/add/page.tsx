"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApi, apiPost } from "@/hooks/use-api";
import { useToast } from "@/components/ui/toast";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

interface SchoolsData {
  schools: Array<{ id: string; name: string }>;
}

export default function AddChildPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { data: schoolsData } = useApi<SchoolsData>("/api/schools");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    schoolId: "",
    emergencyContact: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiPost("/api/parent/children", form);
      toast("Child added successfully.");
      router.push("/parent/children");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobileShell role="parent">
      <div className="px-4 pt-4 pb-4">
        <Link
          href="/parent/children"
          className="flex items-center gap-1 text-sm text-text-secondary mb-4"
        >
          <ChevronLeft size={18} />
          Back
        </Link>

        <h1 className="text-2xl font-bold mb-4">Add Child</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="First name"
            required
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />
          <Input
            label="Last name"
            required
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />
          <Input
            label="Date of birth"
            type="date"
            required
            value={form.dateOfBirth}
            onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">School</label>
            <select
              className="h-11 px-3 rounded-[10px] border border-border bg-surface"
              value={form.schoolId}
              onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
            >
              <option value="">Select school</option>
              {schoolsData?.schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Emergency contact"
            value={form.emergencyContact}
            onChange={(e) =>
              setForm({ ...form, emergencyContact: e.target.value })
            }
            placeholder="+357 99 000000"
          />

          <Card className="bg-background border-dashed">
            <p className="text-sm font-semibold mb-1">Transport identity</p>
            <p className="text-xs text-text-secondary">
              A unique Child ID, QR code, and NFC identifier will be generated
              automatically upon saving.
            </p>
          </Card>

          <Button type="submit" className="w-full" loading={loading}>
            Add Child
          </Button>
        </form>
      </div>
    </MobileShell>
  );
}
