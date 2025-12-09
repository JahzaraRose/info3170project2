"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Search, Package, Filter, Lock } from "lucide-react"
import type { FoundItem, ItemCategory } from "@/lib/types"
import { CAMPUS_LOCATIONS } from "@/lib/types"
import Image from "next/image"
import { getFoundItems } from "@/app/actions/items"

export default function PublicBrowsePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [category, setCategory] = useState<ItemCategory | "all">("all")
  const [location, setLocation] = useState<string>("all")
  const [unclaimedOnly, setUnclaimedOnly] = useState(true) // Default to unclaimed only
  const [allFoundItems, setAllFoundItems] = useState<FoundItem[]>([])
  const [filteredItems, setFilteredItems] = useState<FoundItem[]>([])

  useEffect(() => {
    async function loadFoundItems() {
      const data = await getFoundItems()

      if (data) {
        const items: FoundItem[] = data.map((item) => ({
          id: item.id,
          reportedBy: item.reported_by,
          reporterName: "",
          itemName: item.item_name,
          category: item.category,
          description: item.description,
          condition: "",
          foundLocation: item.found_location,
          foundDate: item.found_date,
          photoUrl: undefined,
          status: item.status === "unclaimed" ? "found" : "found",
          droppedOffAtSecurity: item.handed_to_security,
          createdAt: item.created_at,
          updatedAt: item.created_at,
        }))
        setAllFoundItems(items)
      }
    }

    loadFoundItems()
  }, [])

  useEffect(() => {
    // Apply filters
    let results = [...allFoundItems]

    if (searchQuery) {
      results = results.filter(
        (item) =>
          item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    if (category !== "all") {
      results = results.filter((item) => item.category === category)
    }

    if (location !== "all") {
      results = results.filter((item) => item.foundLocation === location)
    }

    if (unclaimedOnly) {
      results = results.filter((item) => item.status === "found")
    }

    setFilteredItems(results)
  }, [searchQuery, category, location, unclaimedOnly, allFoundItems])

  return (
    <div className="min-h-screen bg-background">
      {/* Simple Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/unifind-logo.png" alt="UniFind" width={40} height={40} className="h-8 w-8 sm:h-10 sm:w-10" />
            <span className="text-lg font-bold text-foreground sm:text-xl">UniFind</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="sm">Create Account</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <h1 className="mb-2 text-2xl font-bold text-foreground sm:text-3xl">Browse Found Items</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            View items found on campus. Sign in to claim an item or report lost/found items.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Filters */}
          <Card className="h-fit lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Filter className="h-4 w-4" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="search" className="text-sm">
                  Search
                </Label>
                <Input
                  id="search"
                  placeholder="Item name or description"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm">
                  Category
                </Label>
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
                <Label htmlFor="location" className="text-sm">
                  Location
                </Label>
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
                  setUnclaimedOnly(true)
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
                <CardTitle className="text-lg sm:text-xl">Found Items ({filteredItems.length})</CardTitle>
                <CardDescription className="text-sm">
                  Create an account to claim items or report lost/found items
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Search className="mb-4 h-12 w-12 text-muted-foreground" />
                    <p className="mb-2 text-sm font-medium text-foreground">No items found</p>
                    <p className="text-sm text-muted-foreground">Try adjusting your filters</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredItems.map((item) => (
                      <Card key={item.id} className="transition-all hover:border-primary hover:shadow-md">
                        <CardContent className="p-3 sm:p-4">
                          <div className="mb-3">
                            {item.photoUrl ? (
                              <img
                                src={item.photoUrl || "/placeholder.svg"}
                                alt={item.itemName}
                                className="h-32 w-full rounded-lg object-cover sm:h-40"
                              />
                            ) : (
                              <div className="flex h-32 w-full items-center justify-center rounded-lg bg-muted sm:h-40">
                                <Package className="h-10 w-10 text-muted-foreground sm:h-12 sm:w-12" />
                              </div>
                            )}
                          </div>
                          <div className="mb-2 flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-foreground line-clamp-1 sm:text-base">
                              {item.itemName}
                            </h3>
                            <Badge variant="secondary" className="shrink-0 text-xs">
                              {item.category}
                            </Badge>
                          </div>
                          <p className="mb-3 line-clamp-2 text-xs text-muted-foreground sm:text-sm">
                            {item.description}
                          </p>
                          <div className="mb-3 flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                            <span className="line-clamp-1">{item.foundLocation}</span>
                            <span className="shrink-0">{new Date(item.foundDate).toLocaleDateString()}</span>
                          </div>
                          <Link href="/auth/login">
                            <Button size="sm" className="w-full bg-transparent" variant="outline">
                              <Lock className="mr-2 h-3 w-3" />
                              Sign In to Claim
                            </Button>
                          </Link>
                        </CardContent>
                      </Card>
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
