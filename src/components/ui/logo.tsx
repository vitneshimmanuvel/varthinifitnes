import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  inverted?: boolean;
  className?: string;
  href?: string;
}

export function FitrootLogo({ inverted = false, className, href = "/" }: LogoProps) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl font-display text-lg font-extrabold tracking-tight transition-transform duration-200 group-hover:scale-105",
          inverted
            ? "bg-[#B7F36B] text-[#123D2C]"
            : "bg-[#123D2C] text-[#B7F36B]"
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3C7.5 3 4.5 6.8 4.5 11.5C4.5 16.5 8.2 20.5 12 21C15.8 20.5 19.5 16.5 19.5 11.5C19.5 6.8 16.5 3 12 3Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 7V17M12 12L15.5 9.2M12 14L8.8 11.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "font-display text-xl font-extrabold tracking-tight",
          inverted ? "text-white" : "text-[#123D2C]"
        )}
      >
        FITROOT
      </span>
    </span>
  );

  if (!href) return inner;

  return (
    <Link href={href} className="group inline-flex items-center focus:outline-none">
      {inner}
    </Link>
  );
}
