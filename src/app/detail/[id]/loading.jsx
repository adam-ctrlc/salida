import { Skeleton } from "@/components/ui/skeleton";

// Instant transition skeleton shown while the route loads — keeps navigation
// feeling client-side instead of waiting on the server RSC payload.
export default function Loading() {
  return (
    <div className="min-h-screen pb-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col gap-8 md:flex-row lg:gap-12">
          <Skeleton className="aspect-[2/3] w-full rounded-2xl md:w-1/3 lg:w-1/4" />
          <div className="flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-4">
              <Skeleton className="h-14 w-3/4 rounded-2xl" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            </div>
            <div className="flex gap-6">
              <Skeleton className="h-4 w-20 rounded-full" />
              <Skeleton className="h-4 w-20 rounded-full" />
              <Skeleton className="h-4 w-20 rounded-full" />
            </div>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-full rounded-full" />
              <Skeleton className="h-4 w-full rounded-full" />
              <Skeleton className="h-4 w-2/3 rounded-full" />
            </div>
            <Skeleton className="h-14 w-48 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
