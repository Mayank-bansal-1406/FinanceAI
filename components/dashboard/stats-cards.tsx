"use client"

import { useEffect, useState, useRef } from "react"
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Wallet,
  PiggyBank,
  CreditCard,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency, monthlyData } from "@/lib/finance-data"
import { useFinance } from "@/lib/finance-context"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

function useAnimatedNumber(target: number, duration = 800) {
  const [current, setCurrent] = useState(0)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    const start = performance.now()
    const from = 0

    function animate(now: number) {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCurrent(Math.round(from + (target - from) * eased))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      }
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration])

  return current
}

function MiniSparkline({ data, color, height = 32 }: { data: number[]; color: string; height?: number }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const w = 80
  const h = height
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((v - min) / range) * (h - 4) - 2
    return `${x},${y}`
  }).join(" ")

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={(data.length - 1) / (data.length - 1) * w}
        cy={h - ((data[data.length - 1] - min) / range) * (h - 4) - 2}
        r="2.5"
        fill={color}
      />
    </svg>
  )
}

const stats = [
  {
    title: "Total Income",
    value: 8800,
    change: "+3.5%",
    trend: "up" as const,
    icon: Wallet,
    description: "vs last month",
    sparkData: monthlyData.map((d) => d.income),
    color: "var(--chart-1)",
    tooltip: "Combined salary + freelance income for February 2026",
    key: "income" as const,
  },
  {
    title: "Total Expenses",
    value: 5900,
    change: "+5.4%",
    trend: "up" as const,
    icon: CreditCard,
    description: "vs last month",
    sparkData: monthlyData.map((d) => d.expenses),
    color: "var(--chart-5)",
    tooltip: "All expenses across 10 categories this month",
    key: "expenses" as const,
  },
  {
    title: "Net Savings",
    value: 2900,
    change: "-9.4%",
    trend: "down" as const,
    icon: PiggyBank,
    description: "vs last month",
    sparkData: monthlyData.map((d) => d.savings),
    color: "var(--chart-2)",
    tooltip: "Income minus expenses - your savings this month",
    key: "savings" as const,
  },
  {
    title: "Net Worth",
    value: 41500,
    change: "+25.8%",
    trend: "up" as const,
    icon: TrendingUp,
    description: "vs last month",
    sparkData: [7000, 11000, 19000, 25000, 24500, 33000, 41500],
    color: "var(--primary)",
    tooltip: "Total assets minus total liabilities",
    key: "networth" as const,
  },
]

export function StatsCards() {
  const { currentMonthIncome, currentMonthExpenses, currentMonthSavings } = useFinance()

  const dynamicValues: Record<string, number> = {
    income: currentMonthIncome,
    expenses: currentMonthExpenses,
    savings: currentMonthSavings,
    networth: 41500,
  }

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => {
          const liveValue = dynamicValues[stat.key] ?? stat.value
          const animatedValue = useAnimatedNumber(liveValue, 800 + i * 100)
          return (
            <Tooltip key={stat.title}>
              <TooltipTrigger asChild>
                <Card className={`bg-card border-border opacity-0 animate-fade-in-up stagger-${i + 1} cursor-default group hover:border-primary/30 transition-all duration-300`}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xs font-medium text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <div className="flex size-8 items-center justify-center rounded-lg bg-secondary/50 group-hover:bg-primary/10 transition-colors">
                      <stat.icon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-2xl font-bold text-card-foreground tracking-tight font-mono tabular-nums">
                          {formatCurrency(animatedValue)}
                        </div>
                        <div className="flex items-center gap-1 pt-1">
                          {stat.trend === "up" ? (
                            <ArrowUpRight className={`size-3 ${stat.title === "Total Expenses" ? "text-destructive" : "text-success"}`} />
                          ) : (
                            <ArrowDownRight className="size-3 text-destructive" />
                          )}
                          <span className={`text-xs font-medium font-mono ${
                            stat.trend === "up" && stat.title !== "Total Expenses"
                              ? "text-success"
                              : "text-destructive"
                          }`}>
                            {stat.change}
                          </span>
                          <span className="text-[10px] text-muted-foreground">{stat.description}</span>
                        </div>
                      </div>
                      <div className="opacity-60 group-hover:opacity-100 transition-opacity">
                        <MiniSparkline data={stat.sparkData} color={stat.color} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="bg-popover text-popover-foreground border-border max-w-[200px]">
                <p className="text-xs">{stat.tooltip}</p>
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </TooltipProvider>
  )
}
