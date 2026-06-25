"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { debts, formatCurrency, formatCurrencyFull, calculateDebtPayoff } from "@/lib/finance-data"
import { Landmark, TrendingDown, Calendar, DollarSign, ArrowRight, Info, Zap, Snowflake } from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts"

const debtTypeLabels: Record<string, string> = {
  credit_card: "Credit Card",
  student_loan: "Student Loan",
  mortgage: "Mortgage",
  auto_loan: "Auto Loan",
  personal: "Personal Loan",
}

const debtColors: Record<string, string> = {
  credit_card: "var(--chart-5)",
  student_loan: "var(--chart-1)",
  mortgage: "var(--chart-3)",
  auto_loan: "var(--chart-4)",
  personal: "var(--chart-2)",
}

type Strategy = "avalanche" | "snowball"

export default function DebtPlannerPage() {
  const [extraPayment, setExtraPayment] = useState(200)
  const [strategy, setStrategy] = useState<Strategy>("avalanche")
  const totalDebt = debts.reduce((s, d) => s + d.balance, 0)
  const totalMinPayment = debts.reduce((s, d) => s + d.minimumPayment, 0)
  const avgRate = debts.reduce((s, d) => s + d.interestRate * d.balance, 0) / totalDebt

  // Sort debts by strategy
  const sortedDebts = useMemo(() => {
    return [...debts].sort((a, b) => {
      if (strategy === "avalanche") return b.interestRate - a.interestRate
      return a.balance - b.balance
    })
  }, [strategy])

  const projections = useMemo(() => {
    const priorityDebtId = sortedDebts[0].id
    return debts.map((debt) => {
      const minResult = calculateDebtPayoff(debt.balance, debt.interestRate, debt.minimumPayment)
      const extraResult = calculateDebtPayoff(
        debt.balance,
        debt.interestRate,
        debt.minimumPayment + (debt.id === priorityDebtId ? extraPayment : 0)
      )
      return { debt, minResult, extraResult }
    })
  }, [extraPayment, sortedDebts])

  const maxMonthsMin = Math.max(...projections.map((p) => p.minResult.months))
  const maxMonthsExtra = Math.max(...projections.map((p) => p.extraResult.months))
  const totalInterestMin = projections.reduce((s, p) => s + p.minResult.totalInterest, 0)
  const totalInterestExtra = projections.reduce((s, p) => s + p.extraResult.totalInterest, 0)
  const interestSaved = totalInterestMin - totalInterestExtra
  const monthsSaved = maxMonthsMin - maxMonthsExtra

  const chartData = useMemo(() => {
    const months = Math.max(...projections.map((p) => p.extraResult.months), 60)
    const step = Math.max(1, Math.floor(months / 30))
    const data: { month: number; [key: string]: number }[] = []

    for (let m = 0; m <= months; m += step) {
      const point: { month: number; [key: string]: number } = { month: m }
      projections.forEach((p) => {
        const entry = p.extraResult.schedule[m - 1]
        point[p.debt.name] = entry ? Math.round(entry.balance) : m === 0 ? p.debt.balance : 0
      })
      data.push(point)
    }
    return data
  }, [projections])

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">Debt Repayment Planner</h1>
          <p className="text-sm text-muted-foreground">
            Optimize your debt payoff strategy with AI-driven projections
          </p>
        </div>
        <Tabs value={strategy} onValueChange={(v) => setStrategy(v as Strategy)}>
          <TabsList className="h-8 bg-secondary/50">
            <TabsTrigger value="avalanche" className="text-[10px] h-6 px-3 gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Zap className="size-3" />
              Avalanche
            </TabsTrigger>
            <TabsTrigger value="snowball" className="text-[10px] h-6 px-3 gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Snowflake className="size-3" />
              Snowball
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 flex items-start gap-2.5">
        <Info className="mt-0.5 size-4 text-primary shrink-0" />
        <div className="text-xs text-muted-foreground leading-relaxed">
          {strategy === "avalanche" ? (
            <><span className="font-semibold text-card-foreground">Avalanche Method:</span> Pays highest interest rate first. Saves the most money in total interest paid. Extra payment directed to <span className="font-semibold text-primary">{sortedDebts[0].name}</span> ({sortedDebts[0].interestRate}% APR).</>
          ) : (
            <><span className="font-semibold text-card-foreground">Snowball Method:</span> Pays smallest balance first for quick psychological wins. Extra payment directed to <span className="font-semibold text-primary">{sortedDebts[0].name}</span> ({formatCurrency(sortedDebts[0].balance)} balance).</>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Debt", value: formatCurrency(totalDebt), sub: `${debts.length} accounts`, color: "text-destructive" },
          { label: "Min Monthly", value: formatCurrency(totalMinPayment), sub: "combined minimum", color: "text-card-foreground" },
          { label: "Avg Interest", value: `${avgRate.toFixed(1)}%`, sub: "weighted average", color: "text-warning" },
          { label: "Interest Saved", value: formatCurrency(interestSaved), sub: `${monthsSaved} months faster`, color: "text-success" },
        ].map((stat, i) => (
          <Card key={stat.label} className={`bg-card border-border opacity-0 animate-fade-in-up stagger-${i + 1}`}>
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px]">{stat.label}</CardDescription>
              <CardTitle className={`text-2xl font-mono ${stat.color}`}>{stat.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-3">
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="size-4 text-primary" />
            <CardTitle className="text-sm font-medium text-card-foreground">Extra Monthly Payment</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Directed to <span className="font-semibold text-primary">{sortedDebts[0].name}</span> via {strategy} method
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Extra payment per month</span>
              <span className="text-xl font-bold text-primary font-mono tabular-nums">{formatCurrency(extraPayment)}</span>
            </div>
            <Slider
              value={[extraPayment]}
              onValueChange={(v) => setExtraPayment(v[0])}
              min={0}
              max={1000}
              step={25}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
              <span>$0</span>
              <span>$250</span>
              <span>$500</span>
              <span>$750</span>
              <span>$1,000</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-4">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-card-foreground">Projected Payoff Timeline</CardTitle>
          <CardDescription className="text-xs">Balance reduction over time with {strategy} strategy</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  {debts.map((debt) => (
                    <linearGradient key={debt.id} id={`grad-${debt.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={debtColors[debt.type]} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={debtColors[debt.type]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} label={{ value: "Months", position: "insideBottom", offset: -5, fill: "var(--muted-foreground)", fontSize: 10 }} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload) return null
                    return (
                      <div className="rounded-lg border border-border bg-popover p-3 shadow-xl">
                        <p className="text-sm font-semibold text-popover-foreground mb-1">Month {label}</p>
                        {payload.map((entry, i) => (
                          <div key={i} className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <div className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
                              <span className="text-xs text-muted-foreground">{entry.name}</span>
                            </div>
                            <span className="text-xs font-mono font-semibold text-popover-foreground tabular-nums">{formatCurrency(entry.value as number)}</span>
                          </div>
                        ))}
                      </div>
                    )
                  }}
                />
                <Legend formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>} />
                {debts.map((debt) => (
                  <Area
                    key={debt.id}
                    type="monotone"
                    dataKey={debt.name}
                    name={debt.name}
                    stroke={debtColors[debt.type]}
                    fill={`url(#grad-${debt.id})`}
                    strokeWidth={2}
                    stackId="1"
                    animationDuration={800}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projections
          .sort((a, b) => {
            if (strategy === "avalanche") return b.debt.interestRate - a.debt.interestRate
            return a.debt.balance - b.debt.balance
          })
          .map((p, i) => {
            const gain = p.minResult.totalInterest - p.extraResult.totalInterest
            const isPriority = p.debt.id === sortedDebts[0].id
            return (
              <Card key={p.debt.id} className={`bg-card border-border transition-all ${isPriority ? "ring-1 ring-primary/40" : ""} opacity-0 animate-fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex size-8 items-center justify-center rounded-lg" style={{ backgroundColor: `color-mix(in srgb, ${debtColors[p.debt.type]} 20%, transparent)` }}>
                        <Landmark className="size-4" style={{ color: debtColors[p.debt.type] }} />
                      </div>
                      <div>
                        <CardTitle className="text-sm text-card-foreground">{p.debt.name}</CardTitle>
                        <CardDescription className="text-[10px]">{debtTypeLabels[p.debt.type]}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isPriority && (
                        <Badge className="text-[9px] bg-primary/20 text-primary border-primary/30 gap-1">
                          <ArrowRight className="size-2.5" />
                          Priority
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-[10px] font-mono border-border">{p.debt.interestRate}% APR</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Balance</span>
                      <span className="text-sm font-mono font-semibold text-card-foreground tabular-nums">{formatCurrencyFull(p.debt.balance)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Min Payment</span>
                      <span className="text-sm font-mono text-muted-foreground tabular-nums">{formatCurrencyFull(p.debt.minimumPayment)}/mo</span>
                    </div>
                    {isPriority && extraPayment > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-primary font-medium">+ Extra Payment</span>
                        <span className="text-sm font-mono font-semibold text-primary tabular-nums">+{formatCurrency(extraPayment)}/mo</span>
                      </div>
                    )}
                    <div className="h-px bg-border" />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Min payoff</span>
                      </div>
                      <span className="text-xs font-mono text-muted-foreground tabular-nums">{p.minResult.months} months</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <TrendingDown className="size-3 text-success" />
                        <span className="text-xs text-success font-medium">With extra</span>
                      </div>
                      <span className="text-xs font-mono font-semibold text-success tabular-nums">{p.extraResult.months} months</span>
                    </div>
                    {gain > 0 && (
                      <div className="rounded-md bg-success/10 px-3 py-2 mt-1">
                        <p className="text-[11px] text-success text-center font-medium">
                          Save {formatCurrency(gain)} in interest, {p.minResult.months - p.extraResult.months} months faster
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
      </div>
    </main>
  )
}
