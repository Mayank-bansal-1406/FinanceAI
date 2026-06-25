"use client"

import { createContext, useContext, useState, useMemo, useCallback, type ReactNode } from "react"
import {
  transactions as initialTransactions,
  categoryBreakdown as staticCategoryBreakdown,
  type Transaction,
} from "@/lib/finance-data"

type ExpenseCategory =
  | "Housing"
  | "Food & Dining"
  | "Transportation"
  | "Entertainment"
  | "Utilities"
  | "Shopping"
  | "Healthcare"
  | "Insurance"
  | "Subscriptions"
  | "Other"

type IncomeCategory =
  | "Salary"
  | "Freelance"
  | "Investment Returns"
  | "Side Business"
  | "Rental Income"
  | "Other"

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Housing",
  "Food & Dining",
  "Transportation",
  "Entertainment",
  "Utilities",
  "Shopping",
  "Healthcare",
  "Insurance",
  "Subscriptions",
  "Other",
]

const INCOME_CATEGORIES: IncomeCategory[] = [
  "Salary",
  "Freelance",
  "Investment Returns",
  "Side Business",
  "Rental Income",
  "Other",
]

const CATEGORY_COLORS: Record<string, string> = {
  "Housing": "var(--chart-1)",
  "Food & Dining": "var(--chart-2)",
  "Transportation": "var(--chart-3)",
  "Entertainment": "var(--chart-4)",
  "Utilities": "var(--chart-5)",
  "Shopping": "var(--chart-1)",
  "Healthcare": "var(--chart-2)",
  "Insurance": "var(--chart-3)",
  "Subscriptions": "var(--chart-4)",
  "Other": "var(--chart-5)",
}

interface CategoryBreakdownItem {
  name: string
  value: number
  percentage: number
  color: string
}

interface FinanceContextType {
  transactions: Transaction[]
  addTransaction: (tx: Omit<Transaction, "id">) => void
  removeTransaction: (id: string) => void

  // Derived values
  currentMonthIncome: number
  currentMonthExpenses: number
  currentMonthSavings: number
  savingsRate: number
  categoryBreakdown: CategoryBreakdownItem[]
  anomalyTransactions: Transaction[]
  anomalyCount: number
  anomalyTotalValue: number
  transactionCount: number
  incomeTransactions: Transaction[]
  expenseTransactions: Transaction[]

  // Constants
  expenseCategories: ExpenseCategory[]
  incomeCategories: IncomeCategory[]
}

const FinanceContext = createContext<FinanceContextType | null>(null)

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)

  const addTransaction = useCallback((tx: Omit<Transaction, "id">) => {
    const id = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setTransactions((prev) => [{ ...tx, id }, ...prev])
  }, [])

  const removeTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const derived = useMemo(() => {
    // Current month filter (Feb 2026)
    const currentMonth = transactions.filter((t) => t.date.startsWith("2026-02"))
    const income = currentMonth.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0)
    const expenses = currentMonth.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0)
    const savings = income - expenses
    const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0

    // Category breakdown from current month expenses
    const expenseTx = currentMonth.filter((t) => t.type === "expense")
    const catMap = new Map<string, number>()
    for (const tx of expenseTx) {
      catMap.set(tx.category, (catMap.get(tx.category) || 0) + tx.amount)
    }
    const totalExpenses = expenses
    const categoryBreakdown: CategoryBreakdownItem[] = Array.from(catMap.entries())
      .map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
        percentage: totalExpenses > 0 ? Math.round((value / totalExpenses) * 1000) / 10 : 0,
        color: CATEGORY_COLORS[name] || "var(--chart-5)",
      }))
      .sort((a, b) => b.value - a.value)

    const anomalyTransactions = transactions.filter((t) => t.isAnomaly)
    const incomeTransactions = transactions.filter((t) => t.type === "income")
    const expenseTransactionsAll = transactions.filter((t) => t.type === "expense")

    return {
      currentMonthIncome: income,
      currentMonthExpenses: expenses,
      currentMonthSavings: savings,
      savingsRate,
      categoryBreakdown: categoryBreakdown.length > 0 ? categoryBreakdown : staticCategoryBreakdown,
      anomalyTransactions,
      anomalyCount: anomalyTransactions.length,
      anomalyTotalValue: anomalyTransactions.reduce((s, t) => s + t.amount, 0),
      transactionCount: transactions.length,
      incomeTransactions,
      expenseTransactions: expenseTransactionsAll,
    }
  }, [transactions])

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        addTransaction,
        removeTransaction,
        ...derived,
        expenseCategories: EXPENSE_CATEGORIES,
        incomeCategories: INCOME_CATEGORIES,
      }}
    >
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error("useFinance must be used within a FinanceProvider")
  return ctx
}
