import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center font-semibold transition-colors rounded-[10px] disabled:opacity-50 disabled:cursor-not-allowed",
          size === "sm" && "h-9 px-3 text-sm",
          size === "md" && "h-11 px-4 text-sm",
          size === "lg" && "h-12 px-5 text-[15px]",
          variant === "primary" && "bg-primary text-white hover:bg-primary/90",
          variant === "secondary" &&
            "bg-surface text-primary border border-border hover:bg-background",
          variant === "danger" && "bg-error text-white hover:bg-error/90",
          variant === "ghost" && "text-text-secondary hover:bg-background",
          className
        )}
        {...props}
      >
        {loading ? "Loading..." : children}
      </button>
    );
  }
);
Button.displayName = "Button";
