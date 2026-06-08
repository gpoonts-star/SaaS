"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";

export function SignOutButton() {
  const [loading, setLoading] = useState(false);
  const { signOut } = usePlatformMessages();

  async function handleSignOut() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/auth?signed_out=1";
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      title={signOut}
      disabled={loading}
      onClick={handleSignOut}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
    </Button>
  );
}
