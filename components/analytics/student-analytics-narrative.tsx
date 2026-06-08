"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { usePlatformMessages } from "@/components/i18n/locale-provider";

type StudentAnalyticsNarrativeProps = {
  studentName: string;
  narrative: string | null;
};

export function StudentAnalyticsNarrative({
  studentName,
  narrative,
}: StudentAnalyticsNarrativeProps) {
  const ga = usePlatformMessages().gameAnalytics;

  if (!narrative) {
    return (
      <Card className="border-dashed">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-muted-foreground" />
            {ga.aiSummaryTitle}
          </CardTitle>
          <CardDescription>{ga.aiSummaryUnavailable}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const lines = narrative.split("\n").filter((l) => l.trim());

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          {ga.aiSummaryTitle}
        </CardTitle>
        <CardDescription>
          {ga.aiSummaryDesc.replace("{name}", studentName)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm leading-relaxed text-foreground">
          {lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
