import { Skeleton } from "@/components/ui/skeleton";

export function PosSkeleton() {
  return (
    <div role="status" aria-label="Loading menu" className="flex flex-1 lg:flex-row">
      <div className="min-w-0 flex-1 space-y-3 p-4">
        <Skeleton className="h-12 w-full max-w-md" />
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full" />
          ))}
        </div>
      </div>
      <div className="hidden w-[360px] shrink-0 border-l border-border p-4 lg:block">
        <Skeleton className="h-full min-h-96 w-full" />
      </div>
    </div>
  );
}