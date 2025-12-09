"use client"

import type React from "react"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { NavHeader } from "@/components/nav-header"
import { ArrowLeft, AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import { getFoundItemById, createClaim } from "@/app/actions/claims"

type AuthUser = {
  id: string
  email: string
  full_name: string
  name?: string
  role: string
  studentId?: string
}

export default function SubmitClaimPage({ params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = use(params) // ✅ unwrap params
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [item, setItem] = useState<any | null>(null)
  const [verificationQuestions, setVerificationQuestions] = useState<string[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser || currentUser.role !== "student") {
        router.push("/auth/login")
        return
      }
      setUser(currentUser)

      // Load item details
      const foundItem = await getFoundItemById(itemId) // ✅ use unwrapped itemId

      if (foundItem) {
        setItem(foundItem)

        // Generate verification questions based on category
        const questions = generateVerificationQuestions(foundItem.category)
        setVerificationQuestions(questions)
      }
    }

    loadData()
  }, [router, itemId]) // ✅ depend on itemId, not params.itemId

  const generateVerificationQuestions = (category: string): string[] => {
    const commonQuestions = [
      "What identifying features or marks does this item have?",
      "Where and when did you last see this item?",
    ]

    const categoryQuestions: Record<string, string[]> = {
      electronics: ["What is the brand and model?", "What is the passcode or lock screen wallpaper?"],
      "id-cards": ["What is your student ID number?", "What is your date of birth on the card?"],
      books: ["What is the title and author?", "Are there any notes or highlights inside?"],
      clothing: ["What is the brand and size?", "Are there any unique stains or damage?"],
      accessories: ["What brand is it?", "Are there any engravings or personalization?"],
      bags: ["What items were inside the bag?", "What is the brand and color?"],
      keys: ["How many keys are on the keychain?", "What keychains or accessories are attached?"],
    }

    return [...commonQuestions, ...(categoryQuestions[category] || [])]
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!item || !user) {
      setError("Invalid request")
      setLoading(false)
      return
    }

    // Validate all questions are answered
    const unanswered = verificationQuestions.filter((_, index) => !answers[index] || answers[index].trim() === "")

    if (unanswered.length > 0) {
      setError("Please answer all verification questions")
      setLoading(false)
      return
    }

    try {
      // Create verification answers array
      const verificationAnswers = verificationQuestions.map((question, index) => ({
        question,
        answer: answers[index],
      }))

      await createClaim(item.id, verificationAnswers)

      setSuccess(true)

      setTimeout(() => {
        router.push("/dashboard/student")
      }, 3000)
    } catch (error: any) {
      setError(error.message || "Failed to submit claim")
    } finally {
      setLoading(false)
    }
  }

  if (!user || !item) return null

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
              <h2 className="mb-2 text-2xl font-bold text-foreground">Claim Submitted Successfully</h2>
              <p className="mb-6 text-center text-muted-foreground leading-relaxed">
                Your claim is under review by campus security. You'll be notified once a decision is made. This usually
                takes 1-2 business days.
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

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href={`/dashboard/student/item/${item.id}`}>
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Item
            </Button>
          </Link>
          <h1 className="mb-2 text-3xl font-bold text-foreground">Submit Claim</h1>
          <p className="text-muted-foreground">Verify your ownership of: {item.item_name}</p>
        </div>

        <div className="space-y-6">
          {/* Security Notice */}
          <Alert>
            <ShieldCheck className="h-4 w-4" />
            <AlertDescription>
              Answer these verification questions carefully. Campus security will review your answers to confirm
              ownership before approving your claim.
            </AlertDescription>
          </Alert>

          {/* Verification Form */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle>Verification Questions</CardTitle>
              <CardDescription>Provide specific details to prove this item belongs to you</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {verificationQuestions.map((question, index) => (
                  <div key={index} className="space-y-2">
                    <Label htmlFor={`question-${index}`}>
                      {index + 1}. {question}
                    </Label>
                    <Textarea
                      id={`question-${index}`}
                      placeholder="Provide detailed and specific information"
                      rows={3}
                      value={answers[index] || ""}
                      onChange={(e) => setAnswers({ ...answers, [index]: e.target.value })}
                      required
                    />
                  </div>
                ))}

                {/* Contact Info */}
                <div className="rounded-lg bg-muted p-4">
                  <h3 className="mb-3 text-sm font-semibold text-foreground">Your Contact Information</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Name:</span> <span className="ml-2">{user.name}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Email:</span> <span className="ml-2">{user.email}</span>
                    </div>
                    {user.studentId && (
                      <div>
                        <span className="text-muted-foreground">Student ID:</span>{" "}
                        <span className="ml-2">{user.studentId}</span>
                      </div>
                    )}
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => router.back()}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? "Submitting..." : "Submit Claim"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* What Happens Next */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What Happens Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    1
                  </span>
                  <span>
                    <strong className="text-foreground">Review:</strong> Campus security will review your answers and
                    compare them with the found item
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    2
                  </span>
                  <span>
                    <strong className="text-foreground">Decision:</strong> You'll receive a notification (usually within
                    1-2 business days)
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    3
                  </span>
                  <span>
                    <strong className="text-foreground">Collection:</strong> If approved, visit the UWI Security Office
                    with your ID to collect your item
                  </span>
                </li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
