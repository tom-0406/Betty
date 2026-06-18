import { useState, useEffect } from "react";
import { createClient } from "~/lib/supabase/client";
import BetCard from "~/components/BetCard";
import { Skeleton } from "~/components/ui/skeleton";
import WagerInsightsDrawer from "~/components/WagerInsightsDrawer";
import SettlementConfirmationDrawer from "~/components/SettlementConfirmationDrawer"; // 👈 1. Import simulation drawer
import { toast } from "sonner";

export default function MyBetsPage() {
  const [bets, setBets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [insightsBet, setInsightsBet] = useState<any | null>(null);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);

  // 🚀 PHASE 3 STATES: Tracking targets for the simulation pipeline
  const [settleTarget, setSettleTarget] = useState<{ bet: any; option: any } | null>(null);
  const [isSettleOpen, setIsSettleOpen] = useState(false);

  const handleOpenInsights = (bet: any) => {
    setInsightsBet(bet);
    setIsInsightsOpen(true);
  };

  // Intercepts the card trigger and redirects focus to open the simulation sheet
  const handleOpenSettlementPreview = (bet: any, option: any) => {
    setSettleTarget({ bet, option });
    setIsSettleOpen(true);
  };

  const fetchMyBets = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("bets")
      .select(`
        *,
        bet_options:bet_options!bet_options_bet_id_fkey (*)
      `)
      .eq("creator_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setBets(data);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBets();
  }, []);

  // 🚀 UPDATED EXECUTION: Invokes your atomic database stored transaction function
  const handleExecuteSettlement = async (betId: string, winningOptionId: string) => {
    const supabase = createClient();

    // Fire the secure database procedure
    const { error } = await supabase.rpc("settle_bet_transaction", {
      p_bet_id: betId,
      p_winning_option_id: winningOptionId,
    });

    if (error) {
      toast.error(error.message || "Failed to distribute settlement payouts.");
      return;
    }

    // Success: Sync local visual arrays instantly
    setBets((prevBets) =>
      prevBets.map((bet) =>
        bet.id === betId
          ? { ...bet, status: "closed", winning_option_id: winningOptionId }
          : bet
      )
    );

    toast.success("Bet finalized! Payout balances successfully distributed.");
  };

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-extrabold tracking-tight">My Bets</h1>
      <p className="text-muted-foreground">All open and closed bets you have made</p>

      {isLoading
        ? [1, 2, 3].map((n) => (
            <div key={n} className="space-y-3 p-4 border border-border rounded-xl bg-card">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-2/5" />
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
              <div className="space-y-2 pt-2">
                <Skeleton className="h-8 w-full rounded-lg" />
                <Skeleton className="h-8 w-full rounded-lg" />
              </div>
            </div>
          ))
        : bets.map((bet) => (
            <BetCard 
              key={bet.id} 
              bet={bet} 
              onSettle={handleOpenSettlementPreview} // 👈 2. Route click straight to preview sheet open
              onViewInsights={handleOpenInsights}
            />
          ))}

      <WagerInsightsDrawer
        bet={insightsBet}
        isOpen={isInsightsOpen}
        onClose={() => setIsInsightsOpen(false)}
      />

      {/* 🚀 3. Render settlement simulation engine canvas at the layout floor base */}
      <SettlementConfirmationDrawer
        target={settleTarget}
        isOpen={isSettleOpen}
        onClose={() => setIsSettleOpen(false)}
        onConfirm={handleExecuteSettlement}
      />
    </div>
  );
}