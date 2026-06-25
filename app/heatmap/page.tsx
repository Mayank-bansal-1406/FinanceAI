"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { heatmapData, formatCurrency } from "@/lib/finance-data"
import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Flame, Calendar, BarChart3 } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Cell,
} from "recharts"

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const categories = ["Housing", "Food", "Transport", "Shopping", "Entertainment", "Utilities", "Other"]

function getColor(amount: number, max: number): string {
  if (amount === 0) return "oklch(0.20 0.008 260 / 0.3)"
  const ratio = amount / max
  const lightness = 0.72 - ratio * 0.25
  const chroma = 0.05 + ratio * 0.12
  return `oklch(${lightness} ${chroma} 190)`
}

export default function HeatmapPage() {
  const [selectedCell, setSelectedCell] = useState<{ day: string; category: string } | null>(null)
  const [chartView, setChartView] = useState<"day" | "category">("day")
  const maxAmount = useMemo(() => Math.max(...heatmapData.map((d) => d.amount)), [])

  const dayTotals = useMemo(() => {
    return days.map((day) => ({
      day,
      total: heatmapData.filter((d) => d.day === day).reduce((s, d) => s + d.amount, 0),
    }))
  }, [])

  const catTotals = useMemo(() => {
    return categories.map((cat) => ({
      category: cat,
      total: heatmapData.filter((d) => d.category === cat).reduce((s, d) => s + d.amount, 0),
    }))
  }, [])

  const peakDay = dayTotals.reduce((max, d) => (d.total > max.total ? d : max), dayTotals[0])
  const topCategory = catTotals.reduce((max, c) => (c.total > max.total ? c : max), catTotals[0])
  const totalSpend = heatmapData.reduce((s, d) => s + d.amount, 0)

  const barData = chartView === "day"
    ? dayTotals.map((d) => ({ name: d.day, value: d.total }))
    : catTotals.map((c) => ({ name: c.category, value: c.total }))

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">Spending Heatmap</h1>
          <p className="text-sm text-muted-foreground">
            Visualize spending patterns across days and categories
          </p>
        </div>
        <Badge variant="outline" className="hidden sm:flex text-[10px] gap-1.5 border-primary/30 text-primary">
          <Flame className="size-3" />
          Week of Feb 17-23
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Weekly Spend", value: formatCurrency(totalSpend), sub: `${categories.length} categories`, color: "text-card-foreground" },
          { label: "Peak Spending Day", value: peakDay.day, sub: formatCurrency(peakDay.total), color: "text-destructive" },
          { label: "Top Category", value: topCategory.category, sub: formatCurrency(topCategory.total), color: "text-primary" },
          { label: "Daily Average", value: formatCurrency(Math.round(totalSpend / 7)), sub: "per day", color: "text-card-foreground" },
        ].map((stat, i) => (
          <Card key={stat.label} className={`bg-card border-border opacity-0 animate-fade-in-up stagger-${i + 1}`}>
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px]">{stat.label}</CardDescription>
              <CardTitle className={`text-xl ${stat.color}`}>{stat.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-3">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium text-card-foreground">
                Spending Intensity Map
              </CardTitle>
              <CardDescription className="text-xs">
                Click cells to highlight. Darker = higher spending.
              </CardDescription>
            </div>
            {selectedCell && (
              <Badge variant="secondary" className="text-[10px] font-mono gap-1">
                {selectedCell.day} / {selectedCell.category}:{" "}
                {formatCurrency(heatmapData.find((d) => d.day === selectedCell.day && d.category === selectedCell.category)?.amount ?? 0)}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <TooltipProvider>
            <div className="overflow-x-auto">
              <div className="min-w-[640px]">
                <div className="grid grid-cols-8 gap-2 mb-2">
                  <div />
                  {categories.map((cat) => (
                    <div key={cat} className="text-center text-[10px] text-muted-foreground font-medium truncate">
                      {cat}
                    </div>
                  ))}
                </div>

                {days.map((day, di) => (
                  <div key={day} className={`grid grid-cols-8 gap-2 mb-2 opacity-0 animate-fade-in-up stagger-${Math.min(di + 1, 6)}`}>
                    <div className="flex items-center text-xs text-muted-foreground font-medium">
                      {day}
                    </div>
                    {categories.map((cat) => {
                      const cell = heatmapData.find((d) => d.day === day && d.category === cat)
                      const amount = cell?.amount ?? 0
                      const isSelected = selectedCell?.day === day && selectedCell?.category === cat
                      const isRowSelected = selectedCell?.day === day
                      const isColSelected = selectedCell?.category === cat

                      return (
                        <Tooltip key={`${day}-${cat}`}>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => setSelectedCell(isSelected ? null : { day, category: cat })}
                              className={`relative flex items-center justify-center rounded-lg h-14 transition-all duration-200 cursor-pointer
                                ${isSelected ? "ring-2 ring-primary scale-105 z-10" : ""}
                                ${!isSelected && (isRowSelected || isColSelected) ? "ring-1 ring-primary/30" : ""}
                                hover:scale-105 hover:z-10
                              `}
                              style={{ backgroundColor: getColor(amount, maxAmount) }}
                            >
                              <span className={`text-[10px] font-mono font-medium transition-opacity ${
                                amount > 0 ? "text-foreground/90" : "text-muted-foreground/40"
                              }`}>
                                {amount > 0 ? `$${amount}` : "-"}
                              </span>
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="bg-popover border-border text-popover-foreground">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-xs font-semibold">{day} - {cat}</span>
                              <span className="text-xs text-muted-foreground">{formatCurrency(amount)}</span>
                              <span className="text-[10px] text-muted-foreground">
                                {amount === 0 ? "No spending" : `${((amount / totalSpend) * 100).toFixed(1)}% of weekly total`}
                              </span>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      )
                    })}
                  </div>
                ))}

                <div className="grid grid-cols-8 gap-2 mt-4 pt-3 border-t border-border">
                  <div className="flex items-center text-xs text-muted-foreground font-semibold">Total</div>
                  {catTotals.map((ct) => (
                    <div key={ct.category} className="flex items-center justify-center">
                      <span className="text-[10px] font-mono font-semibold text-primary">{formatCurrency(ct.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TooltipProvider>

          <div className="mt-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-muted-foreground font-medium">Intensity:</span>
              <div className="flex items-center gap-1">
                {[0, 0.2, 0.4, 0.6, 0.8, 1].map((ratio) => (
                  <div
                    key={ratio}
                    className="size-4 rounded-sm"
                    style={{ backgroundColor: ratio === 0 ? "oklch(0.20 0.008 260 / 0.3)" : getColor(ratio * maxAmount, maxAmount) }}
                  />
                ))}
              </div>
              <span className="text-[10px] text-muted-foreground">Low to High</span>
            </div>
            {selectedCell && (
              <button
                onClick={() => setSelectedCell(null)}
                className="text-[10px] text-primary hover:underline"
              >
                Clear selection
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-4">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" />
            <CardTitle className="text-sm font-medium text-card-foreground">
              Spending Distribution
            </CardTitle>
          </div>
          <Tabs value={chartView} onValueChange={(v) => setChartView(v as "day" | "category")}>
            <TabsList className="h-7 bg-secondary/50">
              <TabsTrigger value="day" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Calendar className="mr-1 size-3" />By Day
              </TabsTrigger>
              <TabsTrigger value="category" className="text-[10px] h-5 px-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <BarChart3 className="mr-1 size-3" />By Category
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={75} />
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null
                    const d = payload[0].payload
                    return (
                      <div className="rounded-lg border border-border bg-popover p-2 shadow-lg">
                        <p className="text-xs font-semibold text-popover-foreground">{d.name}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(d.value)} ({((d.value / totalSpend) * 100).toFixed(1)}%)</p>
                      </div>
                    )
                  }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={28} animationDuration={800}>
                  {barData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={entry.value === Math.max(...barData.map((d) => d.value)) ? "var(--primary)" : "var(--chart-1)"}
                      opacity={0.7 + (entry.value / Math.max(...barData.map((d) => d.value))) * 0.3}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
