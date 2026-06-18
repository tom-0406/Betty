import { useState, useEffect } from "react";
import { createClient } from "~/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Skeleton } from "~/components/ui/skeleton";
import { Trophy, Coins, Clock, CheckCircle2, XCircle, TrendingUp } from "lucide-react";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLeaderboardData = async () => {
    const supabase = createClient();

    // 🚀 THE MASTER RELATIONAL JOIN:
    // 1. Grabs all rows from public.profiles, ordered descending by coin balance.
    // 2. Deep-joins their wagers list.
    // 3. For each wager, hops into bets to see its status, and bet_options to get the selection label text.
    const { data, error } = await supabase
      .from("profiles")
      .select(`
        id,
        display_name,
        coins,
        wagers!wagers_player_id_fkey (
          id,
          amount_wagered,
          option_id,
          bets!wagers_bet_id_fkey (
            id,
            title,
            status,
            winning_option_id
          ),
          bet_options!wagers_option_id_fkey (
            id,
            label
          )
        )
      `)
      .order("coins", { ascending: false });

    if (error) {
      console.error("Error compilation checking leaderboard statistics:", error.message);
    } else if (data) {
      setLeaderboard(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLeaderboardData();
  }, []);

  // Small helper utility translates array index loops into nice podium graphics
  const getRankIndicator = (index: number) => {
    if (index === 0) return <span className="text-xl">🥇</span>;
    if (index === 1) return <span className="text-xl">🥈</span>;
    if (index === 2) return <span className="text-xl">🥉</span>;
    return <Badge variant="secondary" className="font-mono h-6 w-6 rounded-full p-0 flex items-center justify-center font-bold text-xs">#{index + 1}</Badge>;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Stack */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <Trophy className="h-6 w-6 text-amber-500" />
          Holiday Leaderboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Track who is completely dominating the betting pool pool.
        </p>
      </div>

      {/* Roster Cards Loop */}
      <div className="space-y-4">
        {isLoading ? (
          // Skeletons matching the structural profile layouts
          [1, 2, 3].map((n) => (
            <div key={n} className="p-4 border border-border rounded-xl bg-card space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ))
        ) : leaderboard.length === 0 ? (
          <p className="text-sm text-muted-foreground italic pl-1">No registered profiles loaded into the pool yet.</p>
        ) : (
          leaderboard.map((player, index) => (
            <Card key={player.id} className="border border-border bg-card shadow-sm overflow-hidden">
              
              {/* Card Header: Shows player metadata details and their rank position code */}
              <CardHeader className="flex flex-row items-center justify-between p-4 pb-3 space-y-0 gap-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  {getRankIndicator(index)}
                  <CardTitle className="text-base font-black tracking-tight truncate">
                    {player.display_name || "Unknown Adventurer"}
                  </CardTitle>
                </div>

                <div className="flex items-center gap-1 shrink-0 bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 rounded-full text-xs font-black font-mono">
                  <Coins className="h-3.5 w-3.5 shrink-0" />
                  <span>{Number(player.coins || 0).toLocaleString()}</span>
                </div>
              </CardHeader>

              {/* Card Content Layout: Unpacks their specific wager logs underneath */}
              <CardContent className="p-4 pt-0 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground/80 pl-0.5">
                  Active Ledger Positions ({player.wagers?.length || 0})
                </p>
                
                {player.wagers?.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic pl-0.5 py-1">
                    This player hasn't locked in any wagers yet.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-[22vh] overflow-y-auto pr-0.5">
                    {player.wagers.map((wager: any) => {
                      const betTitle = wager.bets?.title || "Unknown Betting Line";
                      // Sanitizes SQL quote defaults safely
                      const rawStatus = (wager.bets?.status || "").replace(/['"]/g, ""); 
                      const isWinningChoice = wager.bets?.winning_option_id === wager.option_id;
                      const choiceLabel = wager.bet_options?.label || "Unknown Choice";

                      // Determine current resolution status configurations
                      let statusBadgeStyle = "bg-amber-500/10 text-amber-500 border-amber-500/20";
                      let statusText = "In Progress";
                      let StatusIcon = Clock;

                      if (rawStatus === "closed") {
                        if (isWinningChoice) {
                          statusBadgeStyle = "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-black";
                          statusText = "Won";
                          StatusIcon = CheckCircle2;
                        } else {
                          statusBadgeStyle = "bg-destructive/10 text-destructive border-destructive/20";
                          statusText = "Lost";
                          StatusIcon = XCircle;
                        }
                      }

                      return (
                        <div 
                          key={wager.id} 
                          className="flex items-center justify-between p-2 rounded-lg border border-border bg-muted/30 gap-3 text-xs overflow-hidden"
                        >
                          {/* Wager Metadata description stack */}
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="font-bold text-foreground truncate leading-snug">
                              {betTitle}
                            </span>
                            <span className="text-[10px] text-muted-foreground truncate">
                              Backed: <span className="text-blue-500 font-semibold">{choiceLabel}</span>
                              <span className="mx-1">•</span> 
                              Risked: <span className="font-bold font-mono text-foreground">{wager.amount_wagered} 🪙</span>
                            </span>
                          </div>

                          {/* Dynamic Status Pill Column Pin */}
                          <Badge variant="outline" className={`shrink-0 gap-1 text-[10px] font-bold px-2 h-5.5 py-0 shadow-none pointer-events-none capitalize ${statusBadgeStyle}`}>
                            <StatusIcon className="h-3 w-3 shrink-0" />
                            <span>{statusText}</span>
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>

            </Card>
          ))
        )}
      </div>

    </div>
  );
}