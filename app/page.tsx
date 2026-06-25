"use client"

import { StatsCards } from "@/components/dashboard/stats-cards"
import { IncomeExpenseChart } from "@/components/dashboard/income-expense-chart"
import { CategoryBreakdown } from "@/components/dashboard/category-breakdown"
import { NetWorthTracker } from "@/components/dashboard/net-worth-tracker"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { SavingsGauge } from "@/components/dashboard/savings-gauge"
import { AIQuickInsights } from "@/components/dashboard/ai-quick-insights"
import { AddTransactionDialog } from "@/components/add-transaction-dialog"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">Smart Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Your complete financial overview for February 2026
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AddTransactionDialog
            defaultType="income"
            trigger={
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs border-success/30 text-success hover:bg-success/10 hover:text-success">
                <ArrowUpRight className="size-3.5" />
                Add Income
              </Button>
            }
          />
          <AddTransactionDialog
            defaultType="expense"
            trigger={
              <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive">
                <ArrowDownRight className="size-3.5" />
                Add Expense
              </Button>
            }
          />
          <div className="hidden sm:flex items-center gap-2 rounded-lg bg-secondary/50 px-3 py-1.5">
            <div className="size-1.5 rounded-full bg-success animate-pulse" />
            <span className="text-[10px] text-muted-foreground font-medium">AI Engine Active</span>
          </div>
        </div>
      </div>

      <StatsCards />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <IncomeExpenseChart />
        </div>
        <CategoryBreakdown />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <NetWorthTracker />
        </div>
        <div className="flex flex-col gap-6">
          <SavingsGauge />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentTransactions />
        </div>
        <AIQuickInsights />
      </div>
    </main>
  )
}
