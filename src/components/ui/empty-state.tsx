import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import { Button } from "./button";

export function ErrorState({
  message = "We couldn't load this content.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <AlertCircle className="text-error" size={24} />
      </div>
      <p className="text-text-primary font-medium mb-1">Something went wrong</p>
      <p className="text-text-secondary text-sm mb-4">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-background flex items-center justify-center mb-4">
          <Icon className="text-muted" size={24} />
        </div>
      )}
      <p className="text-text-primary font-semibold mb-1">{title}</p>
      {description && (
        <p className="text-text-secondary text-sm mb-4 max-w-xs">{description}</p>
      )}
      {action}
    </div>
  );
}
