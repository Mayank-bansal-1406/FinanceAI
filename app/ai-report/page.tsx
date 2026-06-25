"use client"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  monthlyData,
  forecastData,
  formatCurrency,
} from "@/lib/finance-data"
import {
  Brain,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Target,
  Lightbulb,
  ArrowRight,
  ChevronDown,
  AlertTriangle,
  Sparkles,
  PiggyBank,
  Wallet,
  Printer,
  Download,
  CheckCircle2,
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts"
import { toast } from "sonner"

const healthScore = 72
const healthGrade = "B+"

const combinedForecast = [
  ...monthlyData.map((d) => ({ ...d, type: "actual" })),
  ...forecastData.map((d) => ({ ...d, type: "forecast" })),
]

// Build chart data with confidence intervals for forecast months
const transitionData = combinedForecast.map((d) => {
  const base: Record<string, string | number | undefined> = {
    month: d.month,
    income: d.income,
    expenses: d.expenses,
    savings: d.savings,
  }

  if (d.type === "forecast" || d.month === "Feb") {
    base.forecastIncome = d.income
    base.forecastExpenses = d.expenses
  }

  if (d.type === "forecast") {
    // Widen confidence interval further into the future
    const idx = forecastData.findIndex((f) => f.month === d.month)
    const spread = 200 + idx * 150
    base.incomeHigh = d.income + spread
    base.incomeLow = d.income - spread
    base.expensesHigh = d.expenses + spread
    base.expensesLow = d.expenses - spread
  }

  return base
})

const insights = [
  {
    category: "Spending Efficiency",
    score: 68,
    status: "moderate" as const,
    detail: "Your spending-to-income ratio is 67%, which is slightly above the recommended 60%. Focus on reducing discretionary expenses by $400/month.",
    actions: [
      "Reduce dining out frequency from 8x to 5x per month (save ~$130)",
      "Cancel unused subscriptions identified: 2 overlapping streaming services ($26/mo)",
      "Switch to a lower-cost phone plan option (save ~$35/mo)",
    ],
  },
  {
    category: "Savings Rate",
    score: 74,
    status: "good" as const,
    detail: "Your savings rate is 33%, which exceeds the minimum 20% recommendation. Maintaining this rate, you'll accumulate $34,800 in additional savings by year-end.",
    actions: [
      "Automate an additional $200/month transfer to your high-yield savings account",
      "Consider opening a Roth IRA with the excess savings capacity",
      "Build emergency fund to 6 months of expenses ($35,400 target)",
    ],
  },
  {
    category: "Debt Management",
    score: 58,
    status: "needs-attention" as const,
    detail: "Your credit card debt carries a 19.99% APR. Prioritizing this debt could save you $1,800+ in interest over the next 12 months.",
    actions: [
      "Apply the avalanche method: redirect $200/mo extra to Chase Visa (19.99% APR)",
      "Explore balance transfer options for 0% introductory APR cards",
      "Avoid new credit card charges until balance is below $1,000",
    ],
  },
  {
    category: "Investment Growth",
    score: 82,
    status: "excellent" as const,
    detail: "Your portfolio has outperformed the market average with a 14.2% return. Sector allocation is reasonably diversified, though tech concentration is at 32.2%.",
    actions: [
      "Rebalance portfolio to reduce tech exposure from 32.2% to under 25%",
      "Increase bond allocation by 3-5% given current market volatility signals",
      "Consider tax-loss harvesting on TSLA position (-$2,400 unrealized loss)",
    ],
  },
]

const savingStrategies = [
  {
    title: "The 50/30/20 Optimization",
    description: "Reallocate your budget to 50% needs, 30% wants, 20% savings. Currently at 55/33/12.",
    impact: "+$480/month in savings",
    difficulty: "Medium" as const,
  },
  {
    title: "Subscription Audit",
    description: "Cancel or downgrade 3 identified redundant subscriptions (Netflix + Hulu overlap, premium Spotify).",
    impact: "+$42/month saved",
    difficulty: "Easy" as const,
  },
  {
    title: "Grocery Optimization",
    description: "Switch to weekly meal planning and bulk buying. Your average grocery spend is 23% above benchmark.",
    impact: "+$95/month saved",
    difficulty: "Medium" as const,
  },
  {
    title: "Debt Snowball Acceleration",
    description: "Pay off Chase Visa in 7 months instead of 35+ by redirecting entertainment budget surplus.",
    impact: "Save $1,847 in interest",
    difficulty: "Hard" as const,
  },
]

function getStatusColor(status: string) {
  switch (status) {
    case "excellent": return "text-success"
    case "good": return "text-chart-1"
    case "moderate": return "text-warning"
    case "needs-attention": return "text-destructive"
    default: return "text-muted-foreground"
  }
}

function getStatusBg(status: string) {
  switch (status) {
    case "excellent": return "bg-success/10"
    case "good": return "bg-chart-1/10"
    case "moderate": return "bg-warning/10"
    case "needs-attention": return "bg-destructive/10"
    default: return "bg-secondary"
  }
}

function getScoreColor(score: number) {
  if (score >= 80) return "text-success"
  if (score >= 60) return "text-chart-1"
  if (score >= 40) return "text-warning"
  return "text-destructive"
}

function getDifficultyStyles(d: string) {
  if (d === "Easy") return "bg-success/10 text-success border-success/20"
  if (d === "Medium") return "bg-warning/10 text-warning border-warning/20"
  return "bg-destructive/10 text-destructive border-destructive/20"
}

export default function AIReportPage() {
  const [openInsights, setOpenInsights] = useState<Record<string, boolean>>({
    "Spending Efficiency": true,
    "Savings Rate": false,
    "Debt Management": false,
    "Investment Growth": false,
  })
  const [completedActions, setCompletedActions] = useState<Set<string>>(new Set())
  const reportRef = useRef<HTMLDivElement>(null)

  function toggleInsight(category: string) {
    setOpenInsights((prev) => ({ ...prev, [category]: !prev[category] }))
  }

  function expandAll() {
    setOpenInsights(Object.fromEntries(insights.map((i) => [i.category, true])))
  }

  function collapseAll() {
    setOpenInsights(Object.fromEntries(insights.map((i) => [i.category, false])))
  }

  function toggleAction(key: string) {
    setCompletedActions((prev) => {
      const next = new Set(prev)
      if (next.has(key)) { next.delete(key) } else { next.add(key) }
      return next
    })
  }

  function handlePrint() {
    window.print()
    toast.success("Print dialog opened")
  }

  function handleExport() {
    const text = [
      "FinanceAI - Monthly Finance Report",
      "February 2026",
      `Health Score: ${healthScore}/100 (${healthGrade})`,
      "",
      "=== INSIGHTS ===",
      ...insights.map((i) => `${i.category} (${i.score}/100): ${i.detail}\nActions:\n${i.actions.map((a) => `  - ${a}`).join("\n")}`),
      "",
      "=== SAVING STRATEGIES ===",
      ...savingStrategies.map((s) => `${s.title} (${s.difficulty}): ${s.description} | Impact: ${s.impact}`),
      "",
      "=== SUMMARY ===",
      `Income: $8,800 | Expenses: $5,900 | Savings: $2,900 (33%) | Net Worth: $41,500`,
    ].join("\n\n")

    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "financeai-report-feb-2026.txt"
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Report exported as text file")
  }

  const allOpen = Object.values(openInsights).every(Boolean)

  return (
    <main ref={reportRef} className="flex flex-col gap-6 p-4 md:p-6 print:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">AI Finance Report</h1>
          <p className="text-sm text-muted-foreground">February 2026 - AI-generated personalized financial health report</p>
        </div>
        <div className="flex items-center gap-2 print:hidden">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-border text-muted-foreground" onClick={handlePrint}>
            <Printer className="size-3.5" /> Print
          </Button>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-border text-muted-foreground" onClick={handleExport}>
            <Download className="size-3.5" /> Export
          </Button>
          <Badge className="bg-primary/20 text-primary border-primary/30 gap-1.5">
            <Sparkles className="size-3" /> AI Generated
          </Badge>
        </div>
      </div>

      {/* Health Score */}
      <Card className="bg-card border-border overflow-hidden">
        <div className="grid grid-cols-1 gap-0 md:grid-cols-3">
          <div className="flex flex-col items-center justify-center p-8 bg-secondary/20 md:border-r border-border">
            <div className="relative flex items-center justify-center">
              <svg className="size-32" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" strokeWidth="8" />
                <circle
                  cx="60" cy="60" r="50" fill="none" stroke="var(--primary)" strokeWidth="8"
                  strokeDasharray={`${(healthScore / 100) * 314} 314`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-foreground">{healthScore}</span>
                <span className="text-xs text-muted-foreground">out of 100</span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-lg font-bold text-primary">{healthGrade}</span>
              <span className="text-sm text-muted-foreground">Financial Health</span>
            </div>
          </div>
          <div className="col-span-2 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="size-5 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">AI Executive Summary</h3>
            </div>
            <div className="flex flex-col gap-3 text-sm text-muted-foreground leading-relaxed">
              <p>
                Your financial health improved by <span className="font-medium text-success">+4 points</span> compared to January.
                Strong income stability and consistent savings rate are your key strengths.
              </p>
              <p>
                However, your credit card debt at 19.99% APR is the primary drag on your overall score.
                Aggressively paying down this balance would boost your score to an estimated <span className="font-medium text-primary">81 (A-)</span> within 6 months.
              </p>
              <p>
                Your investment portfolio is performing well at +14.2% YTD, though tech concentration
                risk should be addressed through rebalancing. Your net worth trajectory is positive at +{formatCurrency(41500)}.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Expense Forecasting with confidence intervals */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-primary" />
            <CardTitle className="text-sm font-medium text-foreground">Expense Forecasting with Confidence Intervals</CardTitle>
          </div>
          <CardDescription>AI-predicted trends for the next 4 months. Shaded bands show prediction confidence range.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={transitionData}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-5)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--chart-5)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload) return null
                    const isForecast = payload.some((e) => e.dataKey === "forecastIncome" && e.value !== undefined)
                    return (
                      <div className="rounded-lg border border-border bg-popover p-3 shadow-lg">
                        <p className="text-sm font-medium text-popover-foreground mb-1 flex items-center gap-1.5">
                          {label}
                          {isForecast && <Badge variant="outline" className="text-[9px] h-4 border-primary/30 text-primary">Forecast</Badge>}
                        </p>
                        {payload.filter((e) => e.value !== undefined && !String(e.dataKey).includes("High") && !String(e.dataKey).includes("Low")).map((entry, i) => (
                          <div key={i} className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <div className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
                              <span className="text-xs text-muted-foreground">{String(entry.name)}</span>
                            </div>
                            <span className="text-xs font-mono text-popover-foreground">{formatCurrency(entry.value as number)}</span>
                          </div>
                        ))}
                      </div>
                    )
                  }}
                />
                <Legend formatter={(value) => <span className="text-xs text-muted-foreground">{String(value)}</span>} />

                {/* Confidence interval bands */}
                <Area type="monotone" dataKey="incomeHigh" stroke="none" fill="var(--chart-1)" fillOpacity={0.08} name="Income CI High" legendType="none" />
                <Area type="monotone" dataKey="incomeLow" stroke="none" fill="var(--background)" fillOpacity={1} name="Income CI Low" legendType="none" />
                <Area type="monotone" dataKey="expensesHigh" stroke="none" fill="var(--chart-5)" fillOpacity={0.08} name="Expenses CI High" legendType="none" />
                <Area type="monotone" dataKey="expensesLow" stroke="none" fill="var(--background)" fillOpacity={1} name="Expenses CI Low" legendType="none" />

                {/* Actual data */}
                <Area type="monotone" dataKey="income" name="Income (Actual)" stroke="var(--chart-1)" fill="url(#incGrad)" strokeWidth={2} connectNulls={false} />
                <Area type="monotone" dataKey="expenses" name="Expenses (Actual)" stroke="var(--chart-5)" fill="url(#expGrad)" strokeWidth={2} connectNulls={false} />

                {/* Forecast lines */}
                <Line type="monotone" dataKey="forecastIncome" name="Income (Forecast)" stroke="var(--chart-1)" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 3, fill: "var(--chart-1)" }} connectNulls={false} />
                <Line type="monotone" dataKey="forecastExpenses" name="Expenses (Forecast)" stroke="var(--chart-5)" strokeWidth={2} strokeDasharray="6 4" dot={{ r: 3, fill: "var(--chart-5)" }} connectNulls={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-primary/5 p-3 border border-primary/10">
            <Sparkles className="size-4 text-primary shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-medium text-foreground">AI Prediction:</span> Savings increase of ~8% over the next quarter. Income projected at $8,800-$9,000/month, expenses averaging $5,925/month. Shaded confidence bands widen over time reflecting increasing uncertainty.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Category Insights -- Expandable / Collapsible */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Detailed Insights</h2>
          <div className="flex items-center gap-2 print:hidden">
            <Button variant="ghost" size="sm" className="h-7 text-[10px] text-muted-foreground" onClick={allOpen ? collapseAll : expandAll}>
              {allOpen ? "Collapse All" : "Expand All"}
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {insights.map((insight) => (
            <Collapsible key={insight.category} open={openInsights[insight.category]} onOpenChange={() => toggleInsight(insight.category)}>
              <Card className="bg-card border-border">
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer select-none hover:bg-secondary/20 transition-colors rounded-t-lg pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`flex size-8 items-center justify-center rounded-lg ${getStatusBg(insight.status)}`}>
                          {insight.status === "excellent" ? (
                            <ShieldCheck className={`size-4 ${getStatusColor(insight.status)}`} />
                          ) : insight.status === "needs-attention" ? (
                            <AlertTriangle className={`size-4 ${getStatusColor(insight.status)}`} />
                          ) : (
                            <Target className={`size-4 ${getStatusColor(insight.status)}`} />
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-sm text-foreground">{insight.category}</CardTitle>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Progress value={insight.score} className="h-1.5 w-16" />
                            <span className={`text-xs font-mono font-bold ${getScoreColor(insight.score)}`}>{insight.score}/100</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-[10px] ${getStatusColor(insight.status)}`}>
                          {insight.status.replace("-", " ")}
                        </Badge>
                        <ChevronDown className={`size-4 text-muted-foreground transition-transform duration-200 ${openInsights[insight.category] ? "rotate-180" : ""}`} />
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <p className="text-xs text-muted-foreground leading-relaxed mb-3">{insight.detail}</p>
                    <div className="flex flex-col gap-2">
                      <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Action Items</span>
                      {insight.actions.map((action, i) => {
                        const actionKey = `${insight.category}-${i}`
                        const done = completedActions.has(actionKey)
                        return (
                          <button
                            key={i}
                            onClick={() => toggleAction(actionKey)}
                            className={`flex items-start gap-2 rounded-md p-2 text-left transition-all ${
                              done ? "bg-success/10 opacity-70" : "bg-secondary/30 hover:bg-secondary/50"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-success" />
                            ) : (
                              <ArrowRight className="mt-0.5 size-3 shrink-0 text-primary" />
                            )}
                            <span className={`text-[11px] leading-relaxed ${done ? "text-muted-foreground line-through" : "text-secondary-foreground"}`}>
                              {action}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))}
        </div>
      </div>

      {/* Personalized Saving Strategies */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lightbulb className="size-4 text-warning" />
            <CardTitle className="text-sm font-medium text-foreground">Personalized Saving Strategies</CardTitle>
          </div>
          <CardDescription>AI-recommended strategies based on your spending patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savingStrategies.map((strategy, i) => (
              <div key={i} className="flex flex-col gap-2 rounded-lg border border-border p-4 bg-secondary/10 hover:bg-secondary/20 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{strategy.title}</span>
                  <Badge variant="outline" className={`text-[10px] ${getDifficultyStyles(strategy.difficulty)}`}>
                    {strategy.difficulty}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{strategy.description}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <PiggyBank className="size-3 text-success" />
                  <span className="text-xs font-medium text-success">{strategy.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Summary */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Wallet className="size-4 text-primary" />
            <CardTitle className="text-sm font-medium text-foreground">February 2026 Summary</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/30">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Income</span>
              <span className="text-lg font-bold font-mono text-foreground tabular-nums">{formatCurrency(8800)}</span>
              <span className="text-[10px] text-success">Stable</span>
            </div>
            <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/30">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Expenses</span>
              <span className="text-lg font-bold font-mono text-foreground tabular-nums">{formatCurrency(5900)}</span>
              <div className="flex items-center gap-1">
                <TrendingUp className="size-2.5 text-destructive" />
                <span className="text-[10px] text-destructive">+5.4%</span>
              </div>
            </div>
            <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/30">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Savings</span>
              <span className="text-lg font-bold font-mono text-success tabular-nums">{formatCurrency(2900)}</span>
              <span className="text-[10px] text-muted-foreground">33% rate</span>
            </div>
            <div className="flex flex-col gap-1 p-3 rounded-lg bg-secondary/30">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Net Worth</span>
              <span className="text-lg font-bold font-mono text-primary tabular-nums">{formatCurrency(41500)}</span>
              <div className="flex items-center gap-1">
                <TrendingUp className="size-2.5 text-success" />
                <span className="text-[10px] text-success">+25.8%</span>
              </div>
            </div>
          </div>
          <div className="mt-6 rounded-lg bg-primary/5 p-4 border border-primary/10">
            <div className="flex items-start gap-3">
              <Brain className="mt-0.5 size-5 text-primary shrink-0" />
              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-foreground">AI Bottom Line</span>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  February was a solid month for your finances. Your savings rate of 33% puts you ahead of 78% of users
                  in your income bracket. The key area for improvement remains high-interest credit card debt -- eliminating
                  this would redirect $70+/month from interest payments to wealth building. Your investment portfolio continues
                  to perform well, and maintaining your current contribution rate will put you on track for a net worth of
                  $85,000+ by year-end. Keep up the momentum.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
