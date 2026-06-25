"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { transactions, formatCurrencyFull, monthlyData, formatCurrency } from "@/lib/finance-data"
import { useFinance } from "@/lib/finance-context"
import { AlertTriangle, TrendingUp, ShieldAlert, Info, CheckCircle2, X, Eye, EyeOff, Shield } from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  ReferenceLine,
  Area,
  AreaChart,
} from "recharts"
import { toast } from "sonner"

const anomalies = transactions.filter((t) => t.isAnomaly)

const spendingPattern = [
  { day: "Feb 1", amount: 120, average: 190, upper: 500, lower: 50 },
  { day: "Feb 4", amount: 230, average: 190, upper: 500, lower: 50 },
  { day: "Feb 7", amount: 150, average: 190, upper: 500, lower: 50 },
  { day: "Feb 10", amount: 4400, average: 190, upper: 500, lower: 50 },
  { day: "Feb 13", amount: 95, average: 190, upper: 500, lower: 50 },
  { day: "Feb 15", amount: 24, average: 190, upper: 500, lower: 50 },
  { day: "Feb 17", amount: 32, average: 190, upper: 500, lower: 50 },
  { day: "Feb 19", amount: 900, average: 190, upper: 500, lower: 50 },
  { day: "Feb 21", amount: 173, average: 190, upper: 500, lower: 50 },
  { day: "Feb 23", amount: 365, average: 190, upper: 500, lower: 50 },
  { day: "Feb 25", amount: 1927, average: 190, upper: 500, lower: 50 },
]

type Severity = "high" | "medium" | "low"

const anomalyInsights = [
  {
    id: "1",
    type: "Unusual Spike",
    title: "Large electronics purchase detected",
    description: "Your Best Buy purchase of $899.99 is 4.7x higher than your average shopping transaction of $192.",
    severity: "high" as Severity,
    recommendation: "Consider if this was planned. If impulsive, enable purchase alerts for amounts over $200.",
    amount: 899.99,
  },
  {
    id: "2",
    type: "Pattern Break",
    title: "Amazon spending above normal",
    description: "Your Amazon purchase of $342.50 is 3.2x your average Amazon spending of $107.",
    severity: "medium" as Severity,
    recommendation: "Review your Amazon subscriptions and recent purchases for any accidental orders.",
    amount: 342.50,
  },
  {
    id: "3",
    type: "Recurring Change",
    title: "Dining spending trending up",
    description: "Your food & dining category has increased 23% over the last 3 months.",
    severity: "low" as Severity,
    recommendation: "Set a weekly dining budget of $150 to maintain your savings goals.",
    amount: 0,
  },
  {
    id: "4",
    type: "Forecast Alert",
    title: "Projected overspend this month",
    description: "Based on current trajectory, you may exceed your monthly budget by approximately $380.",
    severity: "medium" as Severity,
    recommendation: "Reduce discretionary spending by $15/day for the remaining 3 days to stay on track.",
    amount: 380,
  },
]

function getSeverityStyles(severity: Severity) {
  switch (severity) {
    case "high":
      return { badge: "destructive" as const, bg: "bg-destructive/8", border: "border-destructive/20", icon: "text-destructive" }
    case "medium":
      return { badge: "outline" as const, bg: "bg-warning/8", border: "border-warning/20", icon: "text-warning" }
    case "low":
      return { badge: "secondary" as const, bg: "bg-chart-1/8", border: "border-chart-1/20", icon: "text-chart-1" }
  }
}

export default function AnomaliesPage() {
  const { transactions: ctxTransactions, anomalyTransactions, anomalyCount, anomalyTotalValue } = useFinance()
  const anomalies = ctxTransactions.filter((t) => t.isAnomaly)
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set())
  const [severityFilter, setSeverityFilter] = useState<"all" | Severity>("all")
  const [showDismissed, setShowDismissed] = useState(false)
  const avgExpense = monthlyData.reduce((s, m) => s + m.expenses, 0) / monthlyData.length

  const filteredInsights = useMemo(() => {
    return anomalyInsights.filter((insight) => {
      if (!showDismissed && dismissedIds.has(insight.id)) return false
      if (severityFilter !== "all" && insight.severity !== severityFilter) return false
      return true
    })
  }, [dismissedIds, severityFilter, showDismissed])

  function handleDismiss(id: string) {
    setDismissedIds((prev) => new Set(prev).add(id))
    toast.success("Anomaly dismissed", {
      description: "This anomaly has been marked as reviewed.",
      action: {
        label: "Undo",
        onClick: () => setDismissedIds((prev) => {
          const next = new Set(prev)
          next.delete(id)
          return next
        }),
      },
    })
  }

  function handleMarkSafe(id: string) {
    setDismissedIds((prev) => new Set(prev).add(id))
    toast.success("Marked as safe", {
      description: "This transaction has been marked as a legitimate purchase.",
    })
  }

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">Anomaly Detection</h1>
          <p className="text-sm text-muted-foreground">
            AI-powered spending anomaly detection and pattern analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[10px] border-border text-muted-foreground hover:text-foreground"
            onClick={() => setShowDismissed(!showDismissed)}
          >
            {showDismissed ? <EyeOff className="mr-1 size-3" /> : <Eye className="mr-1 size-3" />}
            {showDismissed ? "Hide Dismissed" : "Show Dismissed"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[
          { label: "Anomalies Found", value: String(anomalyCount), sub: "this month", color: "text-destructive" },
          { label: "Anomaly Value", value: formatCurrency(anomalyTotalValue), sub: "flagged amount", color: "text-card-foreground" },
          { label: "Avg Daily Spending", value: formatCurrency(Math.round(avgExpense / 30)), sub: "baseline", color: "text-card-foreground" },
          { label: "Risk Score", value: "Medium", sub: "based on patterns", color: "text-warning" },
        ].map((stat, i) => (
          <Card key={stat.label} className={`bg-card border-border opacity-0 animate-fade-in-up stagger-${i + 1}`}>
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px]">{stat.label}</CardDescription>
              <CardTitle className={`text-2xl ${stat.color}`}>{stat.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-3">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-card-foreground">
            Daily Spending Pattern with Confidence Band
          </CardTitle>
          <CardDescription>
            Transactions above the red threshold line are flagged for review. The gray band shows your normal spending range.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendingPattern}>
                <defs>
                  <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--muted-foreground)" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="var(--muted-foreground)" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload) return null
                    const amount = payload.find((p) => p.dataKey === "amount")?.value as number
                    const isAnomaly = amount > 500
                    return (
                      <div className="rounded-lg border border-border bg-popover p-3 shadow-xl">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-semibold text-popover-foreground">{label}</p>
                          {isAnomaly && <Badge variant="destructive" className="text-[9px] h-4">Flagged</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground">Spending: <span className="font-mono font-semibold text-popover-foreground">{formatCurrency(amount)}</span></p>
                        <p className="text-xs text-muted-foreground">Daily Average: <span className="font-mono">{formatCurrency(190)}</span></p>
                        {isAnomaly && <p className="text-[10px] text-destructive mt-1">{(amount / 190).toFixed(1)}x above average</p>}
                      </div>
                    )
                  }}
                />
                <ReferenceLine y={500} stroke="var(--destructive)" strokeDasharray="5 5" strokeWidth={1.5} />
                <Area type="monotone" dataKey="upper" stroke="none" fill="url(#bandGrad)" />
                <Line type="monotone" dataKey="average" name="Average" stroke="var(--muted-foreground)" strokeWidth={1} strokeDasharray="3 3" dot={false} />
                <Line
                  type="monotone"
                  dataKey="amount"
                  name="Spending"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  dot={({ cx, cy, payload }) => {
                    const isHigh = (payload as { amount: number }).amount > 500
                    return (
                      <circle
                        key={cx}
                        cx={cx}
                        cy={cy}
                        r={isHigh ? 5 : 3}
                        fill={isHigh ? "var(--destructive)" : "var(--chart-1)"}
                        stroke={isHigh ? "var(--destructive)" : "var(--chart-1)"}
                        strokeWidth={isHigh ? 2 : 0}
                      />
                    )
                  }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="size-4 text-primary" />
              <CardTitle className="text-sm font-medium text-card-foreground">
                AI Anomaly Insights
              </CardTitle>
              <Badge variant="secondary" className="text-[10px] font-mono">{filteredInsights.length} active</Badge>
            </div>
            <Tabs value={severityFilter} onValueChange={(v) => setSeverityFilter(v as "all" | Severity)}>
              <TabsList className="h-7 bg-secondary/50">
                <TabsTrigger value="all" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">All</TabsTrigger>
                <TabsTrigger value="high" className="text-[10px] h-5 px-2 data-[state=active]:bg-destructive data-[state=active]:text-destructive-foreground">High</TabsTrigger>
                <TabsTrigger value="medium" className="text-[10px] h-5 px-2 data-[state=active]:bg-warning data-[state=active]:text-warning-foreground">Medium</TabsTrigger>
                <TabsTrigger value="low" className="text-[10px] h-5 px-2 data-[state=active]:bg-chart-1 data-[state=active]:text-primary-foreground">Low</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            {filteredInsights.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <CheckCircle2 className="size-10 text-success/30" />
                <p className="text-sm text-muted-foreground">No anomalies match this filter</p>
              </div>
            ) : (
              filteredInsights.map((insight) => {
                const styles = getSeverityStyles(insight.severity)
                const isDismissed = dismissedIds.has(insight.id)
                return (
                  <div
                    key={insight.id}
                    className={`rounded-lg border p-4 transition-all duration-300 ${
                      isDismissed ? "opacity-50 " : ""
                    }${styles.bg} ${styles.border}`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <AlertTriangle className={`mt-0.5 size-4 shrink-0 ${styles.icon}`} />
                        <div className="flex flex-col gap-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-card-foreground">{insight.title}</span>
                            <Badge variant={styles.badge} className="text-[10px] h-4">{insight.severity}</Badge>
                            <Badge variant="outline" className="text-[10px] h-4 font-mono border-border">{insight.type}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{insight.description}</p>
                          <div className="mt-2 flex items-start gap-1.5 rounded-md bg-secondary/50 p-2.5">
                            <Info className="mt-0.5 size-3 shrink-0 text-primary" />
                            <p className="text-[11px] text-secondary-foreground leading-relaxed">{insight.recommendation}</p>
                          </div>
                          {!isDismissed && (
                            <div className="mt-3 flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[10px] border-success/30 text-success hover:bg-success/10 hover:text-success"
                                onClick={() => handleMarkSafe(insight.id)}
                              >
                                <Shield className="mr-1 size-3" />
                                Mark as Safe
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-[10px] text-muted-foreground hover:text-foreground"
                                onClick={() => handleDismiss(insight.id)}
                              >
                                <X className="mr-1 size-3" />
                                Dismiss
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-5">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-card-foreground">
            Flagged Transactions
          </CardTitle>
          <CardDescription>{anomalies.length} transactions flagged by AI</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {anomalies.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between px-6 py-4 bg-destructive/5 hover:bg-destructive/8 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-destructive/10">
                    <AlertTriangle className="size-4 text-destructive" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-card-foreground">{tx.description}</span>
                    <span className="text-xs text-muted-foreground font-mono">{tx.date}</span>
                    <span className="text-[11px] text-destructive/80 leading-relaxed">{tx.anomalyReason}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-sm font-mono font-semibold text-card-foreground">
                    -{formatCurrencyFull(tx.amount)}
                  </span>
                  <Badge variant="destructive" className="text-[10px] gap-1">
                    <TrendingUp className="size-3" />
                    Anomaly
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
