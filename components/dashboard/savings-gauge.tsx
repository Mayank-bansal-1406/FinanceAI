"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/finance-data"
import { useFinance } from "@/lib/finance-context"

const target = 35

export function SavingsGauge() {
  const { savingsRate, currentMonthSavings, currentMonthIncome } = useFinance()
  const monthlyIncome = currentMonthIncome
  const monthlySavings = currentMonthSavings
  const rate = Math.max(0, Math.min(100, savingsRate))
  const radius = 60
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (rate / 100) * circumference
  const targetOffset = circumference - (target / 100) * circumference

  return (
    <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-5">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-card-foreground">
          Savings Rate
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="relative flex items-center justify-center">
          <svg className="size-36 -rotate-90" viewBox="0 0 140 140">
            <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--secondary)" strokeWidth="10" />
            <circle
              cx="70" cy="70" r={radius} fill="none"
              stroke="var(--primary)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000 ease-out"
            />
            <circle
              cx="70" cy="70" r={radius} fill="none"
              stroke="var(--muted-foreground)"
              strokeWidth="1"
              strokeDasharray="4 4"
              strokeDashoffset={targetOffset}
              opacity={0.3}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-3xl font-bold text-card-foreground font-mono">{rate}%</span>
            <span className="text-[10px] text-muted-foreground">of income</span>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Monthly Savings</span>
            <span className="text-xs font-mono font-semibold text-success">{formatCurrency(monthlySavings)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Target Rate</span>
            <span className="text-xs font-mono text-muted-foreground">{target}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Gap to Target</span>
            <span className="text-xs font-mono text-warning">
              {formatCurrency(Math.max(0, Math.round((target - rate) / 100 * monthlyIncome)))}/mo
            </span>
          </div>
        </div>
        <div className="w-full rounded-lg bg-primary/5 border border-primary/10 p-2.5">
          <p className="text-[11px] text-muted-foreground leading-relaxed text-center">
            You are <span className="font-semibold text-primary">{Math.max(0, target - rate)}%</span> away from your target.
            Save <span className="font-semibold text-primary">{formatCurrency(Math.max(0, Math.round((target - rate) / 100 * monthlyIncome)))}</span> more per month to reach it.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
