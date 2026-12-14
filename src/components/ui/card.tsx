import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#DDE5DF] bg-white shadow-[0_1px_2px_rgba(18,61,44,0.04)]",
        className
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-[#CED8D1] bg-white px-3.5 text-sm text-[#17211B] placeholder:text-[#7E8C83] transition-colors focus:border-[#123D2C] focus:outline-none focus:ring-2 focus:ring-[#123D2C]/15 disabled:bg-[#F2F5F2]",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-[#CED8D1] bg-white px-3.5 text-sm text-[#17211B] transition-colors focus:border-[#123D2C] focus:outline-none focus:ring-2 focus:ring-[#123D2C]/15",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[#CED8D1] bg-white p-3.5 text-sm text-[#17211B] placeholder:text-[#7E8C83] transition-colors focus:border-[#123D2C] focus:outline-none focus:ring-2 focus:ring-[#123D2C]/15",
        className
      )}
      {...props}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-[#E3EBE6]", className)}
    />
  );
}
