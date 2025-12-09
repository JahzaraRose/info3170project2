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
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { NavHeader } from "@/components/nav-header"
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react"
import { createFoundItem } from "@/app/actions/items"
import { getCurrentUser } from "@/app/actions/auth"
import type { ItemCategory, User } from "@/lib/types"
import { CAMPUS_LOCATIONS } from "@/lib/types"
import Link from "next/link"

export default function ReportFoundPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [itemName, setItemName] = useState("")
  const [category, setCategory] = useState<ItemCategory>("other")
  const [description, setDescription] = useState("")
  const [condition, setCondition] = useState("")
  const [location, setLocation] = useState("")
  const [dateFound, setDateFound] = useState("")
  const [droppedOff, setDroppedOff] = useState(false)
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

    if (!itemName || !category || !description || !condition || !location || !dateFound) {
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
      const currentLocation = droppedOff ? "UWI Security Office" : location

      await createFoundItem({
        item_name: itemName,
        category,
        description,
        found_location: location,
        current_location: currentLocation,
        found_date: dateFound,
        additional_details: condition,
        handed_to_security: droppedOff,
        status: "unclaimed",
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
              <h2 className="mb-2 text-2xl font-bold text-foreground">Found Item Reported</h2>
              <p className="mb-6 text-center text-muted-foreground">
                Thank you for helping! The item is now listed and the owner will be notified.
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
          <h1 className="mb-2 text-3xl font-bold text-foreground">Report Found Item</h1>
          <p className="text-muted-foreground">Help someone recover their lost item</p>
        </div>

        <Card className="border-2">
          <CardHeader>
            <CardTitle>Found Item Details</CardTitle>
            <CardDescription>Provide clear details to help match with the owner</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="itemName">Item Name *</Label>
                <Input
                  id="itemName"
                  placeholder="e.g., Student ID Card"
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
                  placeholder="Include identifying features, brand, color, etc."
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="condition">Condition *</Label>
                <Input
                  id="condition"
                  placeholder="e.g., Good condition, screen cracked, wet"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location">Found Location *</Label>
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
                  <Label htmlFor="dateFound">Date Found *</Label>
                  <Input
                    id="dateFound"
                    type="date"
                    value={dateFound}
                    onChange={(e) => setDateFound(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="droppedOff"
                  checked={droppedOff}
                  onCheckedChange={(checked) => setDroppedOff(!!checked)}
                />
                <Label htmlFor="droppedOff" className="cursor-pointer text-sm font-normal">
                  I have dropped off this item at the UWI Security Office
                </Label>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Submitting..." : "Report Found Item"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
