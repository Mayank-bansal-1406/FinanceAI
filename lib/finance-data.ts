// Types
export type Transaction = {
  id: string
  date: string
  category: string
  description: string
  amount: number
  type: "income" | "expense"
  isAnomaly?: boolean
  anomalyReason?: string
}

export type Investment = {
  id: string
  name: string
  ticker: string
  value: number
  costBasis: number
  shares: number
  allocation: number
  change24h: number
  sector: string
}

export type Debt = {
  id: string
  name: string
  balance: number
  interestRate: number
  minimumPayment: number
  type: "credit_card" | "student_loan" | "mortgage" | "auto_loan" | "personal"
}

export type Bill = {
  id: string
  name: string
  amount: number
  dueDate: string
  category: string
  isPaid: boolean
  isRecurring: boolean
}

export type MonthlyData = {
  month: string
  income: number
  expenses: number
  savings: number
}

// Mock Data
export const monthlyData: MonthlyData[] = [
  { month: "Aug", income: 8200, expenses: 5400, savings: 2800 },
  { month: "Sep", income: 8200, expenses: 6100, savings: 2100 },
  { month: "Oct", income: 8500, expenses: 5800, savings: 2700 },
  { month: "Nov", income: 8500, expenses: 7200, savings: 1300 },
  { month: "Dec", income: 9100, expenses: 8500, savings: 600 },
  { month: "Jan", income: 8800, expenses: 5600, savings: 3200 },
  { month: "Feb", income: 8800, expenses: 5900, savings: 2900 },
]

export const forecastData: MonthlyData[] = [
  { month: "Mar", income: 8800, expenses: 5700, savings: 3100 },
  { month: "Apr", income: 8800, expenses: 6000, savings: 2800 },
  { month: "May", income: 9000, expenses: 5800, savings: 3200 },
  { month: "Jun", income: 9000, expenses: 6200, savings: 2800 },
]

export const categoryBreakdown = [
  { name: "Housing", value: 1800, percentage: 30.5, color: "var(--chart-1)" },
  { name: "Food & Dining", value: 850, percentage: 14.4, color: "var(--chart-2)" },
  { name: "Transportation", value: 420, percentage: 7.1, color: "var(--chart-3)" },
  { name: "Entertainment", value: 380, percentage: 6.4, color: "var(--chart-4)" },
  { name: "Utilities", value: 320, percentage: 5.4, color: "var(--chart-5)" },
  { name: "Shopping", value: 680, percentage: 11.5, color: "var(--chart-1)" },
  { name: "Healthcare", value: 250, percentage: 4.2, color: "var(--chart-2)" },
  { name: "Insurance", value: 450, percentage: 7.6, color: "var(--chart-3)" },
  { name: "Subscriptions", value: 180, percentage: 3.1, color: "var(--chart-4)" },
  { name: "Other", value: 570, percentage: 9.7, color: "var(--chart-5)" },
]

export const transactions: Transaction[] = [
  { id: "1", date: "2026-02-25", category: "Housing", description: "Rent Payment", amount: 1800, type: "expense" },
  { id: "2", date: "2026-02-24", category: "Food & Dining", description: "Whole Foods Market", amount: 127.43, type: "expense" },
  { id: "3", date: "2026-02-24", category: "Income", description: "Salary Deposit", amount: 4400, type: "income" },
  { id: "4", date: "2026-02-23", category: "Entertainment", description: "Netflix Subscription", amount: 15.99, type: "expense" },
  { id: "5", date: "2026-02-23", category: "Shopping", description: "Amazon Purchase", amount: 342.50, type: "expense", isAnomaly: true, anomalyReason: "Unusually high purchase - 3.2x your average Amazon spending" },
  { id: "6", date: "2026-02-22", category: "Transportation", description: "Gas Station", amount: 52.30, type: "expense" },
  { id: "7", date: "2026-02-22", category: "Food & Dining", description: "Starbucks", amount: 6.75, type: "expense" },
  { id: "8", date: "2026-02-21", category: "Utilities", description: "Electric Bill", amount: 145.00, type: "expense" },
  { id: "9", date: "2026-02-21", category: "Healthcare", description: "Pharmacy", amount: 28.50, type: "expense" },
  { id: "10", date: "2026-02-20", category: "Income", description: "Freelance Payment", amount: 1200, type: "income" },
  { id: "11", date: "2026-02-19", category: "Shopping", description: "Best Buy Electronics", amount: 899.99, type: "expense", isAnomaly: true, anomalyReason: "Large electronics purchase detected - exceeds monthly shopping budget" },
  { id: "12", date: "2026-02-18", category: "Food & Dining", description: "Restaurant Dinner", amount: 87.50, type: "expense" },
  { id: "13", date: "2026-02-17", category: "Insurance", description: "Car Insurance", amount: 225.00, type: "expense" },
  { id: "14", date: "2026-02-16", category: "Subscriptions", description: "Spotify Premium", amount: 10.99, type: "expense" },
  { id: "15", date: "2026-02-15", category: "Transportation", description: "Uber Ride", amount: 24.50, type: "expense" },
  { id: "16", date: "2026-02-14", category: "Entertainment", description: "Movie Tickets", amount: 32.00, type: "expense" },
  { id: "17", date: "2026-02-13", category: "Food & Dining", description: "Grocery Store", amount: 95.20, type: "expense" },
  { id: "18", date: "2026-02-12", category: "Shopping", description: "Clothing Store", amount: 156.80, type: "expense" },
  { id: "19", date: "2026-02-10", category: "Income", description: "Salary Deposit", amount: 4400, type: "income" },
  { id: "20", date: "2026-02-08", category: "Utilities", description: "Internet Bill", amount: 79.99, type: "expense" },
]

export const investments: Investment[] = [
  { id: "1", name: "S&P 500 ETF", ticker: "VOO", value: 45200, costBasis: 38000, shares: 95.2, allocation: 35.2, change24h: 1.23, sector: "Index" },
  { id: "2", name: "Apple Inc", ticker: "AAPL", value: 22800, costBasis: 18500, shares: 120, allocation: 17.8, change24h: -0.45, sector: "Technology" },
  { id: "3", name: "Microsoft Corp", ticker: "MSFT", value: 18500, costBasis: 15200, shares: 42, allocation: 14.4, change24h: 0.87, sector: "Technology" },
  { id: "4", name: "Tesla Inc", ticker: "TSLA", value: 12400, costBasis: 14800, shares: 35, allocation: 9.7, change24h: -2.15, sector: "Automotive" },
  { id: "5", name: "Bond ETF", ticker: "BND", value: 15000, costBasis: 14500, shares: 200, allocation: 11.7, change24h: 0.12, sector: "Bonds" },
  { id: "6", name: "Real Estate ETF", ticker: "VNQ", value: 8500, costBasis: 7800, shares: 95, allocation: 6.6, change24h: 0.34, sector: "Real Estate" },
  { id: "7", name: "Gold ETF", ticker: "GLD", value: 5800, costBasis: 5200, shares: 30, allocation: 4.5, change24h: 0.56, sector: "Commodities" },
]

export const debts: Debt[] = [
  { id: "1", name: "Chase Visa", balance: 4200, interestRate: 19.99, minimumPayment: 120, type: "credit_card" },
  { id: "2", name: "Student Loan", balance: 28500, interestRate: 5.5, minimumPayment: 350, type: "student_loan" },
  { id: "3", name: "Home Mortgage", balance: 245000, interestRate: 6.25, minimumPayment: 1520, type: "mortgage" },
  { id: "4", name: "Auto Loan", balance: 12800, interestRate: 4.9, minimumPayment: 380, type: "auto_loan" },
]

export const bills: Bill[] = [
  { id: "1", name: "Rent Payment", amount: 1800, dueDate: "2026-03-01", category: "Housing", isPaid: false, isRecurring: true },
  { id: "2", name: "Electric Bill", amount: 145, dueDate: "2026-03-05", category: "Utilities", isPaid: false, isRecurring: true },
  { id: "3", name: "Internet Bill", amount: 79.99, dueDate: "2026-03-08", category: "Utilities", isPaid: false, isRecurring: true },
  { id: "4", name: "Car Insurance", amount: 225, dueDate: "2026-03-10", category: "Insurance", isPaid: false, isRecurring: true },
  { id: "5", name: "Netflix", amount: 15.99, dueDate: "2026-03-12", category: "Subscriptions", isPaid: false, isRecurring: true },
  { id: "6", name: "Spotify", amount: 10.99, dueDate: "2026-03-14", category: "Subscriptions", isPaid: false, isRecurring: true },
  { id: "7", name: "Student Loan", amount: 350, dueDate: "2026-03-15", category: "Debt", isPaid: false, isRecurring: true },
  { id: "8", name: "Auto Loan", amount: 380, dueDate: "2026-03-18", category: "Debt", isPaid: false, isRecurring: true },
  { id: "9", name: "Chase Visa Min", amount: 120, dueDate: "2026-03-22", category: "Debt", isPaid: false, isRecurring: true },
  { id: "10", name: "Gym Membership", amount: 49.99, dueDate: "2026-03-25", category: "Health", isPaid: false, isRecurring: true },
  { id: "11", name: "Phone Bill", amount: 85, dueDate: "2026-03-28", category: "Utilities", isPaid: false, isRecurring: true },
  { id: "12", name: "Mortgage", amount: 1520, dueDate: "2026-03-01", category: "Housing", isPaid: false, isRecurring: true },
]

// Heatmap data (spending by day of week and hour)
export const heatmapData = (() => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  const categories = ["Housing", "Food", "Transport", "Shopping", "Entertainment", "Utilities", "Other"]
  const data: { day: string; category: string; amount: number }[] = []
  const values = [
    [1800, 45, 15, 20, 0, 80, 30],
    [0, 85, 52, 45, 15, 0, 25],
    [0, 35, 24, 120, 32, 79, 55],
    [0, 95, 30, 0, 45, 0, 40],
    [0, 150, 65, 250, 120, 0, 85],
    [0, 220, 35, 340, 180, 0, 110],
    [0, 180, 0, 80, 95, 0, 60],
  ]
  days.forEach((day, i) => {
    categories.forEach((cat, j) => {
      data.push({ day, category: cat, amount: values[i][j] })
    })
  })
  return data
})()

// Net worth history
export const netWorthData = [
  { month: "Mar 25", assets: 265000, liabilities: 295000, netWorth: -30000 },
  { month: "Apr 25", assets: 270000, liabilities: 293500, netWorth: -23500 },
  { month: "May 25", assets: 278000, liabilities: 292000, netWorth: -14000 },
  { month: "Jun 25", assets: 282000, liabilities: 290500, netWorth: -8500 },
  { month: "Jul 25", assets: 288000, liabilities: 289000, netWorth: -1000 },
  { month: "Aug 25", assets: 295000, liabilities: 288000, netWorth: 7000 },
  { month: "Sep 25", assets: 298000, liabilities: 287000, netWorth: 11000 },
  { month: "Oct 25", assets: 305000, liabilities: 286000, netWorth: 19000 },
  { month: "Nov 25", assets: 310000, liabilities: 285000, netWorth: 25000 },
  { month: "Dec 25", assets: 318000, liabilities: 293500, netWorth: 24500 },
  { month: "Jan 26", assets: 325000, liabilities: 292000, netWorth: 33000 },
  { month: "Feb 26", assets: 332000, liabilities: 290500, netWorth: 41500 },
]

// Helper functions
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatCurrencyFull(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function calculateDebtPayoff(
  balance: number,
  rate: number,
  monthlyPayment: number
): { months: number; totalInterest: number; schedule: { month: number; balance: number; interest: number; principal: number }[] } {
  const monthlyRate = rate / 100 / 12
  let remaining = balance
  let totalInterest = 0
  let months = 0
  const schedule: { month: number; balance: number; interest: number; principal: number }[] = []

  while (remaining > 0 && months < 600) {
    months++
    const interest = remaining * monthlyRate
    const principal = Math.min(monthlyPayment - interest, remaining)
    if (principal <= 0) break
    remaining -= principal
    totalInterest += interest
    schedule.push({
      month: months,
      balance: Math.max(0, remaining),
      interest: Math.round(interest * 100) / 100,
      principal: Math.round(principal * 100) / 100,
    })
  }

  return { months, totalInterest: Math.round(totalInterest * 100) / 100, schedule }
}

export function calculateEMI(principal: number, rate: number, tenure: number): number {
  const monthlyRate = rate / 100 / 12
  if (monthlyRate === 0) return principal / tenure
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) / (Math.pow(1 + monthlyRate, tenure) - 1)
  return Math.round(emi * 100) / 100
}
