import { redirect, useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { createClient } from "~/lib/supabase/server";
import { createClient as createBrowserClient } from "~/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Coins } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import MarketplaceCard from "~/components/MarketplaceCard";
import WagerInsightsDrawer from "~/components/WagerInsightsDrawer"; // 👈 1. Import our custom insights drawer component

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
    console.error("Supabase Profile Query Error:", dbError.message);
  }

  const { data: feedBets, error: feedError } = await supabase
    .from("bets")
    .select(`
      *,
      bet_options:bet_options!bet_options_bet_id_fkey (*)
    `)
    .neq("creator_id", authData.user.id)
    .eq("status", "open")
    .order("created_at", { ascending: false });

  if (feedError) {
    console.error("Supabase Marketplace Feed Error:", feedError.message);
  }

  return {
    user: authData.user,
    coins: profile?.coins ?? 0,
    feedBets: feedBets ?? [],
  };
};

export default function DashboardPage() {
  const { user, coins, feedBets } = useLoaderData<typeof loader>();
  const displayName = user.user_metadata?.display_name || user.email;

  const [localCoins, setLocalCoins] = useState<number>(coins);
  const [wagers, setWagers] = useState<Record<string, string>>({});

  // 🚀 PHASE 2 STATES: Keeps track of which bet insights model data pack is currently active
  const [insightsBet, setInsightsBet] = useState<any | null>(null);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);

  // Callback handler intercepts when a child card eye element is clicked
  const handleOpenInsights = (bet: any) => {
    setInsightsBet(bet);
    setIsInsightsOpen(true);
  };

  const handlePlaceWager = async (bet: any, option: any) => {
    const rawAmount = wagers[option.id];
    const wagerAmount = parseInt(rawAmount, 10);

    if (isNaN(wagerAmount) || wagerAmount <= 0) {
      toast.error("Please enter a valid amount of coins.");
      return;
    }

    if (wagerAmount > localCoins) {
      toast.error(`Insufficient balance! You only have ${localCoins} coins.`);
      return;
    }

    const supabase = createBrowserClient();

    const { error } = await supabase.rpc("place_wager_transaction", {
      p_gambler_id: user.id,
      p_bet_id: bet.id,
      p_option_id: option.id,
      p_amount: wagerAmount,
    });

    if (error) {
      toast.error(error.message || "Transaction rejected by database.");
      return;
    }

    setLocalCoins((prev) => prev - wagerAmount);
    setWagers((prev) => ({ ...prev, [option.id]: "" }));
    toast.success(`Wager locked in! Sent ${wagerAmount} coins to ${bet.title}.`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Greeting Layout */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Welcome back, <span className="text-primary font-semibold">{displayName}</span>!
        </p>
      </div>

      {/* Metrics Section */}
      <div className="grid gap-4">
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
              <span className="text-4xl font-black tracking-tight">
                {localCoins.toLocaleString()}
              </span>
              <span className="text-sm font-bold text-amber-500 uppercase tracking-wide">
                Coins
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Marketplace Section Feed */}
        <div className="mt-8 space-y-4">
          <h2 className="text-xl font-black tracking-tight">Marketplace</h2>

          {feedBets.length === 0 ? (
            <p className="text-sm text-muted-foreground italic pl-1">
              No open bets available from other users right now.
            </p>
          ) : (
            feedBets.map((bet) => (
              <MarketplaceCard
                key={bet.id}
                bet={bet}
                wagers={wagers}
                setWagers={setWagers}
                onWager={handlePlaceWager}
                onViewInsights={handleOpenInsights} // 👈 2. Pass down the insights trigger handler
              />
            ))
          )}
        </div>
      </div>

      {/* 🚀 3. Render our abstracted drawer at the absolute base of the page markup tree */}
      <WagerInsightsDrawer
        bet={insightsBet}
        isOpen={isInsightsOpen}
        onClose={() => setIsInsightsOpen(false)}
      />
    </div>
  );
}