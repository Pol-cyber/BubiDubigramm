import { cn } from "@/lib/utils";

export function Button({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "flex items-center justify-center p-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
