import { Skeleton } from "@/components/ui/skeleton";

export function PosSkeleton() {
  return (
    <div className="grid flex-1 gap-px bg-border lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-3 bg-background p-4">
        <div className="flex gap-3">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 flex-1" />
        </div>
        <Skeleton className="h-8 w-full max-w-md" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
      <div className="hidden bg-card p-4 lg:block">
        <Skeleton className="h-full w-full" />
      </div>
    </div>
  );
}