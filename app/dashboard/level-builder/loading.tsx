import { FormCardSkeleton, PageHeaderSkeleton } from "@/components/ui/page-loading";

export default function LevelBuilderLoading() {
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <FormCardSkeleton />
      </div>
      <div className="lg:col-span-3 rounded-xl border bg-card p-6 space-y-4">
        <PageHeaderSkeleton />
        <div className="h-40 animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}
