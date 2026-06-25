"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/finance-data"
import { useFinance } from "@/lib/finance-context"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Sector } from "recharts"

const RADIAN = Math.PI / 180

function renderActiveShape(props: Record<string, unknown>) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent } = props as {
    cx: number; cy: number; innerRadius: number; outerRadius: number; startAngle: number; endAngle: number; fill: string; payload: { name: string; value: number }; percent: number
  }

  return (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" fill="var(--card-foreground)" className="text-sm font-semibold">
        {payload.name}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="var(--muted-foreground)" className="text-[11px]">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={(outerRadius as number) + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={(outerRadius as number) + 8}
        outerRadius={(outerRadius as number) + 12}
        fill={fill}
      />
    </g>
  )
}

export function CategoryBreakdown() {
  const { categoryBreakdown } = useFinance()
  const [activeIndex, setActiveIndex] = useState(0)
  const total = categoryBreakdown.reduce((s, c) => s + c.value, 0)

  return (
    <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-4">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-card-foreground">
          Spending by Category
        </CardTitle>
        <p className="text-[10px] text-muted-foreground font-mono">Total: {formatCurrency(total)}</p>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-4">
          <div className="h-[200px] w-[200px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  dataKey="value"
                  strokeWidth={2}
                  stroke="var(--card)"
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                >
                  {categoryBreakdown.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={entry.color}
                      opacity={activeIndex === index ? 1 : 0.6}
                      className="transition-opacity duration-200"
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-1.5 w-full">
            {categoryBreakdown.slice(0, 6).map((cat, i) => (
              <button
                key={cat.name}
                className={`flex items-center justify-between rounded-md px-2 py-1 transition-all duration-200 ${
                  activeIndex === i ? "bg-secondary/80" : "hover:bg-secondary/30"
                }`}
                onMouseEnter={() => setActiveIndex(i)}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="size-2 rounded-full transition-transform duration-200"
                    style={{
                      backgroundColor: cat.color,
                      transform: activeIndex === i ? "scale(1.5)" : "scale(1)",
                    }}
                  />
                  <span className="text-xs text-muted-foreground">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1 w-12 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${cat.percentage * 3}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-mono font-medium text-card-foreground w-10 text-right">
                    {formatCurrency(cat.value)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
