import { cn } from "@/lib/utils";
import { Check, Circle } from "lucide-react";
import { formatCyprusTime } from "@/lib/datetime";

export interface TimelineEvent {
  id: string;
  timestamp: Date | string;
  title: string;
  description?: string | null;
  location?: string | null;
  actorName?: string | null;
  verificationMethod?: string | null;
  status?: "completed" | "active" | "pending";
}

export function Timeline({
  events,
  className,
}: {
  events: TimelineEvent[];
  className?: string;
}) {
  return (
    <div className={cn("space-y-0", className)}>
      {events.map((event, index) => {
        const isLast = index === events.length - 1;
        const status =
          event.status ??
          (index < events.length - 1 ? "completed" : "active");

        return (
          <div key={event.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center shrink-0",
                  status === "completed" && "bg-success/10 text-success",
                  status === "active" && "bg-primary/10 text-primary",
                  status === "pending" && "bg-background text-muted border border-border"
                )}
              >
                {status === "completed" ? (
                  <Check size={14} />
                ) : status === "active" ? (
                  <Circle size={10} fill="currentColor" />
                ) : (
                  <Circle size={10} />
                )}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "w-0.5 flex-1 min-h-[24px]",
                    status === "completed" ? "bg-success/30" : "bg-border"
                  )}
                />
              )}
            </div>
            <div className={cn("pb-5 flex-1", isLast && "pb-0")}>
              <p className="text-xs text-muted font-medium">
                {formatCyprusTime(event.timestamp)}
              </p>
              <p className="text-sm font-semibold text-text-primary mt-0.5">
                {event.title}
              </p>
              {event.location && (
                <p className="text-xs text-text-secondary mt-0.5">
                  {event.location}
                </p>
              )}
              {event.actorName && (
                <p className="text-xs text-text-secondary">
                  {event.actorName}
                </p>
              )}
              {event.verificationMethod && (
                <p className="text-xs text-secondary font-medium mt-0.5">
                  Verified by {event.verificationMethod}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
