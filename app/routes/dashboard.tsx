// app/routes/dashboard.tsx
import { redirect, useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { createClient } from "~/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Coins, TrendingUp, ArrowUpRight } from "lucide-react";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { supabase } = createClient(request);

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData?.user) {
    return redirect("/login");
  }

  const { data: profile, error: dbError } = await supabase
    .from("profiles")
    .select("coins")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (dbError) {
    console.error("Supabase Database Query Error:", dbError.message);
  }

  return {
    user: authData.user,
    coins: profile?.coins ?? 0,
  };
};

export default function DashboardPage() {
  const { user, coins } = useLoaderData<typeof loader>();
  const displayName = user.user_metadata?.display_name || user.email;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Mobile Greeting Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back,{" "}
          <span className="text-primary font-semibold">{displayName}</span>!
        </p>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid gap-4">
        {/* 🌟 Beautiful shadcn Coin Balance Card */}
        <Card className="relative overflow-hidden border border-border bg-gradient-to-br from-card to-muted/40 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Available Balance
            </CardTitle>
            <div className="rounded-full bg-amber-500/10 p-2.5 text-amber-500 dark:bg-amber-500/20">
              <Coins className="h-5 w-5 animate-pulse" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              {/* Formats number with clean commas (e.g., 1,250) */}
              <span className="text-4xl font-black tracking-tight">
                {coins.toLocaleString()}
              </span>
              <span className="text-sm font-bold text-amber-500 uppercase tracking-wide">
                Coins
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
