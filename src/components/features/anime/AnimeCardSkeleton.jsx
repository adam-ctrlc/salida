import { Skeleton } from "@/components/ui/skeleton";

// Loading placeholder shaped to match AnimeCard.
export default function AnimeCardSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="aspect-[2/3] w-full rounded-2xl" />
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-3 w-3/4 rounded-full" />
        <Skeleton className="h-2.5 w-1/2 rounded-full" />
      </div>
    </div>
  );
}
