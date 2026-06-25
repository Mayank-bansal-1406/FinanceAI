"use client"

import { useState, useMemo, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { bills as initialBills, formatCurrencyFull, formatCurrency } from "@/lib/finance-data"
import type { Bill } from "@/lib/finance-data"
import { CalendarDays, Check, Clock, AlertCircle, CheckCircle2, CircleDollarSign, ArrowRight } from "lucide-react"
import { toast } from "sonner"

const daysInMonth = 31
const monthName = "March 2026"

function getDayOfMonth(dateStr: string): number {
  return new Date(dateStr).getDate()
}
function getDayOfWeek(dateStr: string): number {
  return new Date(dateStr).getDay()
}

export default function BillCalendarPage() {
  const [billState, setBillState] = useState<Bill[]>(() =>
    initialBills.map((b) => ({ ...b }))
  )
  const [selectedDay, setSelectedDay] = useState<number | null>(null)

  const togglePaid = useCallback((id: string) => {
    setBillState((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b
        const next = { ...b, isPaid: !b.isPaid }
        if (next.isPaid) {
          toast.success(`Marked "${b.name}" as paid`)
        } else {
          toast(`Unmarked "${b.name}"`)
        }
        return next
      })
    )
  }, [])

  const billsByDay = useMemo(() => {
    const map: Record<number, Bill[]> = {}
    billState.forEach((bill) => {
      const day = getDayOfMonth(bill.dueDate)
      if (!map[day]) map[day] = []
      map[day].push(bill)
    })
    return map
  }, [billState])

  const totalDue = billState.reduce((s, b) => s + b.amount, 0)
  const paidBills = billState.filter((b) => b.isPaid)
  const paidTotal = paidBills.reduce((s, b) => s + b.amount, 0)
  const upcomingBills = billState.filter((b) => !b.isPaid)
  const upcomingTotal = upcomingBills.reduce((s, b) => s + b.amount, 0)
  const paidPercent = totalDue > 0 ? (paidTotal / totalDue) * 100 : 0

  const firstDayOfWeek = getDayOfWeek("2026-03-01")
  const calendarDays: (number | null)[] = []
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d)
  while (calendarDays.length % 7 !== 0) calendarDays.push(null)

  const selectedBills = selectedDay ? billsByDay[selectedDay] || [] : []
  const displayBills = selectedDay ? selectedBills : upcomingBills

  const markAllPaid = useCallback(() => {
    const ids = displayBills.filter((b) => !b.isPaid).map((b) => b.id)
    if (ids.length === 0) return
    setBillState((prev) => prev.map((b) => (ids.includes(b.id) ? { ...b, isPaid: true } : b)))
    toast.success(`Marked ${ids.length} bill(s) as paid`)
  }, [displayBills])

  return (
    <main className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Bill Due Calendar</h1>
        <p className="text-sm text-muted-foreground">Track upcoming bills and payment schedules</p>
      </div>

      {/* Payment progress */}
      <Card className="bg-card border-border">
        <CardContent className="py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-primary/15">
                <CircleDollarSign className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">March Payment Progress</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(Math.round(paidTotal))} of {formatCurrency(Math.round(totalDue))} paid
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 min-w-[200px]">
              <Progress value={paidPercent} className="h-2.5 flex-1" />
              <span className="text-sm font-mono font-semibold text-primary tabular-nums">{Math.round(paidPercent)}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px]">Total Due</CardDescription>
            <CardTitle className="text-xl font-mono text-foreground tabular-nums">{formatCurrency(Math.round(totalDue))}</CardTitle>
          </CardHeader>
          <CardContent><p className="text-xs text-muted-foreground">{billState.length} bills</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px]">Paid</CardDescription>
            <CardTitle className="text-xl font-mono text-success tabular-nums">{paidBills.length}</CardTitle>
          </CardHeader>
          <CardContent><p className="text-xs text-muted-foreground">{formatCurrency(Math.round(paidTotal))} paid</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px]">Upcoming</CardDescription>
            <CardTitle className="text-xl font-mono text-warning tabular-nums">{upcomingBills.length}</CardTitle>
          </CardHeader>
          <CardContent><p className="text-xs text-muted-foreground">{formatCurrency(Math.round(upcomingTotal))} remaining</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardDescription className="text-[10px]">Next Due</CardDescription>
            <CardTitle className="text-lg text-foreground truncate">{upcomingBills[0]?.name || "None"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {upcomingBills[0] ? `${formatCurrencyFull(upcomingBills[0].amount)} on Mar ${getDayOfMonth(upcomingBills[0].dueDate)}` : "All paid!"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Calendar */}
        <Card className="bg-card border-border lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" />
                <CardTitle className="text-sm font-medium text-foreground">{monthName}</CardTitle>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-primary" /><span className="text-[10px] text-muted-foreground">Unpaid</span></div>
                <div className="flex items-center gap-1.5"><div className="size-2 rounded-full bg-success" /><span className="text-[10px] text-muted-foreground">Paid</span></div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-1">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="text-center text-[10px] text-muted-foreground font-medium py-2">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, i) => {
                if (day === null) return <div key={i} />
                const dayBills = billsByDay[day]
                const hasBills = !!dayBills && dayBills.length > 0
                const isSelected = selectedDay === day
                const allPaid = hasBills && dayBills.every((b) => b.isPaid)
                const somePaid = hasBills && dayBills.some((b) => b.isPaid) && !allPaid
                const billAmount = hasBills ? dayBills.reduce((s, b) => s + b.amount, 0) : 0

                return (
                  <button
                    key={i}
                    onClick={() => setSelectedDay(isSelected ? null : day)}
                    className={`relative flex flex-col items-center justify-center rounded-lg h-16 transition-all ${
                      isSelected
                        ? "bg-primary/20 ring-2 ring-primary"
                        : hasBills
                        ? allPaid
                          ? "bg-success/10 hover:bg-success/20"
                          : "bg-secondary/50 hover:bg-secondary"
                        : "hover:bg-secondary/30"
                    }`}
                  >
                    <span className={`text-xs font-medium ${isSelected ? "text-primary" : allPaid ? "text-success" : "text-foreground"}`}>
                      {day}
                    </span>
                    {hasBills && (
                      <>
                        <div className="flex items-center gap-0.5 mt-0.5">
                          {dayBills.map((b) => (
                            <div
                              key={b.id}
                              className={`size-1.5 rounded-full transition-colors ${b.isPaid ? "bg-success" : "bg-primary"}`}
                            />
                          ))}
                        </div>
                        <span className={`text-[8px] font-mono mt-0.5 ${allPaid ? "text-success line-through" : "text-muted-foreground"}`}>
                          ${Math.round(billAmount)}
                        </span>
                        {allPaid && (
                          <CheckCircle2 className="absolute top-1 right-1 size-3 text-success" />
                        )}
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Selected Day / Upcoming Bills */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-medium text-foreground">
                  {selectedDay ? `Bills Due Mar ${selectedDay}` : "All Upcoming Bills"}
                </CardTitle>
                <CardDescription>{displayBills.length} bill(s){selectedDay ? "" : " remaining"}</CardDescription>
              </div>
              {displayBills.some((b) => !b.isPaid) && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-[10px] gap-1 border-success/30 text-success hover:bg-success/10 hover:text-success"
                  onClick={markAllPaid}
                >
                  <CheckCircle2 className="size-3" /> Pay All
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
              {displayBills.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 gap-2">
                  {selectedDay ? (
                    <>
                      <AlertCircle className="size-8 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">No bills on this date</p>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-8 text-success/40" />
                      <p className="text-sm text-success">All bills are paid!</p>
                    </>
                  )}
                </div>
              )}
              {displayBills.map((bill) => (
                <div key={bill.id} className={`flex items-center justify-between px-4 py-3 transition-colors ${bill.isPaid ? "opacity-60" : ""}`}>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => togglePaid(bill.id)}
                      className={`flex size-8 items-center justify-center rounded-lg transition-all shrink-0 ${
                        bill.isPaid
                          ? "bg-success/15 hover:bg-success/25"
                          : "bg-secondary hover:bg-primary/15"
                      }`}
                      aria-label={bill.isPaid ? `Unmark ${bill.name} as paid` : `Mark ${bill.name} as paid`}
                    >
                      {bill.isPaid ? (
                        <Check className="size-4 text-success" />
                      ) : (
                        <Clock className="size-4 text-muted-foreground" />
                      )}
                    </button>
                    <div className="flex flex-col">
                      <span className={`text-sm font-medium ${bill.isPaid ? "text-muted-foreground line-through" : "text-foreground"}`}>
                        {bill.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">{bill.category}</span>
                        {bill.isRecurring && (
                          <Badge variant="outline" className="text-[8px] h-3.5 px-1 border-border">Recurring</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end gap-0.5">
                      <span className={`text-sm font-mono font-medium tabular-nums ${bill.isPaid ? "text-muted-foreground line-through" : "text-foreground"}`}>
                        {formatCurrencyFull(bill.amount)}
                      </span>
                      <span className="text-[10px] text-muted-foreground">Mar {getDayOfMonth(bill.dueDate)}</span>
                    </div>
                    <Button
                      variant={bill.isPaid ? "ghost" : "default"}
                      size="sm"
                      className={`h-7 text-[10px] shrink-0 ${
                        bill.isPaid
                          ? "text-muted-foreground hover:text-foreground"
                          : "gap-1"
                      }`}
                      onClick={() => togglePaid(bill.id)}
                    >
                      {bill.isPaid ? "Undo" : <><Check className="size-3" /> Pay</>}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
