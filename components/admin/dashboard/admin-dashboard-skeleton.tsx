import { Skeleton } from "@/components/ui/skeleton";

export function AdminDashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" className="@container mx-auto max-w-[96rem] space-y-6">
      <Skeleton className="h-16 w-48" />
      <div className="grid grid-cols-2 gap-4 @min-[54rem]:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-10 w-52" />
      <div className="grid gap-4 @min-[48rem]:grid-cols-[1.8fr_1fr]">
        <Skeleton className="h-88 rounded-2xl" />
        <Skeleton className="h-88 rounded-2xl" />
      </div>
      <div className="grid gap-4 @min-[52rem]:grid-cols-[1.5fr_1fr]">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
