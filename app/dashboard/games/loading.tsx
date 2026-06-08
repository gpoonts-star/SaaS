import {
  CardGridSkeleton,
  PageHeaderSkeleton,
} from "@/components/ui/page-loading";

export default function GamesHubLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeaderSkeleton />
      <SkeletonBar />
      <CardGridSkeleton count={5} />
    </div>
  );
}

function SkeletonBar() {
  return (
    <div className="h-16 w-full animate-pulse rounded-xl bg-muted" />
  );
}
