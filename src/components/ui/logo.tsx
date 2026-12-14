import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  inverted?: boolean;
  className?: string;
  href?: string;
  size?: "sm" | "md" | "lg";
}

export function FitrootLogo({
  inverted = false,
  className,
  href = "/",
  size = "md",
}: LogoProps) {
  const iconBox =
    size === "lg"
      ? "h-11 w-11 rounded-[14px]"
      : size === "sm"
      ? "h-8 w-8 rounded-[10px]"
      : "h-10 w-10 rounded-[12px]";

  const svgDim = size === "lg" ? 24 : size === "sm" ? 17 : 21;
  const textSize =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
      ? "text-[17px]"
      : "text-[20px]";

  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center overflow-hidden shadow-[0_2px_10px_rgba(18,61,44,0.18)] transition-all duration-300 ease-out group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_18px_rgba(18,61,44,0.28)]",
          iconBox,
          inverted
            ? "bg-[#B7F36B] text-[#123D2C]"
            : "bg-[#123D2C] text-[#B7F36B]"
        )}
      >
        {/* Subtle diagonal highlight sheen on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
        {/* Bespoke FITROOT Geometric Monogram: Sculpted F + Ascending Vitality Root */}
        <svg
          width={svgDim}
          height={svgDim}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="relative z-10 transition-transform duration-300 group-hover:scale-105"
        >
          {/* Grounded root stem + bold ascending F bar */}
          <path
            d="M7 22.5V8.5C7 6.84315 8.34315 5.5 10 5.5H21.5L18.5 9.5H11V13H18.5L15.8 16.8H11V22.5H7Z"
            fill="currentColor"
          />
          {/* Dynamic kinetic lime-accent athletic blade / root sprout */}
          <path
            d="M15.8 22.5L21.5 14.5H24.5L18.8 22.5H15.8Z"
            fill={inverted ? "#123D2C" : "#FFFFFF"}
            fillOpacity={inverted ? "0.45" : "0.92"}
          />
        </svg>
      </span>

      <span className="flex items-baseline leading-none">
        <span
          className={cn(
            "font-display font-extrabold tracking-[-0.04em]",
            textSize,
            inverted ? "text-white" : "text-[#123D2C]"
          )}
        >
          FIT
        </span>
        <span
          className={cn(
            "font-display font-semibold tracking-[-0.02em]",
            textSize,
            inverted ? "text-[#B7F36B]" : "text-[#246B4E]"
          )}
        >
          ROOT
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "ml-0.5 inline-block h-1.5 w-1.5 rounded-full transition-transform duration-300 group-hover:scale-125",
            inverted ? "bg-white" : "bg-[#B7F36B] ring-1 ring-[#123D2C]/20"
          )}
        />
      </span>
    </span>
  );

  if (!href) return inner;

  return (
    <Link
      href={href}
      aria-label="FITROOT Home"
      className="group inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123D2C] focus-visible:ring-offset-2 rounded-xl"
    >
      {inner}
    </Link>
  );
}
