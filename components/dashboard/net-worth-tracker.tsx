"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { netWorthData, formatCurrency } from "@/lib/finance-data"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

export function NetWorthTracker() {
  const current = netWorthData[netWorthData.length - 1]

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium text-card-foreground">
          Net Worth Trend
        </CardTitle>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-chart-1" />
            <span className="text-[10px] text-muted-foreground">Assets</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-chart-5" />
            <span className="text-[10px] text-muted-foreground">Liabilities</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-chart-2" />
            <span className="text-[10px] text-muted-foreground">Net Worth</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-card-foreground tracking-tight">
            {formatCurrency(current.netWorth)}
          </span>
          <span className="text-xs text-success font-medium">
            +{formatCurrency(current.netWorth - netWorthData[netWorthData.length - 2].netWorth)} this month
          </span>
        </div>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={netWorthData}>
              <defs>
                <linearGradient id="assets" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="networth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-2)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--chart-2)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="month"
                stroke="var(--muted-foreground)"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload) return null
                  return (
                    <div className="rounded-lg border border-border bg-popover p-3 shadow-lg">
                      <p className="mb-2 text-sm font-medium text-popover-foreground">{label}</p>
                      {payload.map((entry, index) => (
                        <div key={index} className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-2">
                            <div className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
                            <span className="text-xs text-muted-foreground">{entry.name}</span>
                          </div>
                          <span className="text-xs font-medium text-popover-foreground">
                            {formatCurrency(entry.value as number)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )
                }}
              />
              <Area
                type="monotone"
                dataKey="assets"
                name="Assets"
                stroke="var(--chart-1)"
                fill="url(#assets)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="liabilities"
                name="Liabilities"
                stroke="var(--chart-5)"
                fill="none"
                strokeWidth={2}
                strokeDasharray="5 5"
              />
              <Area
                type="monotone"
                dataKey="netWorth"
                name="Net Worth"
                stroke="var(--chart-2)"
                fill="url(#networth)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
