"use client"

import { usePathname } from "next/navigation"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Bell, Search, Plus, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AddTransactionDialog } from "@/components/add-transaction-dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useState } from "react"

const pageNames: Record<string, string> = {
  "/": "Dashboard",
  "/heatmap": "Spending Heatmap",
  "/anomalies": "Anomaly Detection",
  "/investments": "Investment Portfolio",
  "/debt-planner": "Debt Planner",
  "/emi-calculator": "EMI Calculator",
  "/bill-calendar": "Bill Calendar",
  "/ai-report": "AI Report",
  "/profile": "Profile Settings",
}

const notifications = [
  { id: 1, title: "Anomaly Detected", desc: "Unusual $899.99 purchase at Best Buy", time: "2h ago", type: "alert" as const },
  { id: 2, title: "Bill Due Tomorrow", desc: "Rent Payment - $1,800 due Mar 1", time: "5h ago", type: "warning" as const },
  { id: 3, title: "AI Report Ready", desc: "February 2026 finance health report generated", time: "1d ago", type: "info" as const },
]

export function DashboardHeader() {
  const pathname = usePathname()
  const currentPage = pageNames[pathname] || "Dashboard"
  const [notifOpen, setNotifOpen] = useState(false)

  return (
    <header className="flex h-14 items-center justify-between border-b border-border px-4">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
        <Separator orientation="vertical" className="h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                FinanceAI
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-muted-foreground/50" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-xs font-medium text-foreground">
                {currentPage}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex items-center gap-1.5">
        <AddTransactionDialog
          defaultType="income"
          trigger={
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:flex h-7 gap-1.5 text-[11px] border-success/30 text-success hover:bg-success/10 hover:text-success"
            >
              <ArrowUpRight className="size-3" />
              Add Income
            </Button>
          }
        />
        <AddTransactionDialog
          defaultType="expense"
          trigger={
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:flex h-7 gap-1.5 text-[11px] border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <ArrowDownRight className="size-3" />
              Add Expense
            </Button>
          }
        />
        <AddTransactionDialog
          trigger={
            <Button
              variant="outline"
              size="icon"
              className="sm:hidden size-7 border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
            >
              <Plus className="size-3.5" />
              <span className="sr-only">Add transaction</span>
            </Button>
          }
        />
        <Separator orientation="vertical" className="mx-0.5 h-4 hidden sm:block" />
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                <Search className="size-4" />
                <span className="sr-only">Search</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="bg-popover text-popover-foreground border-border">
              <p className="text-xs">Search transactions</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <Popover open={notifOpen} onOpenChange={setNotifOpen}>
          <PopoverTrigger asChild>
            <button className="relative flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
              <Bell className="size-4" />
              <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                3
              </span>
              <span className="sr-only">Notifications</span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0 bg-popover border-border" align="end">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-semibold text-popover-foreground">Notifications</span>
              <Badge variant="secondary" className="text-[10px] font-mono">3 new</Badge>
            </div>
            <div className="divide-y divide-border">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/50"
                  onClick={() => setNotifOpen(false)}
                >
                  <div className={`mt-0.5 flex size-2 shrink-0 rounded-full ${
                    n.type === "alert" ? "bg-destructive" : n.type === "warning" ? "bg-warning" : "bg-primary"
                  }`} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium text-popover-foreground">{n.title}</span>
                    <span className="text-[11px] text-muted-foreground">{n.desc}</span>
                    <span className="text-[10px] text-muted-foreground/70">{n.time}</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="border-t border-border px-4 py-2">
              <button className="w-full text-center text-[11px] font-medium text-primary hover:underline">
                View all notifications
              </button>
            </div>
          </PopoverContent>
        </Popover>
        <Separator orientation="vertical" className="mx-1 h-4" />
        <span className="text-[11px] text-muted-foreground font-mono tabular-nums">Feb 26, 2026</span>
      </div>
    </header>
  )
}
