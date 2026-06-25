"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useFinance } from "@/lib/finance-context"
import {
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Tag,
  Calendar,
  FileText,
  Wallet,
  CreditCard,
  Home,
  Utensils,
  Car,
  Film,
  Zap,
  ShoppingBag,
  HeartPulse,
  Shield,
  RotateCw,
  Briefcase,
  TrendingUp,
  Building2,
  Landmark,
  CircleDot,
} from "lucide-react"
import { toast } from "sonner"

const EXPENSE_ICONS: Record<string, typeof Home> = {
  "Housing": Home,
  "Food & Dining": Utensils,
  "Transportation": Car,
  "Entertainment": Film,
  "Utilities": Zap,
  "Shopping": ShoppingBag,
  "Healthcare": HeartPulse,
  "Insurance": Shield,
  "Subscriptions": RotateCw,
  "Other": CircleDot,
}

const INCOME_ICONS: Record<string, typeof Home> = {
  "Salary": Wallet,
  "Freelance": Briefcase,
  "Investment Returns": TrendingUp,
  "Side Business": Building2,
  "Rental Income": Landmark,
  "Other": CircleDot,
}

interface AddTransactionDialogProps {
  defaultType?: "income" | "expense"
  trigger?: React.ReactNode
}

export function AddTransactionDialog({ defaultType = "expense", trigger }: AddTransactionDialogProps) {
  const { addTransaction, expenseCategories, incomeCategories } = useFinance()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<"income" | "expense">(defaultType)
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])

  const categories = type === "income" ? incomeCategories : expenseCategories
  const icons = type === "income" ? INCOME_ICONS : EXPENSE_ICONS

  function resetForm() {
    setAmount("")
    setCategory("")
    setDescription("")
    setDate(new Date().toISOString().split("T")[0])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const parsedAmount = parseFloat(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error("Please enter a valid amount")
      return
    }
    if (!category) {
      toast.error("Please select a category")
      return
    }
    if (!description.trim()) {
      toast.error("Please enter a description")
      return
    }

    addTransaction({
      date,
      category: type === "income" ? "Income" : category,
      description: description.trim(),
      amount: parsedAmount,
      type,
    })

    toast.success(
      type === "income" ? "Income added" : "Expense added",
      {
        description: `$${parsedAmount.toLocaleString("en-US", { minimumFractionDigits: 2 })} - ${description.trim()}`,
      }
    )

    resetForm()
    setOpen(false)
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen)
    if (isOpen) {
      setType(defaultType)
      resetForm()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm" className="h-8 gap-1.5 text-xs bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="size-3.5" />
            Add Transaction
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="bg-card border-border sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-foreground text-lg">Add Transaction</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Record a new income or expense transaction. It will update all dashboards in real time.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-5 py-4">
            {/* Type Selector */}
            <Tabs
              value={type}
              onValueChange={(v) => {
                setType(v as "income" | "expense")
                setCategory("")
              }}
            >
              <TabsList className="grid w-full grid-cols-2 h-11 bg-secondary/50">
                <TabsTrigger
                  value="income"
                  className="gap-2 data-[state=active]:bg-success/20 data-[state=active]:text-success h-9"
                >
                  <ArrowUpRight className="size-4" />
                  Income
                </TabsTrigger>
                <TabsTrigger
                  value="expense"
                  className="gap-2 data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive h-9"
                >
                  <ArrowDownRight className="size-4" />
                  Expense
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Amount */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="amount" className="text-sm text-foreground flex items-center gap-1.5">
                <DollarSign className="size-3.5 text-muted-foreground" />
                Amount
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-mono">$</span>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-7 font-mono text-lg h-12 bg-secondary/30 border-border text-foreground placeholder:text-muted-foreground/40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="category" className="text-sm text-foreground flex items-center gap-1.5">
                <Tag className="size-3.5 text-muted-foreground" />
                {type === "income" ? "Income Source" : "Expense Category"}
              </Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger id="category" className="h-10 bg-secondary/30 border-border text-foreground">
                  <SelectValue placeholder={`Select ${type === "income" ? "source" : "category"}`} />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {categories.map((cat) => {
                    const Icon = icons[cat] || CircleDot
                    return (
                      <SelectItem
                        key={cat}
                        value={cat}
                        className="text-popover-foreground focus:bg-secondary/50 focus:text-foreground"
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="size-3.5 text-muted-foreground" />
                          {cat}
                        </span>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="description" className="text-sm text-foreground flex items-center gap-1.5">
                <FileText className="size-3.5 text-muted-foreground" />
                Description
              </Label>
              <Textarea
                id="description"
                placeholder={
                  type === "income"
                    ? "e.g., Monthly salary from Acme Corp"
                    : "e.g., Grocery shopping at Whole Foods"
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none h-20 bg-secondary/30 border-border text-foreground placeholder:text-muted-foreground/40"
                required
              />
            </div>

            {/* Date */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="date" className="text-sm text-foreground flex items-center gap-1.5">
                <Calendar className="size-3.5 text-muted-foreground" />
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 bg-secondary/30 border-border text-foreground"
                required
              />
            </div>

            {/* Quick amount presets */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Quick amounts</span>
              <div className="flex flex-wrap gap-2">
                {(type === "income"
                  ? [500, 1000, 2000, 4400, 5000]
                  : [10, 25, 50, 100, 250, 500]
                ).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`rounded-md border px-3 py-1.5 text-xs font-mono transition-all ${
                      amount === String(preset)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    }`}
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className={`gap-1.5 ${
                type === "income"
                  ? "bg-success text-success-foreground hover:bg-success/90"
                  : "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              }`}
            >
              {type === "income" ? (
                <ArrowUpRight className="size-4" />
              ) : (
                <ArrowDownRight className="size-4" />
              )}
              Add {type === "income" ? "Income" : "Expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
