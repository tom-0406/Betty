import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

interface BetCardProps {
  bet: any;
  onSettle: (betId: string, optionId: string) => void;
}

export default function BetCard({ bet, onSettle }: BetCardProps) {
  // 1. Sanitize the string data from Postgres on the fly
  const cleanStatus = bet.status?.replace(/[']/g, "") || "open";

  return (
    <Card className="border border-border bg-card shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        {/* Left container: Title and optional line values stack vertically */}
        <div className="space-y-1">
          <CardTitle className="text-base font-bold">
            {bet.title}
          </CardTitle>

          {bet.type === "over_under" && (
            <p className="text-xs text-muted-foreground font-medium">
              Line: <span className="text-foreground">{bet.line}</span>
            </p>
          )}
        </div>

        {/* Right container: High-level status badge stays anchored right */}
        <Badge
          className={
            cleanStatus === "open"
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
              : "bg-muted text-muted-foreground"
          }
        >
          {cleanStatus === "open" ? "Open" : "Closed"}
        </Badge>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-4">
        {bet.bet_options?.map((option: any, index: number) => (
          <div key={index} className="flex flex-col gap-2">
            <div className="flex items-center justify-between p-1">
              {/* Choice outcome text label */}
              <span className="font-medium text-sm">{option.label}</span>

              {option.id === bet.winning_option_id && (
                <Badge 
                  className="bg-emerald-500 text-white hover:bg-emerald-500 border-none h-5 text-[10px] px-1.5 font-extrabold uppercase tracking-wider"
                >
                  Winner
                </Badge>
              )}

              {/* Grouped badge and settlement controls */}
              <div className="flex items-center gap-3">
                <Badge 
                  variant="secondary" 
                  className="bg-blue-500/10 text-blue-500 border-blue-500/20 font-semibold"
                >
                  {option.odds}x
                </Badge>
                
                {cleanStatus === "open" && (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-8 px-3 text-xs"
                    onClick={() => onSettle(bet.id, option.id)}
                  >
                    Settle
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}