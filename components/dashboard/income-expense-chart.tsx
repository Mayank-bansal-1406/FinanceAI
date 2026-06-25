"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { monthlyData, forecastData, formatCurrency } from "@/lib/finance-data"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts"

const allData = [...monthlyData, ...forecastData]

export function IncomeExpenseChart() {
  const [view, setView] = useState<"bar" | "area">("bar")
  const [range, setRange] = useState<"actual" | "forecast">("actual")

  const data = range === "actual" ? monthlyData : allData

  return (
    <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-3">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium text-card-foreground">
          Income vs Expenses
        </CardTitle>
        <div className="flex items-center gap-2">
          <Tabs value={range} onValueChange={(v) => setRange(v as "actual" | "forecast")}>
            <TabsList className="h-7 bg-secondary/50">
              <TabsTrigger value="actual" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Actual</TabsTrigger>
              <TabsTrigger value="forecast" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">+ Forecast</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs value={view} onValueChange={(v) => setView(v as "bar" | "area")}>
            <TabsList className="h-7 bg-secondary/50">
              <TabsTrigger value="bar" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Bar</TabsTrigger>
              <TabsTrigger value="area" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Area</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            {view === "bar" ? (
              <BarChart data={data} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>} />
                <Bar dataKey="income" name="Income" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={36} animationDuration={800} />
                <Bar dataKey="expenses" name="Expenses" fill="var(--chart-5)" radius={[4, 4, 0, 0]} maxBarSize={36} opacity={0.8} animationDuration={800} />
                <Bar dataKey="savings" name="Savings" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={36} opacity={0.6} animationDuration={800} />
              </BarChart>
            ) : (
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-5)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--chart-5)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>} />
                <Area type="monotone" dataKey="income" name="Income" stroke="var(--chart-1)" fill="url(#incomeGrad)" strokeWidth={2} animationDuration={800} />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="var(--chart-5)" fill="url(#expenseGrad)" strokeWidth={2} animationDuration={800} />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload) return null
  return (
    <div className="rounded-lg border border-border bg-popover p-3 shadow-xl">
      <p className="mb-2 text-sm font-semibold text-popover-foreground">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-xs text-muted-foreground">{entry.name}</span>
          </div>
          <span className="text-xs font-mono font-semibold text-popover-foreground">
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
      {payload.length >= 2 && (
        <div className="mt-2 border-t border-border pt-2 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">Savings Rate</span>
          <span className="text-[10px] font-mono font-semibold text-primary">
            {((1 - (payload[1]?.value || 0) / (payload[0]?.value || 1)) * 100).toFixed(0)}%
          </span>
        </div>
      )}
    </div>
  )
}
