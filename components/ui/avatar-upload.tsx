"use client";

import { useRef, useState, useTransition } from "react";
import { uploadAvatarImage } from "@/app/actions/upload-avatar";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

type AvatarUploadProps = {
  value: string;
  onChange: (url: string) => void;
  className?: string;
};

export function AvatarUpload({ value, onChange, className }: AvatarUploadProps) {
  const t = usePlatformMessages().profile;
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handlePick() {
    inputRef.current?.click();
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    const formData = new FormData();
    formData.append("file", file);

    startTransition(async () => {
      const result = await uploadAvatarImage(formData);
      if (!result.success) {
        setError(result.error);
        return;
      }
      onChange(result.url);
    });
  }

  function handleClear() {
    onChange("");
    setError(null);
  }

  return (
    <div className={cn("space-y-2", className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFile}
        disabled={pending}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handlePick}
          disabled={pending}
          className="gap-2"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {value.trim() ? t.changePhoto : t.uploadPhoto}
        </Button>
        {value.trim() && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={pending}
            className="gap-1 text-muted-foreground"
          >
            <X className="h-4 w-4" />
            {t.removePhoto}
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{t.avatarUploadHint}</p>
      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}
