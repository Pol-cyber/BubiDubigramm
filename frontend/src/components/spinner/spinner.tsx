import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-5 border-2",
  md: "size-8 border-2",
  lg: "size-12 border-[3px]",
} as const;

interface SpinnerProps {
  className?: string;
  size?: keyof typeof sizes;
}

export function Spinner({ className, size = "md" }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        "animate-spin rounded-full border-muted border-t-primary",
        sizes[size],
        className,
      )}
    />
  );
}
