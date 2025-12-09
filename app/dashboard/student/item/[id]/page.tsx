"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { NavHeader } from "@/components/nav-header"
import { ArrowLeft, Package, MapPin, Calendar, AlertCircle, Shield } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import { getFoundItemById } from "@/app/actions/claims"

type User = Awaited<ReturnType<typeof getCurrentUser>>

export default function ItemDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params) // ✅ unwrap params
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [item, setItem] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser || currentUser.role !== "student") {
        router.push("/auth/login")
        return
      }
      setUser(currentUser)

      // Load item details
      const foundItem = await getFoundItemById(id) // ✅ use unwrapped id
      setItem(foundItem)
      setLoading(false)
    }

    loadData()
  }, [router, id]) // ✅ depend on id, not params.id

  if (!user || loading) return null

  if (!item) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader user={user} />
        <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="flex flex-col items-center py-12">
              <Package className="mb-4 h-12 w-12 text-muted-foreground" />
              <h2 className="mb-2 text-xl font-bold text-foreground">Item Not Found</h2>
              <p className="mb-6 text-muted-foreground">This item may have been removed or claimed.</p>
              <Link href="/dashboard/student/search">
                <Button>Back to Search</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      electronics: "bg-primary/10 text-primary",
      "id-cards": "bg-destructive/10 text-destructive",
      books: "bg-success/10 text-success",
      clothing: "bg-warning/10 text-warning",
      accessories: "bg-accent/10 text-accent-foreground",
      bags: "bg-primary/10 text-primary",
      keys: "bg-warning/10 text-warning",
      other: "bg-secondary text-secondary-foreground",
    }
    return colors[category] || colors.other
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/dashboard/student/search">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Search
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Item Details */}
          <Card className="border-2 lg:col-span-2">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">{item.item_name}</CardTitle>
                  <CardDescription>Found item details</CardDescription>
                </div>
                <Badge className={getCategoryColor(item.category)}>{item.category}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Photo Placeholder */}
              <div className="flex h-80 w-full items-center justify-center rounded-lg bg-muted">
                <Package className="h-24 w-24 text-muted-foreground" />
              </div>

              {/* Description */}
              <div>
                <h3 className="mb-2 font-semibold text-foreground">Description</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>

              <Separator />

              {/* Location & Date */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="mb-1 text-sm font-semibold text-foreground">Found Location</p>
                    <p className="text-sm text-muted-foreground">{item.found_location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="mb-1 text-sm font-semibold text-foreground">Date Found</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(item.found_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Current Location */}
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="mb-1 text-sm font-semibold text-foreground">Current Location</p>
                  <p className="text-sm text-muted-foreground">{item.current_location}</p>
                </div>
              </div>

              {/* Security Status */}
              {item.handed_to_security && (
                <div className="rounded-lg bg-success/10 p-4">
                  <div className="flex items-center gap-2 text-success">
                    <Shield className="h-5 w-5" />
                    <p className="text-sm font-semibold">Secured at UWI Security Office</p>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    This item has been handed to campus security for safekeeping
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Claim Action */}
          <Card className="h-fit border-2">
            <CardHeader>
              <CardTitle className="text-lg">Is This Your Item?</CardTitle>
              <CardDescription>Submit a claim to recover it</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-4">
                <div className="mb-3 flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-5 w-5 text-primary" />
                  <div>
                    <p className="mb-1 text-sm font-semibold text-foreground">Verification Required</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      You'll need to answer verification questions to prove ownership. Campus security will review your
                      claim.
                    </p>
                  </div>
                </div>
              </div>

              {item.status === "unclaimed" ? (
                <Link href={`/dashboard/student/claim/${item.id}`}>
                  <Button className="w-full">Submit Claim</Button>
                </Link>
              ) : (
                <div className="text-center">
                  <Badge variant="secondary" className="mb-2">
                    {item.status}
                  </Badge>
                  <p className="text-xs text-muted-foreground">This item is no longer available for claims</p>
                </div>
              )}

              <Separator />

              <div className="space-y-2 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">What happens next?</p>
                <ol className="ml-4 list-decimal space-y-1">
                  <li>Submit your claim with verification answers</li>
                  <li>Security reviews your claim (1-2 days)</li>
                  <li>If approved, pick up at Security Office</li>
                  <li>Bring your ID for collection</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
