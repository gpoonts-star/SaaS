import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight, Shield, Users, Zap } from "lucide-react";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="app-shell min-h-screen">
      <header className="flex items-center justify-between border-b border-border px-6 py-5 lg:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight">LearnSphere</span>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" asChild>
            <Link href="/auth">Sign In</Link>
          </Button>
          <Button asChild>
            <Link href="/auth">Get Started</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col items-center px-6 pb-24 pt-16 text-center lg:pt-24">
        <Badge variant="outline" className="mb-6 gap-1.5 border-primary/30 text-primary">
          <Zap className="h-3.5 w-3.5" />
          EdTech SaaS · Multi-Role Platform
        </Badge>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
          The future of{" "}
          <span className="text-primary">collaborative learning</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          School staff provision student accounts; learners sign in to track progress,
          update their profile, and access interactive labs.
        </p>
        <div className="accent-line mx-auto mt-8" />
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button size="lg" className="gap-2 px-8" asChild>
            <Link href="/auth">
              Start Free <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-24 grid w-full gap-6 sm:grid-cols-3">
          {[
            {
              icon: Shield,
              title: "Enterprise Admin",
              desc: "Manage partner schools & platform analytics",
            },
            {
              icon: Users,
              title: "School Directors",
              desc: "Isolated tenant admin for teachers & students",
            },
            {
              icon: Zap,
              title: "Gamified Learning",
              desc: "XP, streaks & interactive labs for students",
            },
          ].map((feature) => (
            <Card
              key={feature.title}
              className="text-left transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <feature.icon className="mb-1 h-8 w-8 text-primary" />
                <CardTitle className="text-base">{feature.title}</CardTitle>
                <CardDescription>{feature.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
