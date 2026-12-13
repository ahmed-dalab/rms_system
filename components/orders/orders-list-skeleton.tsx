import { Skeleton } from "@/components/ui/skeleton";

export function OrdersListSkeleton() {
  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-border px-3 py-3 last:border-0"
        >
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 flex-1 max-w-[8rem]" />
          <Skeleton className="h-5 w-14" />
          <Skeleton className="h-8 w-24 rounded-full" />
          <Skeleton className="hidden h-5 w-28 md:block" />
        </div>
      ))}
    </div>
  );
}