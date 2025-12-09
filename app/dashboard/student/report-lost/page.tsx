"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { NavHeader } from "@/components/nav-header"
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import type { ItemCategory, Priority, User } from "@/lib/types"
import { CAMPUS_LOCATIONS } from "@/lib/types"
import { createLostItem } from "@/app/actions/items"
import Link from "next/link"

export default function ReportLostPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [itemName, setItemName] = useState("")
  const [category, setCategory] = useState<ItemCategory>("other")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [dateLost, setDateLost] = useState("")
  const [priority, setPriority] = useState<Priority>("normal")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadUser() {
      const currentUser = await getCurrentUser()
      if (!currentUser || currentUser.role !== "student") {
        router.push("/auth/login")
        return
      }
      setUser(currentUser)
    }
    loadUser()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!itemName || !category || !description || !location || !dateLost) {
      setError("Please fill in all required fields")
      setLoading(false)
      return
    }

    if (!user) {
      setError("You must be logged in to report an item")
      setLoading(false)
      return
    }

    try {
      await createLostItem({
        item_name: itemName,
        category,
        description,
        last_seen_location: location,
        last_seen_date: dateLost,
        contact_info: user.email,
        additional_details: priority === "high" ? "High Priority Item" : null,
      })

      setSuccess(true)

      setTimeout(() => {
        router.push("/dashboard/student")
      }, 2000)
    } catch (error: any) {
      setError(error.message || "Failed to report item")
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  if (success) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader user={user} />
        <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
          <Card className="border-2 border-success">
            <CardContent className="flex flex-col items-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <h2 className="mb-2 text-2xl font-bold text-foreground">Item Reported Successfully</h2>
              <p className="mb-6 text-center text-muted-foreground">
                Your lost item has been added to the system. You'll be notified if a match is found.
              </p>
              <Button onClick={() => router.push("/dashboard/student")}>Return to Dashboard</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/dashboard/student">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="mb-2 text-3xl font-bold text-foreground">Report Lost Item</h1>
          <p className="text-muted-foreground">Provide details to help us find your item</p>
        </div>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>Item Details</CardTitle>
            <CardDescription>Be as specific as possible to increase chances of recovery</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="itemName">Item Name *</Label>
                <Input
                  id="itemName"
                  placeholder="e.g., Black iPhone 15 Pro"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as ItemCategory)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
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
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Include identifying features, brand, color, condition, etc."
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location">Last Seen Location *</Label>
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {CAMPUS_LOCATIONS.map((loc) => (
                        <SelectItem key={loc} value={loc}>
                          {loc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateLost">Date Lost *</Label>
                  <Input
                    id="dateLost"
                    type="date"
                    value={dateLost}
                    onChange={(e) => setDateLost(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Submitting..." : "Report Lost Item"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
