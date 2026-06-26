import { Spinner } from "@/components/spinner";
import { cn } from "@/lib/utils";

interface PageLoaderProps {
  className?: string;
}

export function PageLoader({ className }: PageLoaderProps) {
  return (
    <div
      className={cn(
        "flex min-h-[calc(100vh-4.1rem)] flex-1 items-center justify-center bg-background",
        className,
      )}
    >
      <Spinner size="lg" />
    </div>
  );
}
