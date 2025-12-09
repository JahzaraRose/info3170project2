"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { NavHeader } from "@/components/nav-header"
import { Plus, Search, Package, Clock, CheckCircle2, AlertCircle, MessageCircle } from "lucide-react"
import { getLostItems } from "@/app/actions/items"
import { getClaims } from "@/app/actions/claims"
import { getChatThreads, getUnreadMessageCount } from "@/app/actions/chat"
import { getCurrentUser } from "@/app/actions/auth"

export default function StudentDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [myLostItems, setMyLostItems] = useState<any[]>([])
  const [myClaims, setMyClaims] = useState<any[]>([])
  const [myChats, setMyChats] = useState<any[]>([])
  const [unreadChats, setUnreadChats] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      console.log("[v0] Loading student dashboard...")

      const currentUser = await getCurrentUser()

      if (!currentUser || currentUser.role !== "student") {
        router.push("/auth/login")
        return
      }

      console.log("[v0] User loaded:", currentUser.email, "Role:", currentUser.role)
      setUser(currentUser)

      try {
        console.log("[v0] Fetching lost items...")
        const lostItems = await getLostItems(currentUser.id)
        setMyLostItems(lostItems || [])
        console.log("[v0] Lost items loaded:", lostItems?.length || 0)

        console.log("[v0] Fetching claims...")
        const claims = await getClaims(currentUser.id, "student")
        setMyClaims(claims || [])
        console.log("[v0] Claims loaded:", claims?.length || 0)

        console.log("[v0] Fetching chat threads...")
        // server actions already know the current user, no args needed
        const chatThreads = await getChatThreads()
        setMyChats(chatThreads || [])
        console.log("[v0] Chat threads loaded:", chatThreads?.length || 0)

        console.log("[v0] Fetching unread message count...")
        const unreadCount = await getUnreadMessageCount()
        setUnreadChats(unreadCount || 0)
        console.log("[v0] Unread messages:", unreadCount || 0)
      } catch (error) {
        console.error("[v0] Error loading dashboard data:", error)
      }

      console.log("[v0] Dashboard data loading complete")
      setLoading(false)
    }

    loadData()
  }, [router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "lost":
        return "bg-destructive text-destructive-foreground"
      case "matched":
        return "bg-warning text-warning-foreground"
      case "under-review":
        return "bg-warning text-warning-foreground"
      case "approved":
        return "bg-success text-success-foreground"
      case "collected":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-secondary text-secondary-foreground"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8 sm:mb-12">
          <h1 className="mb-2 text-3xl font-bold text-foreground sm:text-4xl">
            Welcome back, {user?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Student"}
          </h1>
          <p className="text-lg text-muted-foreground sm:text-xl">
            Manage your lost items and search for found items on campus.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/dashboard/student/report-lost">
            <Card className="cursor-pointer border-2 transition-all hover:border-primary hover:shadow-md">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10">
                  <AlertCircle className="h-6 w-6 text-destructive" />
                </div>
                <CardTitle className="text-lg">Report Lost Item</CardTitle>
                <CardDescription>Can&apos;t find something? Report it here</CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/dashboard/student/report-found">
            <Card className="cursor-pointer border-2 transition-all hover:border-primary hover:shadow-md">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-success/10">
                  <Plus className="h-6 w-6 text-success" />
                </div>
                <CardTitle className="text-lg">Report Found Item</CardTitle>
                <CardDescription>Found something? Help return it</CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/dashboard/student/search">
            <Card className="cursor-pointer border-2 transition-all hover:border-primary hover:shadow-md">
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Search className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Search Items</CardTitle>
                <CardDescription>Browse found items database</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* My Chats */}
        {myChats.length > 0 && (
          <Card className="mb-8 sm:mb-12">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
                <MessageCircle className="h-6 w-6 sm:h-8 sm:w-8" />
                Active Chats
                {unreadChats > 0 && (
                  <Badge className="bg-primary text-primary-foreground">
                    {unreadChats} unread
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Chat with security about your approved claims
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {myChats.map((chat) => (
                  <Link
                    key={chat.id}
                    href={`/chat/${chat.id}`}
                    className="block"
                  >
                    <div className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:border-primary hover:bg-muted hover:shadow-sm cursor-pointer">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <MessageCircle className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-foreground truncate">
                            Chat with Security
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            Re: {chat.item_name || "Item"}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="flex-shrink-0">
                        Open
                      </Button>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* My Lost Items */}
        <Card className="mb-8 sm:mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
              <Package className="h-6 w-6 sm:h-8 sm:w-8" />
              My Lost Items
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Track the status of items you&apos;ve reported as lost
            </CardDescription>
          </CardHeader>
          <CardContent>
            {myLostItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 sm:py-16">
                <Package className="mb-4 h-16 w-16 text-muted-foreground sm:mb-6 sm:h-20 sm:w-20" />
                <p className="mb-2 text-sm font-medium text-foreground sm:text-base">
                  No lost items reported
                </p>
                <p className="mb-4 text-sm text-muted-foreground sm:text-base">
                  When you report a lost item, it will appear here
                </p>
                <Link href="/dashboard/student/report-lost">
                  <Button size="sm" className="sm:size-default">
                    Report Lost Item
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myLostItems.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-start sm:gap-4"
                  >
                    <div className="flex-shrink-0">
                      {item.photoUrl ? (
                        <img
                          src={item.photoUrl || "/placeholder.svg"}
                          alt={item.itemName}
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                          <Package className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <h3 className="truncate font-semibold text-foreground">
                          {item.itemName}
                        </h3>
                        {item.priority === "high" && (
                          <Badge variant="destructive" className="text-xs">
                            High Priority
                          </Badge>
                        )}
                      </div>
                      <p className="mb-2 line-clamp-2 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="truncate">Case #{item.caseId}</span>
                        <span className="hidden sm:inline">•</span>
                        <span className="truncate">{item.lastSeenLocation}</span>
                        <span className="hidden sm:inline">•</span>
                        <span className="whitespace-nowrap">
                          {new Date(item.lastSeenDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <Badge className={`flex-shrink-0 ${getStatusColor(item.status)}`}>
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Claims */}
        <Card className="mb-8 sm:mb-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
              <CheckCircle2 className="h-6 w-6 sm:h-8 sm:w-8" />
              My Claims
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Track your item claim requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {myClaims.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 sm:py-16">
                <Clock className="mb-4 h-16 w-16 text-muted-foreground sm:mb-6 sm:h-20 sm:w-20" />
                <p className="mb-2 text-sm font-medium text-foreground sm:text-base">
                  No active claims
                </p>
                <p className="text-sm text-muted-foreground sm:text-base">
                  Submit a claim when you find a match for your lost item
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myClaims.map((claim) => (
                  <div
                    key={claim.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4"
                  >
                    <div>
                      <p className="mb-1 font-semibold text-foreground">
                        Claim #{String(claim.id).slice(-8)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Submitted{" "}
                        {new Date(claim.created_at || claim.createdAt).toLocaleDateString()}
                      </p>
                    </div>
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
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
