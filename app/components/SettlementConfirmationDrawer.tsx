import { useEffect, useState } from "react";
import { createClient } from "~/lib/supabase/client";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "~/components/ui/drawer";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { AlertTriangle, Loader2, Check } from "lucide-react";

interface SettlementConfirmationDrawerProps {
  target: { bet: any; option: any } | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (betId: string, winningOptionId: string) => Promise<void>;
}

export default function SettlementConfirmationDrawer({
  target,
  isOpen,
  onClose,
  onConfirm,
}: SettlementConfirmationDrawerProps) {
  const [wagers, setWagers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen || !target) return;

    const targetBetId = target.bet.id;

    async function fetchWagersForSimulation() {
      setIsLoading(true);
      const supabase = createClient();
      const { data } = await supabase
        .from("wagers")
        .select(`
          id,
          player_id,
          amount_wagered,
          option_id,
          profiles!player_id (display_name)
        `)
        .eq("bet_id", targetBetId);

      setWagers(data || []);
      setIsLoading(false);
    }

    fetchWagersForSimulation();
  }, [isOpen, target]);

  if (!target) return null;
  const { bet, option } = target;

  // --- SIMULATION ENGINE ---
  let totalCreatorLiability = 0;
  const simulatedRoster = wagers.map((wager) => {
    const isWinner = wager.option_id === option.id;
    const payout = isWinner ? Math.floor(wager.amount_wagered * Number(option.odds)) : 0;
    
    if (isWinner) {
      totalCreatorLiability += payout;
    }

    return {
      id: wager.id,
      name: wager.profiles?.display_name || "Unknown User",
      wagered: wager.amount_wagered,
      payout,
      isWinner,
    };
  });

  const handleExecute = async () => {
    setIsSubmitting(true);
    await onConfirm(bet.id, option.id);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => {!open && onClose()}}>
      <DrawerContent className="max-h-[90vh] p-4 bg-background">
        <div className="mx-auto w-full max-w-md space-y-4">
          
          <DrawerHeader className="p-0 text-left space-y-1">
            <DrawerTitle className="text-lg font-black tracking-tight flex items-center gap-2 text-amber-500">
              <AlertTriangle className="h-5 w-5" />
              Confirm Settlement
            </DrawerTitle>
            <DrawerDescription className="text-xs text-muted-foreground font-medium leading-normal">
              You are selecting <span className="text-foreground font-bold font-mono">[{option.label}]</span> as the winning outcome for: <br />
              <span className="text-foreground font-semibold">{bet.title}</span>
            </DrawerDescription>
          </DrawerHeader>

          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg space-y-1">
            <div className="flex justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
              <span>Total Payout Liability:</span>
              <span>{totalCreatorLiability.toLocaleString()} Coins</span>
            </div>
            <p className="text-[10px] text-muted-foreground leading-snug">
              This total cost will be deducted directly from your account balance to pay the winners.
            </p>
          </div>

          <div className="overflow-y-auto max-h-[35vh] pr-1 space-y-2">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-[11px] font-bold uppercase tracking-wider">Simulating Ledgers...</span>
              </div>
            ) : simulatedRoster.length === 0 ? (
              <p className="text-xs text-center py-6 text-muted-foreground italic">No active wagers are riding on this line.</p>
            ) : (
              simulatedRoster.map((player) => (
                <div key={player.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border bg-card text-xs">
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold truncate text-foreground">{player.name}</span>
                    <span className="text-[10px] text-muted-foreground">Wagered: {player.wagered}</span>
                  </div>
                  
                  {player.isWinner ? (
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 font-mono font-black">
                      + {player.payout} 🪙
                    </Badge>
                  ) : (
                    <span className="text-[11px] font-bold text-muted-foreground/60 uppercase tracking-wider px-2">
                      Loses Wager
                    </span>
                  )}
                </div>
              ))
            )}
          </div>

          <DrawerFooter className="p-0 pt-2 flex flex-col gap-2">
            <Button 
              disabled={isLoading || isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 text-xs gap-1.5"
              onClick={handleExecute}
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Confirm & Distribute Coins
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full font-bold h-10 text-xs">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>

        </div>
      </DrawerContent>
    </Drawer>
  );
}