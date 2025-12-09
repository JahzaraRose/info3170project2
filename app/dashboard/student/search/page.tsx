"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { NavHeader } from "@/components/nav-header"
import { ArrowLeft, Search, Package, Filter } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import type { ItemCategory } from "@/lib/types"
import { CAMPUS_LOCATIONS } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"

export default function SearchItemsPage() {
  const router = useRouter()
  const [user, setUser] = useState<any | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [category, setCategory] = useState<ItemCategory | "all">("all")
  const [location, setLocation] = useState<string>("all")
  const [unclaimedOnly, setUnclaimedOnly] = useState(false)
  const [allFoundItems, setAllFoundItems] = useState<any[]>([])
  const [filteredItems, setFilteredItems] = useState<any[]>([])

  useEffect(() => {
    async function loadUser() {
      const currentUser = await getCurrentUser()
      if (!currentUser || currentUser.role !== "student") {
        router.push("/auth/login")
        return
      }
      setUser(currentUser)

      // Load found items
      const supabase = createClient()
      const { data, error } = await supabase.from("found_items").select("*").order("created_at", { ascending: false })

      if (!error && data) {
        setAllFoundItems(data)
        setFilteredItems(data)
      }
    }

    loadUser()
  }, [router])

  useEffect(() => {
    // Apply filters
    let results = [...allFoundItems]

    if (searchQuery) {
      results = results.filter(
        (item) =>
          item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    if (category !== "all") {
      results = results.filter((item) => item.category === category)
    }

    if (location !== "all") {
      results = results.filter((item) => item.found_location === location)
    }

    if (unclaimedOnly) {
      results = results.filter((item) => item.status === "unclaimed")
    }

    setFilteredItems(results)
  }, [searchQuery, category, location, unclaimedOnly, allFoundItems])

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/dashboard/student">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="mb-2 text-3xl font-bold text-foreground">Search Found Items</h1>
          <p className="text-muted-foreground">Browse items found on campus</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Filters */}
          <Card className="h-fit lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Filter className="h-4 w-4" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search</Label>
                <Input
                  id="search"
                  placeholder="Item name or description"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as ItemCategory | "all")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="electronics">Electronics</SelectItem>
                    <SelectItem value="id-cards">ID Cards</SelectItem>
                    <SelectItem value="books">Books</SelectItem>
                    <SelectItem value="clothing">Clothing</SelectItem>
                    <SelectItem value="accessories">Accessories</SelectItem>
                    <SelectItem value="bags">Bags</SelectItem>
                    <SelectItem value="keys">Keys</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {CAMPUS_LOCATIONS.map((loc) => (
                      <SelectItem key={loc} value={loc}>
                        {loc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="unclaimed"
                  checked={unclaimedOnly}
                  onCheckedChange={(checked) => setUnclaimedOnly(!!checked)}
                />
                <Label htmlFor="unclaimed" className="cursor-pointer text-sm font-normal">
                  Unclaimed only
                </Label>
              </div>

              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => {
                  setSearchQuery("")
                  setCategory("all")
                  setLocation("all")
                  setUnclaimedOnly(false)
                }}
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Found Items ({filteredItems.length})</CardTitle>
                <CardDescription>Click on an item to view details and submit a claim</CardDescription>
              </CardHeader>
              <CardContent>
                {filteredItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Search className="mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="mb-2 text-sm font-medium text-foreground">No items found</p>
                    <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {filteredItems.map((item) => (
                      <Link key={item.id} href={`/dashboard/student/item/${item.id}`}>
                        <Card className="cursor-pointer transition-all hover:border-primary hover:shadow-md">
                          <CardContent className="p-4">
                            <div className="mb-3">
                              <div className="flex h-40 w-full items-center justify-center rounded-lg bg-muted">
                                <Package className="h-12 w-12 text-muted-foreground" />
                              </div>
                            </div>
                            <div className="mb-2 flex items-start justify-between">
                              <h3 className="font-semibold text-foreground">{item.item_name}</h3>
                              <Badge variant="secondary" className="text-xs">
                                {item.category}
                              </Badge>
                            </div>
                            <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>{item.found_location}</span>
                              <span>{new Date(item.found_date).toLocaleDateString()}</span>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
