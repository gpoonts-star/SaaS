import {
  LevelListSkeleton,
  PageHeaderSkeleton,
} from "@/components/ui/page-loading";
import { Skeleton } from "@/components/ui/skeleton";

export default function GameLevelsLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeaderSkeleton />
      <Skeleton className="h-14 w-full rounded-xl" />
      <LevelListSkeleton count={8} />
    </div>
  );
}
