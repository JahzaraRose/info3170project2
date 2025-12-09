"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NavHeader } from "@/components/nav-header"
import { ShieldCheck, Package, Clock, CheckCircle2, Eye } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import type { User } from "@/lib/types"
import { getClaims, getFoundItems } from "@/app/actions/claims"

export default function SecurityDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [pendingClaims, setPendingClaims] = useState<any[]>([])
  const [allClaims, setAllClaims] = useState<any[]>([])
  const [foundItems, setFoundItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser || currentUser.role !== "security") {
        router.push("/auth/login")
        return
      }
      setUser(currentUser)

      try {
        // Load claims
        const claims = await getClaims()
        setAllClaims(claims || [])
        setPendingClaims(claims?.filter((c: any) => c.status === "pending") || [])

        // Load found items
        const items = await getFoundItems()
        setFoundItems(items || [])
      } catch (error) {
        console.error("Error loading security dashboard data:", error)
      }

      setLoading(false)
    }

    loadData()
  }, [router])

  if (!user || loading) return null

  const stats = [
    {
      title: "Pending Claims",
      value: pendingClaims.length,
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      title: "Total Found Items",
      value: foundItems.length,
      icon: Package,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Items at Security",
      value: foundItems.filter((i) => i.handed_to_security).length,
      icon: ShieldCheck,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "All Claims",
      value: allClaims.length,
      icon: CheckCircle2,
      color: "text-accent-foreground",
      bgColor: "bg-accent/10",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-foreground">Security Dashboard</h1>
          <p className="text-muted-foreground">Manage claims and oversee the lost and found system</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="border-2">
              <CardContent className="flex items-center gap-4 p-6">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="space-y-6">
          <TabsList>
            <TabsTrigger value="pending">
              Pending Claims
              {pendingClaims.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {pendingClaims.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="all-claims">All Claims</TabsTrigger>
            <TabsTrigger value="found-items">Found Items</TabsTrigger>
          </TabsList>

          {/* Pending Claims */}
          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle>Pending Claims</CardTitle>
                <CardDescription>Review and verify ownership claims</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingClaims.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <CheckCircle2 className="mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="mb-2 text-sm font-medium text-foreground">No pending claims</p>
                    <p className="text-sm text-muted-foreground">New claims will appear here for review</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingClaims.map((claim) => {
                      const item = foundItems.find((i) => i.id === claim.found_item_id)
                      return (
                        <div
                          key={claim.id}
                          className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex items-center gap-2">
                              <h3 className="font-semibold text-foreground">{item?.item_name || "Unknown Item"}</h3>
                              <Badge variant="secondary" className="text-xs">
                                {item?.category}
                              </Badge>
                            </div>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <p>
                                <strong>Claimant:</strong> {claim.claimant_name}
                              </p>
                              <p className="break-words">
                                <strong>Email:</strong> {claim.claimant_email}
                              </p>
                              <p>
                                <strong>Submitted:</strong> {new Date(claim.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 sm:flex-col sm:items-end lg:flex-row">
                            <Badge className="bg-warning text-warning-foreground">{claim.status}</Badge>
                            <Link href={`/dashboard/security/claim/${claim.id}`}>
                              <Button size="sm" className="w-full sm:w-auto">
                                <Eye className="mr-2 h-4 w-4" />
                                Review
                              </Button>
                            </Link>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Claims */}
          <TabsContent value="all-claims">
            <Card>
              <CardHeader>
                <CardTitle>All Claims</CardTitle>
                <CardDescription>View claim history and status</CardDescription>
              </CardHeader>
              <CardContent>
                {allClaims.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Package className="mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">No claims submitted yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {allClaims.map((claim) => {
                      const item = foundItems.find((i) => i.id === claim.found_item_id)
                      return (
                        <div
                          key={claim.id}
                          className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex items-center gap-2">
                              <h3 className="truncate font-semibold text-foreground">
                                {item?.item_name || "Unknown Item"}
                              </h3>
                            </div>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <p className="truncate">
                                <strong>Claimant:</strong> {claim.claimant_name}
                              </p>
                              <p>
                                <strong>Submitted:</strong> {new Date(claim.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 sm:flex-col sm:items-end lg:flex-row">
                            <Badge
                              className={
                                claim.status === "approved"
                                  ? "bg-success text-success-foreground"
                                  : claim.status === "rejected"
                                    ? "bg-destructive text-destructive-foreground"
                                    : "bg-warning text-warning-foreground"
                              }
                            >
                              {claim.status}
                            </Badge>
                            <Link href={`/dashboard/security/claim/${claim.id}`}>
                              <Button size="sm" variant="outline" className="w-full bg-transparent sm:w-auto">
                                <Eye className="mr-2 h-4 w-4" />
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Found Items */}
          <TabsContent value="found-items">
            <Card>
              <CardHeader>
                <CardTitle>Found Items Database</CardTitle>
                <CardDescription>All items reported as found on campus</CardDescription>
              </CardHeader>
              <CardContent>
                {foundItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Package className="mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">No found items reported yet</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {foundItems.map((item) => (
                      <Card key={item.id} className="overflow-hidden">
                        <div className="h-40 w-full">
                          <div className="flex h-full w-full items-center justify-center bg-muted">
                            <Package className="h-12 w-12 text-muted-foreground" />
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <div className="mb-2 flex items-start justify-between">
                            <h3 className="font-semibold text-foreground">{item.item_name}</h3>
                            <Badge variant="secondary" className="text-xs">
                              {item.category}
                            </Badge>
                          </div>
                          <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{item.found_location}</span>
                            {item.handed_to_security && (
                              <Badge className="bg-success/10 text-success">At Security</Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
