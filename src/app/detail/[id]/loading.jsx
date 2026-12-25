import { Skeleton } from "@/components/ui/skeleton";

// Instant transition skeleton shown while the route loads — keeps navigation
// feeling client-side instead of waiting on the server RSC payload.
export default function Loading() {
  return (
    <div className="min-h-screen px-2 pb-10 md:px-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-x-5 gap-y-6 pt-36 md:gap-x-10 md:pt-52">
        <Skeleton className="aspect-[2/3] w-28 rounded-2xl sm:w-40 md:row-span-2 md:w-60" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="h-10 w-full max-w-xl rounded-full md:h-14" />
        </div>
        <Skeleton className="col-span-2 h-12 w-full rounded-full sm:w-44 md:col-span-1 md:col-start-2 md:h-14 md:self-start" />
      </div>
      <div className="mt-12 grid gap-12 xl:grid-cols-[minmax(0,1fr)_288px]">
        {[0, 1].map((column) => (
          <div key={column} className="flex flex-col gap-4">
            <Skeleton className="h-7 w-36 rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-2/3 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
