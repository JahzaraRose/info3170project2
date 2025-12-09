"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { NavHeader } from "@/components/nav-header"
import { BarChart3, TrendingUp, Package, CheckCircle2, Users, AlertCircle } from "lucide-react"
import type { LostItem, FoundItem, Claim, ItemCategory, User } from "@/lib/types"
import { getCurrentUser } from "@/app/actions/auth"
import { getLostItems, getFoundItems } from "@/app/actions/items"
import { getClaims } from "@/app/actions/claims"

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [lostItems, setLostItems] = useState<LostItem[]>([])
  const [foundItems, setFoundItems] = useState<FoundItem[]>([])
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser || currentUser.role !== "admin") {
        router.push("/auth/login")
        return
      }
      setUser(currentUser)

      const [lost, found, claimsData] = await Promise.all([getLostItems(), getFoundItems(), getClaims(currentUser.id)])

      setLostItems(lost)
      setFoundItems(found)
      setClaims(claimsData)
      setLoading(false)
    }

    loadData()
  }, [router])

  if (!user || loading) return null

  // Calculate analytics
  const totalLostItems = lostItems.length
  const totalFoundItems = foundItems.length
  const approvedClaims = claims.filter((c) => c.status === "approved").length
  const recoveryRate = totalLostItems > 0 ? ((approvedClaims / totalLostItems) * 100).toFixed(1) : "0"

  // Category breakdown
  const categoryCount: Record<ItemCategory, number> = {
    electronics: 0,
    "id-cards": 0,
    books: 0,
    clothing: 0,
    accessories: 0,
    bags: 0,
    keys: 0,
    other: 0,
  }

  lostItems.forEach((item) => {
    categoryCount[item.category] = (categoryCount[item.category] || 0) + 1
  })

  const sortedCategories = Object.entries(categoryCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  const totalUsers = 0 // Placeholder

  // Claim status breakdown
  const pendingClaims = claims.filter((c) => c.status === "pending").length
  const rejectedClaims = claims.filter((c) => c.status === "rejected").length

  // Recent activity (last 30 days simulation)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const recentLostItems = lostItems.filter((item) => new Date(item.createdAt) > thirtyDaysAgo).length
  const recentFoundItems = foundItems.filter((item) => new Date(item.createdAt) > thirtyDaysAgo).length
  const recentClaims = claims.filter((claim) => new Date(claim.createdAt) > thirtyDaysAgo).length

  const stats = [
    {
      title: "Total Lost Items",
      value: totalLostItems,
      icon: AlertCircle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      change: `+${recentLostItems} this month`,
    },
    {
      title: "Total Found Items",
      value: totalFoundItems,
      icon: Package,
      color: "text-primary",
      bgColor: "bg-primary/10",
      change: `+${recentFoundItems} this month`,
    },
    {
      title: "Items Returned",
      value: approvedClaims,
      icon: CheckCircle2,
      color: "text-success",
      bgColor: "bg-success/10",
      change: `${recoveryRate}% recovery rate`,
    },
    {
      title: "Total Claims",
      value: claims.length,
      icon: Users,
      color: "text-accent-foreground",
      bgColor: "bg-accent/10",
      change: `${pendingClaims} pending`,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and analytics</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stat.value}</p>
                    <p className="mt-2 flex items-center text-xs text-muted-foreground">
                      <TrendingUp className="mr-1 h-3 w-3" />
                      {stat.change}
                    </p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Most Lost Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Most Commonly Lost Items
              </CardTitle>
              <CardDescription>Top 5 categories by volume</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sortedCategories.map(([category, count]) => {
                  const percentage = totalLostItems > 0 ? ((count / totalLostItems) * 100).toFixed(0) : 0
                  return (
                    <div key={category}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium capitalize text-foreground">{category.replace("-", " ")}</span>
                        <span className="text-muted-foreground">
                          {count} items ({percentage}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recovery Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Recovery Performance
              </CardTitle>
              <CardDescription>System effectiveness metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Recovery Rate</span>
                    <span className="text-2xl font-bold text-success">{recoveryRate}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-success transition-all"
                      style={{ width: `${recoveryRate}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {approvedClaims} out of {totalLostItems} lost items successfully returned
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-warning">{pendingClaims}</p>
                    <p className="text-xs text-muted-foreground">Pending</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-success">{approvedClaims}</p>
                    <p className="text-xs text-muted-foreground">Approved</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-destructive">{rejectedClaims}</p>
                    <p className="text-xs text-muted-foreground">Rejected</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                30-Day Activity
              </CardTitle>
              <CardDescription>Recent platform usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center justify-between rounded-lg bg-destructive/10 p-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-8 w-8 text-destructive" />
                    <div>
                      <p className="font-semibold text-foreground">Lost Items</p>
                      <p className="text-sm text-muted-foreground">This month</p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-destructive">{recentLostItems}</p>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-primary/10 p-4">
                  <div className="flex items-center gap-3">
                    <Package className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">Found Items</p>
                      <p className="text-sm text-muted-foreground">This month</p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-primary">{recentFoundItems}</p>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-success/10 p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-8 w-8 text-success" />
                    <div>
                      <p className="font-semibold text-foreground">Claims</p>
                      <p className="text-sm text-muted-foreground">This month</p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-success">{recentClaims}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
