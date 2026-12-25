import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-gray-800/50 animate-pulse rounded-full", className)}
      {...props} />
  );
}

export { Skeleton }
