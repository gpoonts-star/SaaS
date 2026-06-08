import { FormCardSkeleton, PageHeaderSkeleton } from "@/components/ui/page-loading";

export default function ClassDetailLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeaderSkeleton />
      <FormCardSkeleton />
      <div className="rounded-xl border bg-card p-6 space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    </div>
  );
}
