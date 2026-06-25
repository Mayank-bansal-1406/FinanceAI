"use client"

import { useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Shield,
  Bell,
  CreditCard,
  Eye,
  EyeOff,
  Save,
  Camera,
  Check,
  Lock,
  Smartphone,
  Globe,
  Palette,
  Download,
  Trash2,
  ExternalLink,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"

type ProfileData = {
  firstName: string
  lastName: string
  email: string
  phone: string
  location: string
  occupation: string
  bio: string
  currency: string
  language: string
  timezone: string
}

const initialProfile: ProfileData = {
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+1 (555) 123-4567",
  location: "San Francisco, CA",
  occupation: "Software Engineer",
  bio: "Focused on building wealth through smart investing and disciplined spending.",
  currency: "USD",
  language: "en",
  timezone: "America/Los_Angeles",
}

type NotificationPrefs = {
  anomalyAlerts: boolean
  billReminders: boolean
  weeklyDigest: boolean
  monthlyReport: boolean
  investmentAlerts: boolean
  budgetWarnings: boolean
  emailNotifs: boolean
  pushNotifs: boolean
  smsNotifs: boolean
}

const initialNotifs: NotificationPrefs = {
  anomalyAlerts: true,
  billReminders: true,
  weeklyDigest: true,
  monthlyReport: true,
  investmentAlerts: true,
  budgetWarnings: true,
  emailNotifs: true,
  pushNotifs: true,
  smsNotifs: false,
}

const linkedAccounts = [
  { id: "1", name: "Chase Bank", type: "Checking", lastSync: "2 min ago", status: "connected" as const, lastFour: "4829" },
  { id: "2", name: "Bank of America", type: "Savings", lastSync: "5 min ago", status: "connected" as const, lastFour: "7713" },
  { id: "3", name: "Fidelity", type: "Brokerage", lastSync: "1 hr ago", status: "connected" as const, lastFour: "9201" },
  { id: "4", name: "Amex Gold", type: "Credit Card", lastSync: "15 min ago", status: "connected" as const, lastFour: "3054" },
  { id: "5", name: "Coinbase", type: "Crypto", lastSync: "N/A", status: "disconnected" as const, lastFour: "----" },
]

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="p-6 text-muted-foreground text-sm">Loading profile...</div>}>
      <ProfileContent />
    </Suspense>
  )
}

function ProfileContent() {
  const searchParams = useSearchParams()
  const tabFromUrl = searchParams.get("tab")
  const validTabs = ["personal", "security", "notifications", "accounts"]
  const initialTab = tabFromUrl && validTabs.includes(tabFromUrl) ? tabFromUrl : "personal"

  const [profile, setProfile] = useState<ProfileData>(initialProfile)
  const [notifs, setNotifs] = useState<NotificationPrefs>(initialNotifs)
  const [saving, setSaving] = useState(false)
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw] = useState("")
  const [confirmPw, setConfirmPw] = useState("")
  const [twoFaEnabled, setTwoFaEnabled] = useState(true)

  const profileCompletion = (() => {
    const fields = Object.values(profile)
    const filled = fields.filter((v) => v.trim().length > 0).length
    return Math.round((filled / fields.length) * 100)
  })()

  function handleSaveProfile() {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success("Profile updated successfully")
    }, 800)
  }

  function handleSavePassword() {
    if (!currentPw) { toast.error("Enter your current password"); return }
    if (newPw.length < 8) { toast.error("New password must be at least 8 characters"); return }
    if (newPw !== confirmPw) { toast.error("Passwords do not match"); return }
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setCurrentPw("")
      setNewPw("")
      setConfirmPw("")
      toast.success("Password changed successfully")
    }, 800)
  }

  function handleSaveNotifs() {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.success("Notification preferences saved")
    }, 600)
  }

  return (
    <main className="p-4 md:p-6 space-y-6">
      {/* Profile header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Profile Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your account, security, and preferences.</p>
        </div>
        <Badge variant="outline" className="w-fit border-primary/30 text-primary font-mono text-xs">
          Premium Plan
        </Badge>
      </div>

      {/* Profile completion card */}
      <Card className="border-border bg-card">
        <CardContent className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Avatar className="size-16 border-2 border-primary/30">
                <AvatarFallback className="bg-primary/20 text-primary text-xl font-semibold">JD</AvatarFallback>
              </Avatar>
              <button
                className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={() => toast.info("Avatar upload coming soon")}
                aria-label="Change avatar"
              >
                <Camera className="size-5 text-foreground" />
              </button>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">{profile.firstName} {profile.lastName}</h2>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Member since January 2025</p>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 min-w-[200px]">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Profile completion</span>
              <span className="text-xs font-mono font-medium text-foreground">{profileCompletion}%</span>
            </div>
            <Progress value={profileCompletion} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Main tabs */}
      <Tabs defaultValue={initialTab} className="space-y-4">
        <TabsList className="bg-secondary/50 border border-border">
          <TabsTrigger value="personal" className="text-xs data-[state=active]:bg-card data-[state=active]:text-foreground gap-1.5">
            <User className="size-3.5" />
            Personal
          </TabsTrigger>
          <TabsTrigger value="security" className="text-xs data-[state=active]:bg-card data-[state=active]:text-foreground gap-1.5">
            <Shield className="size-3.5" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="text-xs data-[state=active]:bg-card data-[state=active]:text-foreground gap-1.5">
            <Bell className="size-3.5" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="accounts" className="text-xs data-[state=active]:bg-card data-[state=active]:text-foreground gap-1.5">
            <CreditCard className="size-3.5" />
            Accounts
          </TabsTrigger>
        </TabsList>

        {/* ------- Personal Info Tab ------- */}
        <TabsContent value="personal" className="space-y-4">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground">Personal Information</CardTitle>
              <CardDescription className="text-muted-foreground">Update your name, contact info, and regional preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-xs text-muted-foreground">First Name</Label>
                  <Input
                    id="firstName"
                    value={profile.firstName}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    className="bg-secondary/50 border-border text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-xs text-muted-foreground">Last Name</Label>
                  <Input
                    id="lastName"
                    value={profile.lastName}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    className="bg-secondary/50 border-border text-foreground"
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Mail className="size-3" /> Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="bg-secondary/50 border-border text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Phone className="size-3" /> Phone
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="bg-secondary/50 border-border text-foreground"
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="size-3" /> Location
                  </Label>
                  <Input
                    id="location"
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="bg-secondary/50 border-border text-foreground"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="occupation" className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Briefcase className="size-3" /> Occupation
                  </Label>
                  <Input
                    id="occupation"
                    value={profile.occupation}
                    onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
                    className="bg-secondary/50 border-border text-foreground"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio" className="text-xs text-muted-foreground">Bio</Label>
                <textarea
                  id="bio"
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="flex w-full rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              </div>

              <Separator className="bg-border" />

              <div>
                <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-1.5">
                  <Globe className="size-3.5" /> Regional Preferences
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Currency</Label>
                    <Select value={profile.currency} onValueChange={(v) => setProfile({ ...profile, currency: v })}>
                      <SelectTrigger className="bg-secondary/50 border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="USD" className="text-popover-foreground">USD ($)</SelectItem>
                        <SelectItem value="EUR" className="text-popover-foreground">EUR</SelectItem>
                        <SelectItem value="GBP" className="text-popover-foreground">GBP</SelectItem>
                        <SelectItem value="INR" className="text-popover-foreground">INR</SelectItem>
                        <SelectItem value="JPY" className="text-popover-foreground">JPY</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Language</Label>
                    <Select value={profile.language} onValueChange={(v) => setProfile({ ...profile, language: v })}>
                      <SelectTrigger className="bg-secondary/50 border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="en" className="text-popover-foreground">English</SelectItem>
                        <SelectItem value="es" className="text-popover-foreground">Spanish</SelectItem>
                        <SelectItem value="fr" className="text-popover-foreground">French</SelectItem>
                        <SelectItem value="de" className="text-popover-foreground">German</SelectItem>
                        <SelectItem value="hi" className="text-popover-foreground">Hindi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Timezone</Label>
                    <Select value={profile.timezone} onValueChange={(v) => setProfile({ ...profile, timezone: v })}>
                      <SelectTrigger className="bg-secondary/50 border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        <SelectItem value="America/New_York" className="text-popover-foreground">Eastern</SelectItem>
                        <SelectItem value="America/Chicago" className="text-popover-foreground">Central</SelectItem>
                        <SelectItem value="America/Denver" className="text-popover-foreground">Mountain</SelectItem>
                        <SelectItem value="America/Los_Angeles" className="text-popover-foreground">Pacific</SelectItem>
                        <SelectItem value="Europe/London" className="text-popover-foreground">London</SelectItem>
                        <SelectItem value="Asia/Kolkata" className="text-popover-foreground">India</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={handleSaveProfile} disabled={saving} className="gap-1.5">
                  {saving ? <span className="size-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> : <Save className="size-3.5" />}
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ------- Security Tab ------- */}
        <TabsContent value="security" className="space-y-4">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <Lock className="size-4" /> Change Password
              </CardTitle>
              <CardDescription className="text-muted-foreground">Ensure your account stays secure with a strong password.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 max-w-md">
                <Label htmlFor="currentPw" className="text-xs text-muted-foreground">Current Password</Label>
                <div className="relative">
                  <Input
                    id="currentPw"
                    type={showCurrentPw ? "text" : "password"}
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    className="bg-secondary/50 border-border text-foreground pr-10"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    aria-label={showCurrentPw ? "Hide password" : "Show password"}
                  >
                    {showCurrentPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2 max-w-md">
                <Label htmlFor="newPw" className="text-xs text-muted-foreground">New Password</Label>
                <div className="relative">
                  <Input
                    id="newPw"
                    type={showNewPw ? "text" : "password"}
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    className="bg-secondary/50 border-border text-foreground pr-10"
                    placeholder="At least 8 characters"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowNewPw(!showNewPw)}
                    aria-label={showNewPw ? "Hide password" : "Show password"}
                  >
                    {showNewPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {newPw.length > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex gap-1 flex-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            newPw.length >= i * 3
                              ? newPw.length >= 12
                                ? "bg-success"
                                : newPw.length >= 8
                                  ? "bg-warning"
                                  : "bg-destructive"
                              : "bg-secondary"
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-[10px] font-medium ${
                      newPw.length >= 12 ? "text-success" : newPw.length >= 8 ? "text-warning" : "text-destructive"
                    }`}>
                      {newPw.length >= 12 ? "Strong" : newPw.length >= 8 ? "Medium" : "Weak"}
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-2 max-w-md">
                <Label htmlFor="confirmPw" className="text-xs text-muted-foreground">Confirm New Password</Label>
                <Input
                  id="confirmPw"
                  type="password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  className="bg-secondary/50 border-border text-foreground"
                  placeholder="Re-enter new password"
                />
                {confirmPw.length > 0 && newPw !== confirmPw && (
                  <p className="text-[11px] text-destructive">Passwords do not match</p>
                )}
                {confirmPw.length > 0 && newPw === confirmPw && (
                  <p className="text-[11px] text-success flex items-center gap-1"><Check className="size-3" /> Passwords match</p>
                )}
              </div>
              <Button onClick={handleSavePassword} disabled={saving} className="gap-1.5">
                {saving ? <span className="size-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> : <Lock className="size-3.5" />}
                {saving ? "Updating..." : "Update Password"}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <Smartphone className="size-4" /> Two-Factor Authentication
              </CardTitle>
              <CardDescription className="text-muted-foreground">Add an extra layer of security to your account.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-4">
                <div className="flex items-center gap-3">
                  <div className={`flex size-10 items-center justify-center rounded-full ${twoFaEnabled ? "bg-success/20" : "bg-secondary"}`}>
                    <Shield className={`size-5 ${twoFaEnabled ? "text-success" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {twoFaEnabled ? "2FA is enabled" : "2FA is disabled"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {twoFaEnabled ? "Your account is protected with an authenticator app" : "Enable to add an extra security layer"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={twoFaEnabled}
                  onCheckedChange={(v) => {
                    setTwoFaEnabled(v)
                    toast.success(v ? "Two-factor authentication enabled" : "Two-factor authentication disabled")
                  }}
                />
              </div>

              <Separator className="my-4 bg-border" />

              <div className="space-y-3">
                <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Sessions</h4>
                {[
                  { device: "MacBook Pro - Chrome", location: "San Francisco, CA", current: true, time: "Now" },
                  { device: "iPhone 15 - Safari", location: "San Francisco, CA", current: false, time: "2h ago" },
                ].map((s) => (
                  <div key={s.device} className="flex items-center justify-between rounded-md border border-border bg-secondary/20 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
                        {s.device.includes("MacBook") ? <Globe className="size-4 text-muted-foreground" /> : <Smartphone className="size-4 text-muted-foreground" />}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-foreground flex items-center gap-1.5">
                          {s.device}
                          {s.current && <Badge className="h-4 bg-success/20 text-success text-[9px] px-1.5 border-success/30">Current</Badge>}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{s.location} - {s.time}</p>
                      </div>
                    </div>
                    {!s.current && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-destructive hover:text-destructive hover:bg-destructive/10 h-7"
                        onClick={() => toast.success("Session revoked")}
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ------- Notifications Tab ------- */}
        <TabsContent value="notifications" className="space-y-4">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground">Alert Preferences</CardTitle>
              <CardDescription className="text-muted-foreground">Choose which finance events trigger a notification.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {([
                { key: "anomalyAlerts" as const, label: "Anomaly Alerts", desc: "Get alerted when unusual spending is detected" },
                { key: "billReminders" as const, label: "Bill Reminders", desc: "Reminders 3 days before a bill is due" },
                { key: "weeklyDigest" as const, label: "Weekly Digest", desc: "Summary of your weekly spending every Monday" },
                { key: "monthlyReport" as const, label: "Monthly AI Report", desc: "Your personalized finance health report" },
                { key: "investmentAlerts" as const, label: "Investment Alerts", desc: "Notifications when a holding moves more than 5%" },
                { key: "budgetWarnings" as const, label: "Budget Warnings", desc: "Alert when approaching 80% of category budget" },
              ]).map((item) => (
                <div key={item.key} className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch
                    checked={notifs[item.key]}
                    onCheckedChange={(v) => setNotifs({ ...notifs, [item.key]: v })}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground">Delivery Channels</CardTitle>
              <CardDescription className="text-muted-foreground">How you want to receive notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {([
                { key: "emailNotifs" as const, icon: Mail, label: "Email", desc: profile.email },
                { key: "pushNotifs" as const, icon: Bell, label: "Push Notifications", desc: "Browser and mobile push" },
                { key: "smsNotifs" as const, icon: Phone, label: "SMS", desc: profile.phone },
              ]).map((ch) => (
                <div key={ch.key} className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
                      <ch.icon className="size-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{ch.label}</p>
                      <p className="text-xs text-muted-foreground">{ch.desc}</p>
                    </div>
                  </div>
                  <Switch
                    checked={notifs[ch.key]}
                    onCheckedChange={(v) => setNotifs({ ...notifs, [ch.key]: v })}
                  />
                </div>
              ))}
              <div className="flex justify-end pt-2">
                <Button onClick={handleSaveNotifs} disabled={saving} className="gap-1.5">
                  {saving ? <span className="size-3.5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" /> : <Save className="size-3.5" />}
                  {saving ? "Saving..." : "Save Preferences"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ------- Linked Accounts Tab ------- */}
        <TabsContent value="accounts" className="space-y-4">
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground">Linked Financial Accounts</CardTitle>
              <CardDescription className="text-muted-foreground">Manage banks, brokerages, and credit cards connected to FinanceAI.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {linkedAccounts.map((acc) => (
                <div key={acc.id} className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-4 py-3 transition-colors hover:bg-secondary/40">
                  <div className="flex items-center gap-3">
                    <div className={`flex size-10 items-center justify-center rounded-full ${
                      acc.status === "connected" ? "bg-success/15" : "bg-secondary"
                    }`}>
                      <CreditCard className={`size-5 ${acc.status === "connected" ? "text-success" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground flex items-center gap-2">
                        {acc.name}
                        <span className="text-[10px] font-mono text-muted-foreground">****{acc.lastFour}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-2">
                        {acc.type}
                        <span className="text-muted-foreground/50">|</span>
                        {acc.status === "connected" ? (
                          <span className="text-success flex items-center gap-1">
                            <span className="size-1.5 rounded-full bg-success inline-block" /> Synced {acc.lastSync}
                          </span>
                        ) : (
                          <span className="text-destructive">Disconnected</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {acc.status === "connected" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-7"
                        onClick={() => toast.success(`${acc.name} disconnected`)}
                      >
                        Disconnect
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="text-xs h-7 gap-1"
                        onClick={() => toast.success(`${acc.name} reconnected`)}
                      >
                        <ExternalLink className="size-3" /> Reconnect
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full mt-2 border-dashed border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50 gap-1.5">
                <CreditCard className="size-3.5" /> Link New Account
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground flex items-center gap-2">
                <Palette className="size-4" /> Subscription & Data
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">Premium Plan</p>
                  <p className="text-xs text-muted-foreground">Unlimited AI reports, anomaly detection, and forecasting</p>
                </div>
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">Active</Badge>
              </div>
              <Separator className="bg-border" />
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" className="gap-1.5 flex-1 border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50" onClick={() => toast.success("Your data export has started. You'll receive an email shortly.")}>
                  <Download className="size-3.5" /> Export All Data
                </Button>
                <Button variant="outline" className="gap-1.5 flex-1 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => toast.error("Account deletion requires email confirmation. Check your inbox.")}>
                  <Trash2 className="size-3.5" /> Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  )
}
