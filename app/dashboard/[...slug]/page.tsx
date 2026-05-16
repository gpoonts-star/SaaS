import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function DashboardPlaceholderPage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <h2 className="text-xl font-semibold">Coming Soon</h2>
      <p className="mt-2 max-w-md text-muted-foreground">
        This section is part of the navigation shell. Full functionality will be
        built in upcoming iterations.
      </p>
      <Button variant="outline" className="mt-6 gap-2" asChild>
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </Button>
    </div>
  );
}
