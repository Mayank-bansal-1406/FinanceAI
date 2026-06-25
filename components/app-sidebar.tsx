"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Flame,
  AlertTriangle,
  TrendingUp,
  Landmark,
  Calculator,
  CalendarDays,
  Brain,
  Sparkles,
  Bell,
  Settings,
  ChevronUp,
  LogOut,
  User,
  CreditCard,
  UserCircle,
  Plus,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuBadge,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import { AddTransactionDialog } from "@/components/add-transaction-dialog"
import { Button } from "@/components/ui/button"

const navItems = [
  { title: "Dashboard", href: "/", icon: LayoutDashboard, badge: null },
  { title: "Spending Heatmap", href: "/heatmap", icon: Flame, badge: null },
  { title: "Anomaly Detection", href: "/anomalies", icon: AlertTriangle, badge: "2" },
  { title: "Investments", href: "/investments", icon: TrendingUp, badge: null },
  { title: "Debt Planner", href: "/debt-planner", icon: Landmark, badge: null },
  { title: "EMI Calculator", href: "/emi-calculator", icon: Calculator, badge: null },
  { title: "Bill Calendar", href: "/bill-calendar", icon: CalendarDays, badge: "12" },
  { title: "AI Report", href: "/ai-report", icon: Brain, badge: "New" },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary animate-pulse-glow">
            <Sparkles className="size-4 text-primary-foreground" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold text-foreground tracking-tight">FinanceAI</span>
            <span className="text-[10px] text-muted-foreground leading-none">Intelligent Analytics</span>
          </div>
        </Link>
      </SidebarHeader>
      <div className="px-3 pb-2 group-data-[collapsible=icon]:hidden">
        <AddTransactionDialog
          trigger={
            <Button variant="outline" size="sm" className="w-full h-8 gap-1.5 text-xs border-primary/30 text-primary hover:bg-primary/10 hover:text-primary">
              <Plus className="size-3.5" />
              Add Transaction
            </Button>
          }
        />
      </div>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">Analytics</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.slice(0, 3).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="transition-all duration-200"
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.badge && (
                    <SidebarMenuBadge className="bg-destructive/20 text-destructive text-[10px] font-mono">
                      {item.badge}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">Planning</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.slice(3, 7).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="transition-all duration-200"
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.badge && (
                    <SidebarMenuBadge className="bg-primary/20 text-primary text-[10px] font-mono">
                      {item.badge}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">Intelligence</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.slice(7).map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href}
                    tooltip={item.title}
                    className="transition-all duration-200"
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.badge === "New" && (
                    <SidebarMenuBadge>
                      <Badge className="h-4 bg-primary/20 text-primary text-[9px] border-primary/30 px-1.5">New</Badge>
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/profile"}
                  tooltip="Profile"
                  className="transition-all duration-200"
                >
                  <Link href="/profile">
                    <UserCircle className="size-4" />
                    <span>Profile</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <div className="mb-2 rounded-lg border border-primary/20 bg-primary/5 p-3">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/20">
              <Brain className="size-4 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium text-foreground">AI Report Ready</span>
              <span className="text-[10px] text-muted-foreground">Score: 72/100 (B+)</span>
            </div>
          </div>
          <Link 
            href="/ai-report"
            className="mt-2 flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Sparkles className="size-3" />
            View Full Report
          </Link>
        </div>
        <SidebarSeparator />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-2 rounded-lg p-2 text-left transition-colors hover:bg-sidebar-accent">
              <Avatar className="size-8 border border-sidebar-border">
                <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">JD</AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium text-sidebar-foreground">John Doe</span>
                <span className="text-[10px] text-muted-foreground">Premium Plan</span>
              </div>
              <ChevronUp className="size-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 bg-popover border-border"
            side="top"
            align="start"
          >
            <DropdownMenuLabel className="text-xs text-muted-foreground">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild className="text-sm text-popover-foreground cursor-pointer">
                <Link href="/profile">
                  <User className="mr-2 size-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-sm text-popover-foreground cursor-pointer">
                <Link href="/profile?tab=accounts">
                  <CreditCard className="mr-2 size-4" />
                  Billing
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-sm text-popover-foreground cursor-pointer">
                <Link href="/profile?tab=notifications">
                  <Bell className="mr-2 size-4" />
                  Notifications
                  <Badge className="ml-auto h-4 bg-destructive/20 text-destructive text-[9px] px-1.5">3</Badge>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="text-sm text-popover-foreground cursor-pointer">
                <Link href="/profile?tab=security">
                  <Settings className="mr-2 size-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-sm text-destructive cursor-pointer">
              <LogOut className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
