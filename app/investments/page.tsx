"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { investments, formatCurrency, formatCurrencyFull } from "@/lib/finance-data"
import { ArrowUpRight, ArrowDownRight, TrendingUp, PieChart as PieChartIcon, ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"

const totalValue = investments.reduce((s, i) => s + i.value, 0)
const totalCost = investments.reduce((s, i) => s + i.costBasis, 0)
const totalGain = totalValue - totalCost
const gainPercent = ((totalGain / totalCost) * 100).toFixed(1)

const sectorData = (() => {
  const sectors: Record<string, number> = {}
  investments.forEach((inv) => {
    sectors[inv.sector] = (sectors[inv.sector] || 0) + inv.value
  })
  return Object.entries(sectors).map(([name, value]) => ({
    name,
    value,
    percentage: ((value / totalValue) * 100).toFixed(1),
  }))
})()

const colors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--primary)",
  "var(--accent)",
]

const performanceData = investments.map((inv) => ({
  name: inv.ticker,
  gain: inv.value - inv.costBasis,
  gainPercent: Number((((inv.value - inv.costBasis) / inv.costBasis) * 100).toFixed(1)),
}))

type SortKey = "ticker" | "value" | "gain" | "change24h" | "allocation"
type SortDir = "asc" | "desc"

export default function InvestmentsPage() {
  const [sortKey, setSortKey] = useState<SortKey>("value")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const [selectedSector, setSelectedSector] = useState<string | null>(null)

  const sortedInvestments = useMemo(() => {
    let filtered = selectedSector
      ? investments.filter((inv) => inv.sector === selectedSector)
      : [...investments]

    return filtered.sort((a, b) => {
      let aVal: number, bVal: number
      switch (sortKey) {
        case "ticker": return sortDir === "asc" ? a.ticker.localeCompare(b.ticker) : b.ticker.localeCompare(a.ticker)
        case "value": aVal = a.value; bVal = b.value; break
        case "gain": aVal = a.value - a.costBasis; bVal = b.value - b.costBasis; break
        case "change24h": aVal = a.change24h; bVal = b.change24h; break
        case "allocation": aVal = a.allocation; bVal = b.allocation; break
        default: aVal = a.value; bVal = b.value
      }
      return sortDir === "asc" ? aVal - bVal : bVal - aVal
    })
  }, [sortKey, sortDir, selectedSector])

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("desc")
    }
  }

  function SortHeader({ label, sortField }: { label: string; sortField: SortKey }) {
    const isActive = sortKey === sortField
    return (
      <button
        onClick={() => toggleSort(sortField)}
        className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        {label}
        {isActive ? (
          sortDir === "asc" ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />
        ) : (
          <ArrowUpDown className="size-3 opacity-40" />
        )}
      </button>
    )
  }

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">Investment Portfolio</h1>
          <p className="text-sm text-muted-foreground">
            Analyze your portfolio performance and asset allocation
          </p>
        </div>
        {selectedSector && (
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[10px] border-primary/30 text-primary"
            onClick={() => setSelectedSector(null)}
          >
            Filtering: {selectedSector} - Clear
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {[
          { label: "Portfolio Value", value: formatCurrency(totalValue), sub: `+${gainPercent}% total return`, subColor: "text-success", icon: <ArrowUpRight className="size-3 text-success" /> },
          { label: "Total Cost Basis", value: formatCurrency(totalCost), sub: "invested capital", subColor: "text-muted-foreground", icon: null },
          { label: "Unrealized Gain", value: `${totalGain >= 0 ? "+" : ""}${formatCurrency(totalGain)}`, sub: "paper profit/loss", subColor: "text-muted-foreground", icon: null, valueColor: totalGain >= 0 ? "text-success" : "text-destructive" },
          { label: "Holdings", value: String(investments.length), sub: `across ${sectorData.length} sectors`, subColor: "text-muted-foreground", icon: null },
        ].map((stat, i) => (
          <Card key={stat.label} className={`bg-card border-border opacity-0 animate-fade-in-up stagger-${i + 1}`}>
            <CardHeader className="pb-2">
              <CardDescription className="text-[10px]">{stat.label}</CardDescription>
              <CardTitle className={`text-2xl ${(stat as { valueColor?: string }).valueColor || "text-card-foreground"}`}>{stat.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1">
                {stat.icon}
                <p className={`text-xs ${stat.subColor}`}>{stat.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-3">
          <CardHeader>
            <div className="flex items-center gap-2">
              <PieChartIcon className="size-4 text-primary" />
              <CardTitle className="text-sm font-medium text-card-foreground">Sector Allocation</CardTitle>
            </div>
            <CardDescription className="text-[10px]">Click a sector to filter the holdings table</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4 lg:flex-row">
              <div className="h-[220px] w-[220px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sectorData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      dataKey="value"
                      strokeWidth={2}
                      stroke="var(--card)"
                      style={{ cursor: "pointer" }}
                      onClick={(_, index) => {
                        const sector = sectorData[index].name
                        setSelectedSector((prev) => (prev === sector ? null : sector))
                      }}
                    >
                      {sectorData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={colors[index % colors.length]}
                          opacity={selectedSector === null || selectedSector === entry.name ? 1 : 0.3}
                          className="transition-opacity duration-200"
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.[0]) return null
                        const d = payload[0].payload
                        return (
                          <div className="rounded-lg border border-border bg-popover p-2 shadow-xl">
                            <p className="text-xs font-semibold text-popover-foreground">{d.name}</p>
                            <p className="text-xs text-muted-foreground">{formatCurrency(d.value)} ({d.percentage}%)</p>
                          </div>
                        )
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-1 flex-col gap-2 w-full">
                {sectorData.map((sector, i) => (
                  <button
                    key={sector.name}
                    onClick={() => setSelectedSector((prev) => (prev === sector.name ? null : sector.name))}
                    className={`flex items-center justify-between rounded-md px-2.5 py-1.5 transition-all ${
                      selectedSector === sector.name ? "bg-primary/10 ring-1 ring-primary/30" : "hover:bg-secondary/30"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="size-2.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
                      <span className="text-xs text-muted-foreground">{sector.name}</span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-card-foreground">{sector.percentage}%</span>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-4">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-primary" />
              <CardTitle className="text-sm font-medium text-card-foreground">Performance by Holding</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={45} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.[0]) return null
                      const d = payload[0].payload
                      return (
                        <div className="rounded-lg border border-border bg-popover p-2 shadow-xl">
                          <p className="text-xs font-semibold text-popover-foreground">{d.name}</p>
                          <p className="text-xs text-muted-foreground">{formatCurrency(d.gain)} ({d.gainPercent}%)</p>
                        </div>
                      )
                    }}
                  />
                  <Bar dataKey="gain" radius={[0, 4, 4, 0]} maxBarSize={24} animationDuration={800}>
                    {performanceData.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={entry.gain >= 0 ? "var(--chart-2)" : "var(--destructive)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-5">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-medium text-card-foreground">
              {selectedSector ? `${selectedSector} Holdings` : "All Holdings"}
            </CardTitle>
            <CardDescription className="text-[10px]">Click column headers to sort</CardDescription>
          </div>
          <Badge variant="secondary" className="text-[10px] font-mono">
            {sortedInvestments.length} {sortedInvestments.length === 1 ? "holding" : "holdings"}
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-3 text-left"><SortHeader label="Asset" sortField="ticker" /></th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">Shares</th>
                  <th className="px-6 py-3 text-right"><SortHeader label="Value" sortField="value" /></th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground">Cost Basis</th>
                  <th className="px-6 py-3 text-right"><SortHeader label="Gain/Loss" sortField="gain" /></th>
                  <th className="px-6 py-3 text-right"><SortHeader label="24h" sortField="change24h" /></th>
                  <th className="px-6 py-3 text-right"><SortHeader label="Allocation" sortField="allocation" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sortedInvestments.map((inv) => {
                  const gain = inv.value - inv.costBasis
                  const gainPct = ((gain / inv.costBasis) * 100).toFixed(1)
                  return (
                    <tr key={inv.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-6 py-3">
                        <div className="flex flex-col">
                          <span className="font-semibold text-card-foreground">{inv.ticker}</span>
                          <span className="text-[10px] text-muted-foreground">{inv.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-right font-mono text-xs text-card-foreground tabular-nums">{inv.shares}</td>
                      <td className="px-6 py-3 text-right font-mono text-xs font-medium text-card-foreground tabular-nums">{formatCurrencyFull(inv.value)}</td>
                      <td className="px-6 py-3 text-right font-mono text-xs text-muted-foreground tabular-nums">{formatCurrencyFull(inv.costBasis)}</td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {gain >= 0 ? <ArrowUpRight className="size-3 text-success" /> : <ArrowDownRight className="size-3 text-destructive" />}
                          <span className={`font-mono text-xs tabular-nums ${gain >= 0 ? "text-success" : "text-destructive"}`}>
                            {gain >= 0 ? "+" : ""}{formatCurrency(gain)} ({gainPct}%)
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <Badge variant={inv.change24h >= 0 ? "secondary" : "destructive"} className="text-[10px] font-mono tabular-nums">
                          {inv.change24h >= 0 ? "+" : ""}{inv.change24h}%
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="h-1.5 w-12 rounded-full bg-secondary overflow-hidden">
                            <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${inv.allocation * 2.5}%` }} />
                          </div>
                          <span className="font-mono text-xs text-muted-foreground w-10 text-right tabular-nums">{inv.allocation}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
