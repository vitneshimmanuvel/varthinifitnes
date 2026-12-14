import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "lime" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, disabled, children, ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#123D2C] text-white hover:bg-[#1A523B] active:scale-[0.99] shadow-sm",
      lime:
        "bg-[#B7F36B] text-[#123D2C] hover:bg-[#A6EB52] active:scale-[0.99] font-semibold shadow-sm",
      secondary:
        "bg-[#E6EFE9] text-[#123D2C] hover:bg-[#D7E6DC]",
      outline:
        "border border-[#CBD6CE] bg-white text-[#17211B] hover:border-[#123D2C] hover:bg-[#F2F7F4]",
      ghost:
        "bg-transparent text-[#17211B] hover:bg-[#E6EFE9]",
      danger:
        "bg-red-600 text-white hover:bg-red-700",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-sm rounded-xl",
      md: "h-11 px-5 text-sm rounded-xl",
      lg: "h-12 px-6 text-base rounded-2xl",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123D2C] focus-visible:ring-offset-2",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
