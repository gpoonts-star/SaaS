import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { themeFromIconKey, type GameIconKey } from "@/lib/games/game-theme";

type GamePageHeaderProps = {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle: string;
  iconKey?: GameIconKey | string;
  isRtl?: boolean;
};

export function GamePageHeader({
  backHref,
  backLabel,
  title,
  subtitle,
  iconKey = "default",
  isRtl,
}: GamePageHeaderProps) {
  const theme = themeFromIconKey(iconKey);
  const Icon = theme.Icon;

  return (
    <>
      <Button variant="ghost" size="sm" className="gap-2 self-start" asChild>
        <Link href={backHref}>
          <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
          {backLabel}
        </Link>
      </Button>

      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl shadow-sm",
            theme.iconBox
          )}
        >
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </>
  );
}
