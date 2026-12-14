import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "forest" | "lime" | "soft" | "neutral" | "amber" | "danger";
}

export function Badge({ className, variant = "soft", ...props }: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps["variant"]>, string> = {
    forest: "bg-[#123D2C] text-white",
    lime: "bg-[#B7F36B] text-[#123D2C]",
    soft: "bg-[#E6EFE9] text-[#123D2C]",
    neutral: "bg-[#ECEFE9] text-[#45524A]",
    amber: "bg-amber-100 text-amber-900",
    danger: "bg-red-100 text-red-800",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tracking-tight",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}
