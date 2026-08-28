"use client";

import Link from "next/link";
import { MobileShell } from "@/components/layout/mobile-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TableSkeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { Users, Plus } from "lucide-react";
import { differenceInYears } from "date-fns";

interface ChildrenData {
  children: Array<{
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    publicId: string;
    school?: { name: string };
    transportPlans: unknown[];
  }>;
}

export default function ParentChildrenPage() {
  const { data, loading, error } = useApi<ChildrenData>("/api/parent/children");

  return (
    <MobileShell role="parent">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Children</h1>
          <Link href="/parent/children/add">
            <Button size="sm">
              <Plus size={16} className="mr-1" />
              Add
            </Button>
          </Link>
        </div>

        {loading && <TableSkeleton rows={3} />}
        {!loading && !error && data?.children.length === 0 && (
          <EmptyState
            icon={Users}
            title="No children added"
            description="Add your child to start arranging transport."
            action={
              <Link href="/parent/children/add">
                <Button>Add Child</Button>
              </Link>
            }
          />
        )}

        <div className="space-y-3">
          {data?.children.map((child) => {
            const age = differenceInYears(new Date(), new Date(child.dateOfBirth));
            return (
              <Card key={child.id}>
                <div className="flex gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                    {child.firstName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {child.firstName} {child.lastName}
                    </h3>
                    <p className="text-sm text-text-secondary">Age: {age}</p>
                    {child.school && (
                      <p className="text-sm text-text-secondary">
                        School: {child.school.name}
                      </p>
                    )}
                    <p className="text-sm text-text-secondary">
                      Active transport plans: {child.transportPlans.length}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <Link href={`/parent/children/${child.id}`} className="flex-1">
                        <Button variant="secondary" size="sm" className="w-full">
                          View
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </MobileShell>
  );
}
