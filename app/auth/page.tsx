import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { Sparkles } from "lucide-react";

export default function AuthPage() {
  return (
    <div className="app-shell flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-5">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="font-semibold tracking-tight">LearnSphere</span>
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <AuthForm />
      </main>
    </div>
  );
}
