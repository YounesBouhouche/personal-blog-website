import { Skeleton } from "@/components/ui/skeleton";

interface HomePageSkeletonProps {
  isAuthenticated?: boolean;
}

export default function HomePageSkeleton({ isAuthenticated = false }: HomePageSkeletonProps) {
  return (
    <div className="space-y-20">
      <section className="space-y-4">
        <Skeleton className="h-9 w-36" />
        <div className="overflow-hidden">
          <div className="-mx-1 flex py-1">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className={`min-w-0 flex-[0_0_92%] px-2 transition-opacity duration-300 ${index === 0 ? "opacity-100" : "opacity-45"}`}
              >
                <div className="border bg-card">
                  <div className="grid h-full grid-cols-[42%_1fr]">
                    <Skeleton className="h-[260px] w-full" />
                    <div className="flex min-h-[260px] flex-col justify-between p-5 md:p-6">
                      <div className="space-y-4">
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-10 w-11/12" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-10/12" />
                      </div>
                      <div className="mt-5 flex items-center justify-between gap-4 border-t pt-4">
                        <div className="flex items-center gap-4">
                          <Skeleton className="h-5 w-14" />
                          <Skeleton className="h-5 w-14" />
                        </div>
                        <div className="flex items-center gap-1">
                          <Skeleton className="size-8" />
                          <Skeleton className="size-8" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-4">
          <Skeleton className="h-9 w-44" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="border bg-card p-4">
                <Skeleton className="mb-4 h-48 w-full" />
                <div className="space-y-3">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-7 w-10/12" />
                  <Skeleton className="h-4 w-8/12" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <div className="flex gap-2 pt-1">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-14" />
                    <Skeleton className="h-5 w-12" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-3 border p-4">
            <Skeleton className="h-6 w-32" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="h-5 w-16" />
              ))}
            </div>
          </div>

          <div className="space-y-3 border p-4">
            <Skeleton className="h-6 w-28" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 10 }).map((_, index) => (
                <Skeleton key={index} className="h-5 w-14" />
              ))}
            </div>
          </div>

          {isAuthenticated ? (
            <div className="space-y-3 border p-4">
              <Skeleton className="h-6 w-24" />
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-9 w-full" />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}