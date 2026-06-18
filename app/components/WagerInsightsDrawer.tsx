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
import { Eye, Loader2, User } from "lucide-react";

interface WagerInsightsDrawerProps {
  bet: any | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function WagerInsightsDrawer({
  bet,
  isOpen,
  onClose,
}: WagerInsightsDrawerProps) {
  const [wagers, setWagers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Only query the database if the drawer is physically open and we have a target bet ID
    if (!isOpen || !bet) return;

    async function fetchWagerInsights() {
      setIsLoading(true);
      const supabase = createClient();

      // Relational Join: Pulls from wagers, explicitly links profiles via player_id fkey,
      // and links bet_options via option_id fkey to get readable strings instead of hashes.
      const { data, error } = await supabase
        .from("wagers")
        .select(
          `
          id,
          amount_wagered,
          profiles!wagers_player_id_fkey (display_name),
          bet_options!wagers_option_id_fkey (label)
        `,
        )
        .eq("bet_id", bet.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching wager allocations:", error.message);
      } else {
        setWagers(data || []);
      }
      setIsLoading(false);
    }

    fetchWagerInsights();
  }, [isOpen, bet]);

  if (!bet) return null;

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open) => {
        !open && onClose();
      }}
    >
      <DrawerContent className="max-h-[85vh] p-4 bg-background">
        <div className="mx-auto w-full max-w-md space-y-4">
          {/* Header Block displaying target context metrics */}
          <DrawerHeader className="p-0 text-left space-y-1">
            <DrawerTitle className="text-lg font-black tracking-tight flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-500" />
              Wager Allocations
            </DrawerTitle>
            <DrawerDescription className="text-xs text-muted-foreground font-medium leading-normal">
              Tracking all active investments loaded against: <br />
              <span className="text-foreground font-bold font-mono text-[13px]">
                {bet.title}
              </span>
            </DrawerDescription>
          </DrawerHeader>

          <hr className="border-border" />

          {/* Core Content Feed Wrapper */}
          <div className="overflow-y-auto max-h-[45vh] pr-1 space-y-2">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2 text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Reading Ledger...
                </span>
              </div>
            ) : wagers.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-xl bg-muted/10">
                <p className="text-sm text-muted-foreground font-medium italic">
                  No coins split on this line yet!
                </p>
              </div>
            ) : (
              wagers.map((wager) => {
                const userName = wager.profiles?.display_name || "Unknown User";
                const choiceLabel =
                  wager.bet_options?.label || "Unknown Selection";

                return (
                  <div
                    key={wager.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-card shadow-sm gap-4 overflow-hidden"
                  >
                    {/* User Metadata Stack */}
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="p-1.5 rounded-full bg-muted text-muted-foreground shrink-0">
                        <User className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-foreground truncate">
                          {userName}
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground truncate">
                          Backed:{" "}
                          <span className="text-blue-500 font-semibold">
                            {choiceLabel}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Capital Allocation Badge */}
                    <Badge
                      variant="outline"
                      className="font-mono font-black text-xs px-2.5 py-1 shrink-0 border-amber-500/20 bg-amber-500/5 text-amber-500"
                    >
                      {wager.amount_wagered.toLocaleString()} 🪙
                    </Badge>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Closing Actions */}
          <DrawerFooter className="p-0 pt-2">
            <DrawerClose asChild>
              <Button
                variant="outline"
                className="w-full font-bold h-10 text-xs"
              >
                Dismiss Panel
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
