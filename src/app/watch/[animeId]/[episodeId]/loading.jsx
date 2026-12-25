import { PLAYER_HEIGHT, PLAYER_SKELETON_FADE, PLAYER_SPACER } from "@/app/watch/_components/player-size";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Shown while the watch route and its data load, so navigation feels instant
// instead of waiting on the server RSC payload.
export default function Loading() {
  return (
    <div className="min-h-screen px-2 pb-10 md:px-4">
      <Skeleton className={cn("absolute inset-x-0 top-0 rounded-none border-0", PLAYER_HEIGHT, PLAYER_SKELETON_FADE)} />
      <div aria-hidden="true" className={PLAYER_SPACER} />
      <div className="relative z-10 flex flex-col gap-4">
        <Skeleton className="h-8 w-36 rounded-full" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex w-40 shrink-0 flex-col gap-2 sm:w-52">
              <Skeleton className="aspect-video w-full rounded-xl" />
              <Skeleton className="h-4 w-4/5 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-8 flex max-w-3xl flex-col gap-4">
        <Skeleton className="h-4 w-40 rounded-full" />
        <Skeleton className="h-9 w-2/3 rounded-full" />
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-3/4 rounded-full" />
      </div>
    </div>
  );
}
