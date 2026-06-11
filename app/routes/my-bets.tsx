import { useState, useEffect } from "react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { createClient } from "~/lib/supabase/client";
import BetCard from "~/components/BetCard";

export default function MyBetsPage() {
  const [bets, setBets] = useState<any[]>([]);
  const fetchMyBets = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("bets")
      .select(
        `
        *,
        bet_options:bet_options!bet_options_bet_id_fkey (*)
      `,
      )
      .eq("creator_id", user.id)
      .order("created_at", { ascending: false });

    console.log("DEBUGGER -> Data:", data, "Error:", error);

    if (data) setBets(data);
  };

  useEffect(() => {
    fetchMyBets();
  }, []);

  const handleResolveBet = async (betId: string, winningOptionId: string) => {
    console.log(`Resolving bet ${betId} with winning option ${winningOptionId}`);

    const supabase = createClient();

    const { error } = await supabase
      .from("bets")
      .update({
        status: "closed",
        winning_option_id: winningOptionId,
      })
      .eq("id", betId);

    if (error) {
      console.error("Error resolving bet:", error);
      return;
    } 

    setBets((prevBets) =>
      prevBets.map((bet) =>
        bet.id === betId
          ? { ...bet, status: "closed", winning_option_id: winningOptionId }
          : bet,
      ),
    );
  }

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-extrabold tracking-tight">My Bets</h1>
      <p className="text-muted-foreground">All open and closed bets you have made</p>
  
    
      {bets.map((bet) => (
        <BetCard
          key={bet.id}
          bet={bet}
          onSettle={handleResolveBet}
        />
      ))}
    </div>
  );
}
