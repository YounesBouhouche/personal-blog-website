import { Skeleton } from "@/components/ui/skeleton";

export default function PostSkeleton() {
  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-20">
        <Skeleton className="h-1 w-full rounded-full" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] border p-3">
            <Skeleton className="mb-4 h-4 w-24" />
            <div className="space-y-1.5 pl-4">
              <Skeleton className="h-7 w-[92%]" />
              <Skeleton className="h-7 w-[80%]" />
              <Skeleton className="h-7 w-[86%]" />
              <Skeleton className="h-7 w-[74%]" />
              <Skeleton className="h-7 w-[82%]" />
            </div>
          </div>
        </aside>

        <div className="space-y-8 lg:space-y-10">
          <Skeleton className="h-[320px] w-full rounded-xl" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-12 w-4/5" />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-5 w-24" />
          </div>

          <Skeleton className="h-8 w-full max-w-3xl" />

          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-14" />
          </div>

          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-28" />
          </div>

          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-10/12" />
            <Skeleton className="h-56 w-full rounded-xl" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-9/12" />
          </div>

          <Skeleton className="h-44 w-full rounded-xl" />

          <div className="space-y-4">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-36 w-full rounded-xl" />
            <Skeleton className="h-36 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
