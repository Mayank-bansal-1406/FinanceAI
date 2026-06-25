"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrencyFull } from "@/lib/finance-data"
import { useFinance } from "@/lib/finance-context"
import { AlertTriangle, ArrowUpRight, ArrowDownRight, Eye, Filter } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type FilterType = "all" | "income" | "expense" | "anomaly"

export function RecentTransactions() {
  const { transactions } = useFinance()
  const [filter, setFilter] = useState<FilterType>("all")
  const [showAll, setShowAll] = useState(false)

  const filtered = transactions.filter((tx) => {
    if (filter === "income") return tx.type === "income"
    if (filter === "expense") return tx.type === "expense"
    if (filter === "anomaly") return tx.isAnomaly
    return true
  })

  const displayed = showAll ? filtered : filtered.slice(0, 8)

  return (
    <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-6">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-sm font-medium text-card-foreground">
            Recent Transactions
          </CardTitle>
          <p className="text-[10px] text-muted-foreground mt-0.5">{filtered.length} transactions</p>
        </div>
        <Tabs value={filter} onValueChange={(v) => { setFilter(v as FilterType); setShowAll(false) }}>
          <TabsList className="h-7 bg-secondary/50">
            <TabsTrigger value="all" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">All</TabsTrigger>
            <TabsTrigger value="income" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Income</TabsTrigger>
            <TabsTrigger value="expense" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Expenses</TabsTrigger>
            <TabsTrigger value="anomaly" className="text-[10px] h-5 px-2 data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground">Flagged</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="p-0">
        <TooltipProvider>
          <div className="divide-y divide-border">
            {displayed.map((tx) => (
              <div
                key={tx.id}
                className={`flex items-center justify-between px-6 py-3 transition-colors hover:bg-secondary/20 ${
                  tx.isAnomaly ? "bg-destructive/5 hover:bg-destructive/10" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`flex size-9 items-center justify-center rounded-lg transition-colors ${
                    tx.type === "income"
                      ? "bg-success/10"
                      : tx.isAnomaly
                      ? "bg-destructive/10"
                      : "bg-secondary"
                  }`}>
                    {tx.isAnomaly ? (
                      <AlertTriangle className="size-4 text-destructive" />
                    ) : tx.type === "income" ? (
                      <ArrowUpRight className="size-4 text-success" />
                    ) : (
                      <ArrowDownRight className="size-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-card-foreground">
                      {tx.description}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground">{tx.category}</span>
                      <span className="text-[10px] text-muted-foreground/50">|</span>
                      <span className="text-[10px] text-muted-foreground font-mono">{tx.date}</span>
                      {tx.isAnomaly && (
                        <Tooltip>
                          <TooltipTrigger>
                            <Badge variant="destructive" className="h-4 text-[9px] px-1.5 cursor-help">
                              Anomaly
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="max-w-[250px] bg-popover text-popover-foreground border-border">
                            <p className="text-xs">{tx.anomalyReason}</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </div>
                <span className={`text-sm font-mono font-semibold tabular-nums ${
                  tx.type === "income" ? "text-success" : "text-card-foreground"
                }`}>
                  {tx.type === "income" ? "+" : "-"}{formatCurrencyFull(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </TooltipProvider>
        {filtered.length > 8 && (
          <div className="border-t border-border px-6 py-3">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-primary hover:text-primary hover:bg-primary/10"
              onClick={() => setShowAll(!showAll)}
            >
              <Eye className="mr-1.5 size-3" />
              {showAll ? "Show Less" : `View All ${filtered.length} Transactions`}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
