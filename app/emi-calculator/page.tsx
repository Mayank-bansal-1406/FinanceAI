"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { calculateEMI, formatCurrency, formatCurrencyFull } from "@/lib/finance-data"
import { Calculator, DollarSign, Clock, Percent, RotateCcw, Home, Car, GraduationCap, CreditCard, ArrowLeftRight, ArrowDown, ArrowUp } from "lucide-react"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts"

type LoanPreset = {
  name: string
  icon: typeof Home
  principal: number
  rate: number
  tenure: number
}

const presets: LoanPreset[] = [
  { name: "Home Loan", icon: Home, principal: 350000, rate: 6.5, tenure: 360 },
  { name: "Auto Loan", icon: Car, principal: 35000, rate: 5.5, tenure: 60 },
  { name: "Student Loan", icon: GraduationCap, principal: 50000, rate: 5.0, tenure: 120 },
  { name: "Personal Loan", icon: CreditCard, principal: 15000, rate: 10.5, tenure: 36 },
]

function useLoanCalc(principal: number, rate: number, tenure: number) {
  const emi = useMemo(() => calculateEMI(principal, rate, tenure), [principal, rate, tenure])
  const totalPayment = emi * tenure
  const totalInterest = totalPayment - principal
  const interestRatio = totalInterest / principal

  const chartData = useMemo(() => {
    const monthlyRate = rate / 100 / 12
    let balance = principal
    const points: { month: number; balance: number; paid: number }[] = [{ month: 0, balance: principal, paid: 0 }]
    for (let m = 1; m <= tenure; m++) {
      const interest = balance * monthlyRate
      const principalPart = emi - interest
      balance = Math.max(0, balance - principalPart)
      if (m % Math.max(1, Math.floor(tenure / 24)) === 0 || m === tenure) {
        points.push({ month: m, balance: Math.round(balance), paid: Math.round(principal - balance) })
      }
    }
    return points
  }, [principal, rate, tenure, emi])

  const pieData = [
    { name: "Principal", value: principal, color: "var(--chart-1)" },
    { name: "Interest", value: Math.round(totalInterest), color: "var(--chart-5)" },
  ]

  return { emi, totalPayment, totalInterest, interestRatio, chartData, pieData }
}

function LoanInput({ label, icon, value, onChange, min, max, step, suffix, sliderMin, sliderMax, sliderStep }: {
  label: string; icon: React.ReactNode; value: number; onChange: (v: number) => void;
  min?: number; max?: number; step?: number; suffix?: string; sliderMin: number; sliderMax: number; sliderStep: number;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground flex items-center gap-1.5">{icon}{label}</Label>
        <span className="text-sm font-mono font-bold text-primary tabular-nums">
          {suffix === "%" ? `${value}%` : suffix === "mo" ? `${value} mo (${(value / 12).toFixed(1)} yr)` : formatCurrency(value)}
        </span>
      </div>
      <Input
        type="number"
        value={value}
        onChange={(e) => onChange(Math.max(min ?? 0, Math.min(max ?? Infinity, Number(e.target.value))))}
        step={step}
        className="font-mono bg-secondary/30 border-border text-foreground"
      />
      <Slider value={[value]} onValueChange={(v) => onChange(v[0])} min={sliderMin} max={sliderMax} step={sliderStep} />
      <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
        <span>{suffix === "%" ? `${sliderMin}%` : suffix === "mo" ? `${sliderMin} mo` : `$${(sliderMin / 1000).toFixed(0)}K`}</span>
        <span>{suffix === "%" ? `${sliderMax}%` : suffix === "mo" ? `${(sliderMax / 12).toFixed(0)} yr` : `$${(sliderMax / 1000000).toFixed(0)}M`}</span>
      </div>
    </div>
  )
}

export default function EMICalculatorPage() {
  const [principal, setPrincipal] = useState(500000)
  const [rate, setRate] = useState(8.5)
  const [tenure, setTenure] = useState(60)
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const [compareMode, setCompareMode] = useState(false)
  const [principal2, setPrincipal2] = useState(500000)
  const [rate2, setRate2] = useState(7.0)
  const [tenure2, setTenure2] = useState(48)

  const loan1 = useLoanCalc(principal, rate, tenure)
  const loan2 = useLoanCalc(principal2, rate2, tenure2)

  function applyPreset(preset: LoanPreset) {
    setPrincipal(preset.principal)
    setRate(preset.rate)
    setTenure(preset.tenure)
    setActivePreset(preset.name)
  }

  function resetDefaults() {
    setPrincipal(500000); setRate(8.5); setTenure(60); setActivePreset(null)
  }

  const emiDiff = loan1.emi - loan2.emi
  const interestDiff = loan1.totalInterest - loan2.totalInterest

  return (
    <main className="flex flex-col gap-6 p-4 md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">EMI Calculator</h1>
          <p className="text-sm text-muted-foreground">Calculate your Equated Monthly Installment for any loan</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-1.5">
            <ArrowLeftRight className="size-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Compare</span>
            <Switch checked={compareMode} onCheckedChange={setCompareMode} />
          </div>
          <Button variant="outline" size="sm" className="h-7 text-[10px] border-border text-muted-foreground" onClick={resetDefaults}>
            <RotateCcw className="mr-1 size-3" /> Reset
          </Button>
        </div>
      </div>

      {/* Preset buttons */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {presets.map((preset) => (
          <button
            key={preset.name}
            onClick={() => applyPreset(preset)}
            className={`flex items-center gap-2.5 rounded-lg border p-3 transition-all ${
              activePreset === preset.name ? "border-primary/40 bg-primary/10" : "border-border bg-card hover:border-primary/20 hover:bg-secondary/30"
            }`}
          >
            <div className={`flex size-8 items-center justify-center rounded-lg ${activePreset === preset.name ? "bg-primary/20" : "bg-secondary"}`}>
              <preset.icon className={`size-4 ${activePreset === preset.name ? "text-primary" : "text-muted-foreground"}`} />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-medium text-foreground">{preset.name}</span>
              <span className="text-[10px] text-muted-foreground font-mono">{preset.rate}% / {preset.tenure}mo</span>
            </div>
          </button>
        ))}
      </div>

      <div className={`grid gap-6 ${compareMode ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1 lg:grid-cols-3"}`}>
        {/* Loan A Input */}
        <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-1">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calculator className="size-4 text-primary" />
              <CardTitle className="text-sm font-medium text-foreground">{compareMode ? "Loan A" : "Loan Details"}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <LoanInput label="Loan Amount" icon={<DollarSign className="size-3" />} value={principal}
              onChange={(v) => { setPrincipal(v); setActivePreset(null) }}
              min={0} sliderMin={10000} sliderMax={5000000} sliderStep={10000} />
            <LoanInput label="Interest Rate (% p.a.)" icon={<Percent className="size-3" />} value={rate}
              onChange={(v) => { setRate(v); setActivePreset(null) }}
              min={0} max={30} step={0.1} suffix="%" sliderMin={1} sliderMax={30} sliderStep={0.1} />
            <LoanInput label="Loan Tenure" icon={<Clock className="size-3" />} value={tenure}
              onChange={(v) => { setTenure(v); setActivePreset(null) }}
              min={1} max={360} suffix="mo" sliderMin={6} sliderMax={360} sliderStep={6} />
          </CardContent>
        </Card>

        {/* Loan B Input -- compare mode only */}
        {compareMode && (
          <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-2 border-dashed">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calculator className="size-4 text-chart-3" />
                <CardTitle className="text-sm font-medium text-foreground">Loan B</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <LoanInput label="Loan Amount" icon={<DollarSign className="size-3" />} value={principal2}
                onChange={setPrincipal2}
                min={0} sliderMin={10000} sliderMax={5000000} sliderStep={10000} />
              <LoanInput label="Interest Rate (% p.a.)" icon={<Percent className="size-3" />} value={rate2}
                onChange={setRate2}
                min={0} max={30} step={0.1} suffix="%" sliderMin={1} sliderMax={30} sliderStep={0.1} />
              <LoanInput label="Loan Tenure" icon={<Clock className="size-3" />} value={tenure2}
                onChange={setTenure2}
                min={1} max={360} suffix="mo" sliderMin={6} sliderMax={360} sliderStep={6} />
            </CardContent>
          </Card>
        )}

        {/* Results Panel -- single mode */}
        {!compareMode && (
          <div className="flex flex-col gap-6 lg:col-span-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { label: "Monthly EMI", value: formatCurrencyFull(loan1.emi), icon: DollarSign, color: "text-primary" },
                { label: "Total Interest", value: formatCurrency(Math.round(loan1.totalInterest)), icon: Percent, color: "text-destructive" },
                { label: "Total Payment", value: formatCurrency(Math.round(loan1.totalPayment)), icon: Clock, color: "text-foreground" },
              ].map((stat, i) => (
                <Card key={stat.label} className={`bg-card border-border opacity-0 animate-fade-in-up stagger-${i + 2}`}>
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-1.5 text-[10px]"><stat.icon className="size-3" />{stat.label}</CardDescription>
                    <CardTitle className={`text-2xl font-mono tabular-nums ${stat.color}`}>{stat.value}</CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>

            <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-4">
              <CardHeader><CardTitle className="text-sm font-medium text-foreground">Payment Breakdown</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <div className="h-[200px] w-[200px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={loan1.pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" strokeWidth={2} stroke="var(--card)" animationDuration={800}>
                          {loan1.pieData.map((entry, index) => (<Cell key={index} fill={entry.color} />))}
                        </Pie>
                        <Tooltip content={({ active, payload }) => {
                          if (!active || !payload?.[0]) return null
                          const d = payload[0].payload
                          return (
                            <div className="rounded-lg border border-border bg-popover p-2 shadow-xl">
                              <p className="text-xs font-semibold text-popover-foreground">{d.name}</p>
                              <p className="text-xs text-muted-foreground">{formatCurrency(d.value)} ({((d.value / loan1.totalPayment) * 100).toFixed(1)}%)</p>
                            </div>
                          )
                        }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 w-full">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                      <div className="flex items-center gap-2"><div className="size-3 rounded-full bg-chart-1" /><span className="text-sm text-muted-foreground">Principal</span></div>
                      <span className="text-sm font-mono font-semibold text-foreground tabular-nums">{formatCurrency(principal)}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                      <div className="flex items-center gap-2"><div className="size-3 rounded-full bg-chart-5" /><span className="text-sm text-muted-foreground">Total Interest</span></div>
                      <span className="text-sm font-mono font-semibold text-destructive tabular-nums">{formatCurrency(Math.round(loan1.totalInterest))}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-primary/10">
                      <span className="text-sm font-semibold text-foreground">Total Amount</span>
                      <span className="text-sm font-mono font-bold text-primary tabular-nums">{formatCurrency(Math.round(loan1.totalPayment))}</span>
                    </div>
                    <div className="rounded-lg bg-secondary/20 p-2.5">
                      <p className="text-[11px] text-muted-foreground leading-relaxed">
                        Interest to principal ratio: <span className="font-mono font-semibold text-foreground">{(loan1.interestRatio * 100).toFixed(1)}%</span> --{" "}
                        <Badge variant="outline" className={`text-[9px] h-4 ${
                          loan1.interestRatio < 0.2 ? "text-success border-success/30" :
                          loan1.interestRatio < 0.5 ? "text-chart-1 border-chart-1/30" :
                          loan1.interestRatio < 1 ? "text-warning border-warning/30" : "text-destructive border-destructive/30"
                        }`}>
                          {loan1.interestRatio < 0.2 ? "Excellent" : loan1.interestRatio < 0.5 ? "Good" : loan1.interestRatio < 1 ? "Moderate" : "High Cost"}
                        </Badge>
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border opacity-0 animate-fade-in-up stagger-5">
              <CardHeader><CardTitle className="text-sm font-medium text-foreground">Balance Over Time</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={loan1.chartData}>
                      <defs>
                        <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={({ active, payload, label }) => {
                        if (!active || !payload) return null
                        return (
                          <div className="rounded-lg border border-border bg-popover p-2 shadow-xl">
                            <p className="text-xs font-semibold text-popover-foreground">Month {label}</p>
                            {payload.map((entry, i) => (
                              <p key={i} className="text-xs text-muted-foreground">{entry.name}: <span className="font-mono font-semibold text-popover-foreground">{formatCurrency(entry.value as number)}</span></p>
                            ))}
                          </div>
                        )
                      }} />
                      <Area type="monotone" dataKey="balance" name="Remaining" stroke="var(--chart-1)" fill="url(#balGrad)" strokeWidth={2} animationDuration={800} />
                      <Area type="monotone" dataKey="paid" name="Principal Paid" stroke="var(--chart-2)" fill="none" strokeWidth={2} strokeDasharray="5 5" animationDuration={800} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Comparison Results -- compare mode */}
      {compareMode && (
        <div className="flex flex-col gap-6 opacity-0 animate-fade-in-up stagger-3">
          {/* Side-by-side stat comparison */}
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ArrowLeftRight className="size-4 text-primary" />
                <CardTitle className="text-sm font-medium text-foreground">Loan Comparison</CardTitle>
              </div>
              <CardDescription>Side-by-side analysis of both loan options</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="py-3 text-left text-xs font-medium text-muted-foreground">Metric</th>
                      <th className="py-3 text-right text-xs font-medium text-primary">Loan A</th>
                      <th className="py-3 text-right text-xs font-medium text-chart-3">Loan B</th>
                      <th className="py-3 text-right text-xs font-medium text-muted-foreground">Difference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {[
                      { label: "Principal", a: formatCurrency(principal), b: formatCurrency(principal2), diff: principal - principal2, fmt: true },
                      { label: "Interest Rate", a: `${rate}%`, b: `${rate2}%`, diff: rate - rate2, fmt: false, suffix: "%" },
                      { label: "Tenure", a: `${tenure} mo`, b: `${tenure2} mo`, diff: tenure - tenure2, fmt: false, suffix: " mo" },
                      { label: "Monthly EMI", a: formatCurrencyFull(loan1.emi), b: formatCurrencyFull(loan2.emi), diff: emiDiff, fmt: true },
                      { label: "Total Interest", a: formatCurrency(Math.round(loan1.totalInterest)), b: formatCurrency(Math.round(loan2.totalInterest)), diff: interestDiff, fmt: true },
                      { label: "Total Payment", a: formatCurrency(Math.round(loan1.totalPayment)), b: formatCurrency(Math.round(loan2.totalPayment)), diff: loan1.totalPayment - loan2.totalPayment, fmt: true },
                    ].map((row) => (
                      <tr key={row.label}>
                        <td className="py-3 text-xs text-muted-foreground">{row.label}</td>
                        <td className="py-3 text-right font-mono text-xs text-foreground">{row.a}</td>
                        <td className="py-3 text-right font-mono text-xs text-foreground">{row.b}</td>
                        <td className="py-3 text-right">
                          <span className={`inline-flex items-center gap-1 font-mono text-xs ${row.diff > 0 ? "text-destructive" : row.diff < 0 ? "text-success" : "text-muted-foreground"}`}>
                            {row.diff > 0 ? <ArrowUp className="size-3" /> : row.diff < 0 ? <ArrowDown className="size-3" /> : null}
                            {row.fmt ? formatCurrency(Math.abs(Math.round(row.diff))) : `${Math.abs(row.diff).toFixed(row.suffix === "%" ? 1 : 0)}${row.suffix || ""}`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Verdict */}
              <div className="mt-4 rounded-lg bg-primary/5 border border-primary/10 p-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-foreground">Verdict:</span>{" "}
                  {interestDiff > 0
                    ? `Loan B saves you ${formatCurrency(Math.abs(Math.round(interestDiff)))} in total interest${Math.abs(emiDiff) > 10 ? `, with a ${emiDiff > 0 ? "lower" : "higher"} monthly EMI of ${formatCurrencyFull(Math.abs(emiDiff))}` : ""}. Loan B is the more cost-effective option.`
                    : interestDiff < 0
                    ? `Loan A saves you ${formatCurrency(Math.abs(Math.round(interestDiff)))} in total interest${Math.abs(emiDiff) > 10 ? `, though with a ${emiDiff < 0 ? "lower" : "higher"} monthly EMI of ${formatCurrencyFull(Math.abs(emiDiff))}` : ""}. Loan A is the more cost-effective option.`
                    : "Both loans have identical total interest costs. Choose based on monthly payment comfort."}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Side-by-side pie charts */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[
              { label: "Loan A", loan: loan1, color: "text-primary" },
              { label: "Loan B", loan: loan2, color: "text-chart-3" },
            ].map((item) => (
              <Card key={item.label} className="bg-card border-border">
                <CardHeader className="pb-2"><CardTitle className={`text-sm font-medium ${item.color}`}>{item.label} Breakdown</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div className="h-[140px] w-[140px] shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={item.loan.pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" strokeWidth={2} stroke="var(--card)">
                            {item.loan.pieData.map((entry, index) => (<Cell key={index} fill={entry.color} />))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="flex justify-between text-xs"><span className="text-muted-foreground">EMI</span><span className="font-mono font-semibold text-foreground">{formatCurrencyFull(item.loan.emi)}</span></div>
                      <div className="flex justify-between text-xs"><span className="text-muted-foreground">Interest</span><span className="font-mono font-semibold text-destructive">{formatCurrency(Math.round(item.loan.totalInterest))}</span></div>
                      <div className="flex justify-between text-xs"><span className="text-muted-foreground">Total</span><span className="font-mono font-semibold text-foreground">{formatCurrency(Math.round(item.loan.totalPayment))}</span></div>
                      <div className="flex justify-between text-xs"><span className="text-muted-foreground">Ratio</span>
                        <Badge variant="outline" className={`text-[9px] h-4 ${
                          item.loan.interestRatio < 0.2 ? "text-success border-success/30" :
                          item.loan.interestRatio < 0.5 ? "text-chart-1 border-chart-1/30" :
                          item.loan.interestRatio < 1 ? "text-warning border-warning/30" : "text-destructive border-destructive/30"
                        }`}>
                          {(item.loan.interestRatio * 100).toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
