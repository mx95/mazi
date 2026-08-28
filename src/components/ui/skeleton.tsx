import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("skeleton", className)} {...props} />;
}

export function JourneyCardSkeleton() {
  return (
    <div className="bg-surface rounded-[16px] border border-border p-4 space-y-3">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-10 w-full rounded-[10px]" />
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bg-surface rounded-[16px] border border-border p-5 space-y-2 min-w-[220px]">
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-4 w-28" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
