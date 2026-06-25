"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, ArrowRight, TrendingUp, TrendingDown, AlertTriangle, Sparkles } from "lucide-react"
import { useFinance } from "@/lib/finance-context"
import { formatCurrencyFull } from "@/lib/finance-data"

export function AIQuickInsights() {
  const { anomalyCount, anomalyTotalValue, savingsRate } = useFinance()

  const quickInsights = [
    {
      type: "positive" as const,
      text: `Savings rate at ${savingsRate}% - ${savingsRate >= 20 ? "above" : "below"} the 20% recommended minimum`,
      icon: TrendingUp,
    },
    {
      type: "warning" as const,
      text: `${anomalyCount} anomalous transaction${anomalyCount !== 1 ? "s" : ""} detected worth ${formatCurrencyFull(anomalyTotalValue)}`,
      icon: AlertTriangle,
    },
    {
      type: "negative" as const,
      text: "Dining spend up 23% - consider setting a weekly limit",
      icon: TrendingDown,
    },
    {
      type: "positive" as const,
      text: "Investment portfolio up 14.2% YTD, outperforming S&P 500",
      icon: TrendingUp,
    },
  ]

  return (
    <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-5">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-6 items-center justify-center rounded-md bg-primary/20">
            <Brain className="size-3.5 text-primary" />
          </div>
          <CardTitle className="text-sm font-medium text-card-foreground">
            AI Quick Insights
          </CardTitle>
        </div>
        <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] gap-1">
          <Sparkles className="size-2.5" />
          Live
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-2.5">
        {quickInsights.map((insight, i) => (
          <div
            key={i}
            className={`flex items-start gap-2.5 rounded-lg p-2.5 transition-colors ${
              insight.type === "positive" ? "bg-success/5 hover:bg-success/10" :
              insight.type === "warning" ? "bg-warning/5 hover:bg-warning/10" :
              "bg-destructive/5 hover:bg-destructive/10"
            }`}
          >
            <insight.icon className={`mt-0.5 size-3.5 shrink-0 ${
              insight.type === "positive" ? "text-success" :
              insight.type === "warning" ? "text-warning" :
              "text-destructive"
            }`} />
            <p className="text-[11px] text-card-foreground leading-relaxed">{insight.text}</p>
          </div>
        ))}
        <Link
          href="/ai-report"
          className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        >
          View Full AI Report
          <ArrowRight className="size-3" />
        </Link>
      </CardContent>
    </Card>
  )
}
