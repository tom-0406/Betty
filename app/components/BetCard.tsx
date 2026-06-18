import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Eye, CheckCircle2 } from "lucide-react";

// 1. Change the contract signature definition
interface BetCardProps {
  bet: any;
  onSettle: (bet: any, option: any) => void; // 👈 Passes object references up
  onViewInsights: (bet: any) => void;
}

export default function BetCard({ bet, onSettle, onViewInsights }: BetCardProps) {
  const isOpen = bet.status === "open";

  return (
    <Card className="border border-border bg-card shadow-sm overflow-hidden">
      {/* Card Header: Title on left, actions and status pill on right */}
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

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Phase 2: Allocation Insights Panel Trigger */}
          <Button
            size="icon"
            variant="ghost"
            onClick={() => onViewInsights(bet)}
            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
          >
            <Eye className="h-4 w-4" />
          </Button>

          <Badge className={`text-[11px] font-bold px-2 h-6 pointer-events-none capitalize ${
            isOpen 
              ? "bg-blue-500/10 text-blue-500 border-blue-500/20" 
              : "bg-muted text-muted-foreground border-transparent"
          }`}>
            {bet.status}
          </Badge>
        </div>
      </CardHeader>

      {/* 🚀 RESTORED CONTENT BODY: Loops through your options and mounts your settlement triggers */}
      <CardContent className="p-4 pt-0 space-y-2">
        {bet.bet_options?.map((option: any) => {
          const isWinner = bet.winning_option_id === option.id;

          return (
            <div
              key={option.id}
              className={`flex items-center justify-between p-2 rounded-lg border gap-2 w-full overflow-hidden transition-colors ${
                isWinner 
                  ? "border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10" 
                  : "border-border bg-muted/20"
              }`}
            >
              {/* Option Label metadata info */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className={`text-xs font-semibold truncate ${isWinner ? "text-emerald-500 font-bold" : "text-foreground"}`}>
                  {option.label}
                </span>
                <Badge variant="secondary" className="text-[10px] font-bold px-1.5 h-5 shrink-0">
                  {option.odds}x
                </Badge>
              </div>

              {/* Settlement Actions column */}
              <div className="shrink-0">
                {isOpen ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-2.5 text-xs font-bold border-input bg-background hover:bg-emerald-500 hover:text-white dark:hover:bg-emerald-600 transition-colors shadow-sm"
                    onClick={() => onSettle(bet, option)}
                  >
                    Settle
                  </Button>
                ) : (
                  isWinner && (
                    <div className="flex items-center gap-1 text-emerald-500 text-xs font-black uppercase tracking-wider px-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Winner</span>
                    </div>
                  )
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}