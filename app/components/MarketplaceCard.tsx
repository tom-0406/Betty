import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Eye } from "lucide-react"; // 👈 Added standard Lucide insight graphic

interface MarketplaceCardProps {
  bet: any;
  wagers: Record<string, string>;
  setWagers: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onWager: (bet: any, option: any) => Promise<void>;
  onViewInsights: (bet: any) => void; // 👈 1. Added custom callback prop definition
}

export default function MarketplaceCard({
  bet,
  wagers,
  setWagers,
  onWager,
  onViewInsights, // 👈 2. Destructure the callback action
}: MarketplaceCardProps) {
  return (
    <Card className="border border-border bg-card shadow-sm overflow-hidden">
      {/* Card Header: Titles stacked on left, Live badge and Eye indicator on right */}
      <CardHeader className="flex flex-row items-start justify-between p-4 pb-2 gap-3 space-y-0">
        <div className="space-y-1 min-w-0 flex-1">
          <CardTitle className="text-base font-bold tracking-tight whitespace-normal break-words">
            {bet.title}
          </CardTitle>
          
          {bet.type === "over_under" && (
            <p className="text-xs text-muted-foreground font-medium">
              Line: <span className="text-foreground font-semibold">{bet.line}</span>
            </p>
          )}
        </div>

        {/* 3. Interactive Container Group Housing Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => onViewInsights(bet)} // 👈 4. Fires the callback passing current bet model context
            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
          >
            <Eye className="h-4 w-4" />
          </Button>
          
          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 pointer-events-none text-[11px] font-bold px-2 h-6">
            Live
          </Badge>
        </div>
      </CardHeader>

      {/* Card Content: Maps rows securely with overflow protection */}
      <CardContent className="p-4 pt-0 space-y-2">
        {bet.bet_options?.map((option: any) => {
          const currentInputValue = wagers[option.id] || "";
          const typedAmount = Number(currentInputValue || 0);
          const returnEstimate = typedAmount * Number(option.odds);
          const isWagerButtonDisabled = !currentInputValue || typedAmount <= 0;

          return (
            <div 
              key={option.id} 
              className="flex items-center justify-between p-2 rounded-lg border border-border bg-muted/20 gap-2 w-full overflow-hidden"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="font-semibold text-xs truncate text-foreground">
                  {option.label}
                </span>
                <Badge 
                  variant="secondary" 
                  className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px] font-bold px-1.5 h-5 shrink-0"
                >
                  {option.odds}x
                </Badge>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex flex-col items-end gap-0.5">
                  <input
                    type="number"
                    min="1"
                    placeholder="0"
                    value={currentInputValue}
                    onChange={(e) => setWagers((prev) => ({ ...prev, [option.id]: e.target.value }))}
                    className="h-8 w-16 text-center rounded-md border border-input bg-background px-1 text-xs font-bold shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                  
                  {typedAmount > 0 && (
                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-wider animate-in fade-in duration-150">
                      Wins: {returnEstimate.toFixed(0)}
                    </span>
                  )}
                </div>

                <Button 
                  size="sm" 
                  disabled={isWagerButtonDisabled}
                  suppressHydrationWarning={true}
                  className="h-8 px-2.5 text-xs font-bold"
                  onClick={() => onWager(bet, option)}
                >
                  Wager
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}