// Instant transition skeleton shown while the watch route loads — keeps
// navigation feeling client-side instead of waiting on the server RSC payload.
export default function Loading() {
  return (
    <div className="min-h-screen bg-transparent pb-12 pt-24">
      <div className="container mx-auto px-4">
        <div className="mb-8 h-10 w-1/3 animate-pulse rounded-xl bg-gray-800/50"></div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <div className="aspect-video animate-pulse rounded-2xl border border-white/5 bg-gray-800/50 backdrop-blur-sm"></div>
            <div className="rounded-2xl border border-white/5 bg-gray-800/50 p-6 backdrop-blur-sm">
              <div className="mb-4 h-6 w-1/2 animate-pulse rounded bg-gray-700/50"></div>
              <div className="flex flex-col gap-2">
                <div className="h-4 animate-pulse rounded bg-gray-700/50"></div>
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-700/50"></div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-white/5 bg-gray-800/50 p-6 backdrop-blur-sm">
              <div className="mb-6 h-6 w-1/3 animate-pulse rounded bg-gray-700/50"></div>
              <div className="flex flex-col gap-3">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-14 animate-pulse rounded-xl bg-gray-700/50"
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
