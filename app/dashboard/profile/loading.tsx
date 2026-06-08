import { FormCardSkeleton, PageHeaderSkeleton } from "@/components/ui/page-loading";

export default function ProfileLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeaderSkeleton />
      <FormCardSkeleton />
    </div>
  );
}
