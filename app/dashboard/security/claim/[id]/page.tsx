"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { NavHeader } from "@/components/nav-header"
import {
  ArrowLeft,
  Package,
  UserIcon,
  Mail,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Trash2,
  MessageCircle,
} from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import { getClaimById, getFoundItemById } from "@/app/actions/claims"
import { updateClaimStatus, deleteFoundItem } from "@/app/actions/security"
import { createOrGetChatThread } from "@/app/actions/chat"

// Local user type for this page (matches what NavHeader expects)
type AuthUser = {
  id: string
  email: string
  full_name: string
  role: string
  name?: string
}

export default function ReviewClaimPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params) // unwrap params to get claim id

  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [claim, setClaim] = useState<any | null>(null)
  const [item, setItem] = useState<any | null>(null)
  const [reviewNotes, setReviewNotes] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser || currentUser.role !== "security") {
        router.push("/auth/login")
        return
      }

      // We know currentUser has full_name, so cast to AuthUser
      setUser(currentUser as AuthUser)

      try {
        // Load claim using unwrapped id
        const foundClaim = await getClaimById(id)

        if (foundClaim) {
          setClaim(foundClaim)
          setReviewNotes(foundClaim.review_notes || "")

          const relatedItem = await getFoundItemById(foundClaim.found_item_id)
          setItem(relatedItem || null)
        }
      } catch (error) {
        console.error("Error loading claim data:", error)
      }

      setLoading(false)
    }

    loadData()
  }, [router, id])

  const handleApprove = async () => {
    if (!claim || !item || !user) return

    setSubmitting(true)

    try {
      await updateClaimStatus(claim.id, "approved", reviewNotes)

      setTimeout(() => {
        router.push("/dashboard/security")
      }, 1000)
    } catch (error) {
      console.error("Error approving claim:", error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = async () => {
    if (!claim || !user) return

    setSubmitting(true)

    try {
      await updateClaimStatus(claim.id, "rejected", reviewNotes)

      setTimeout(() => {
        router.push("/dashboard/security")
      }, 1000)
    } catch (error) {
      console.error("Error rejecting claim:", error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleMarkAsPickedUp = async () => {
    if (!claim || !item || !user) return

    setSubmitting(true)

    try {
      // Delete the found item (which also deletes the claim via cascade)
      await deleteFoundItem(item.id)
      router.push("/dashboard/security")
    } catch (error) {
      console.error("Error marking as picked up:", error)
      setSubmitting(false)
    }
  }

  const handleStartChat = async () => {
    if (!claim || !user) return

    try {
      const thread = await createOrGetChatThread(claim.claimant_id, claim.id, item?.item_name)
      router.push(`/chat/${thread.id}`)
    } catch (error) {
      console.error("Error starting chat:", error)
    }
  }

  if (!user || loading) return null

  if (!claim || !item) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader user={user} />
        <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <Card>
            <CardContent className="flex flex-col items-center py-12">
              <AlertCircle className="mb-4 h-12 w-12 text-muted-foreground" />
              <h2 className="mb-2 text-xl font-bold text-foreground">Claim Not Found</h2>
              <p className="mb-6 text-muted-foreground">This claim may have been removed.</p>
              <Link href="/dashboard/security">
                <Button>Back to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  const isPending = claim.status === "pending"
  const isApproved = claim.status === "approved"

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/dashboard/security">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold text-foreground">Review Claim</h1>
              <p className="text-muted-foreground">Verify ownership and approve or reject claim</p>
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
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Item Details */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Item Details</CardTitle>
              <CardDescription>Information about the found item</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex h-64 w-full items-center justify-center rounded-lg bg-muted">
                <Package className="h-16 w-16 text-muted-foreground" />
              </div>

              <div>
                <h3 className="mb-2 text-xl font-bold text-foreground">{item.item_name}</h3>
                <div className="mb-3 flex gap-2">
                  <Badge variant="secondary">{item.category}</Badge>
                  {item.handed_to_security && <Badge className="bg-success/10 text-success">At Security</Badge>}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-sm font-semibold text-foreground">Current Location</p>
                  <p className="text-sm text-muted-foreground">{item.current_location}</p>
                </div>
                <div>
                  <p className="mb-1 text-sm font-semibold text-foreground">Found Location</p>
                  <p className="text-sm text-muted-foreground">{item.found_location}</p>
                </div>
                <div>
                  <p className="mb-1 text-sm font-semibold text-foreground">Date Found</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(item.found_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Claimant Info */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Claimant Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{claim.claimant_name}</p>
                  <p className="text-xs text-muted-foreground">Name</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{claim.claimant_email}</p>
                  <p className="text-xs text-muted-foreground">Email</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {new Date(claim.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-muted-foreground">Claim Submitted</p>
                </div>
              </div>
              <Button variant="outline" className="w-full bg-transparent" onClick={handleStartChat}>
                <MessageCircle className="mr-2 h-4 w-4" />
                Message Claimant
              </Button>
            </CardContent>
          </Card>

          {/* Verification Answers */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Verification Answers</CardTitle>
              <CardDescription>Review claimant's answers to verify ownership</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {claim.verification_answers?.map((answer: any, index: number) => (
                <div key={index} className="rounded-lg border border-border p-4">
                  <p className="mb-2 font-semibold text-foreground">
                    Q{index + 1}: {answer.question}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{answer.answer}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Review Section */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Security Review</CardTitle>
              <CardDescription>Add notes and approve or reject the claim</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="notes">Review Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Add notes about your decision (optional)"
                  rows={4}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  disabled={!isPending}
                />
              </div>

              {!isPending && claim.reviewed_by && (
                <Alert>
                  <AlertDescription>
                    This claim was reviewed by security staff on{" "}
                    {new Date(claim.updated_at).toLocaleString()}
                  </AlertDescription>
                </Alert>
              )}

              {isPending && (
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                    onClick={handleReject}
                    disabled={submitting}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject Claim
                  </Button>
                  <Button className="flex-1" onClick={handleApprove} disabled={submitting}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Approve Claim
                  </Button>
                </div>
              )}

              {isApproved && !showDeleteConfirm && (
                <div className="space-y-3">
                  <Alert className="bg-success/10 border-success">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    <AlertDescription className="text-success">
                      This claim has been approved. Once the item is picked up, you can remove it from the system.
                    </AlertDescription>
                  </Alert>
                  <Button
                    variant="outline"
                    className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Mark as Picked Up & Remove
                  </Button>
                </div>
              )}

              {showDeleteConfirm && (
                <Alert className="border-destructive">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  <AlertDescription>
                    <p className="mb-3 font-semibold text-foreground">Are you sure the item has been picked up?</p>
                    <p className="mb-4 text-sm text-muted-foreground">
                      This will permanently remove the item and claim from the system. This action cannot be undone.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowDeleteConfirm(false)}
                        disabled={submitting}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={handleMarkAsPickedUp}
                        disabled={submitting}
                      >
                        Yes, Remove Item
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
