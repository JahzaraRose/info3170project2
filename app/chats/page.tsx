"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { NavHeader } from "@/components/nav-header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MessageCircle, User, ShieldCheck } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import { getChatThreads } from "@/app/actions/chat"

export default function ChatsPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [threads, setThreads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.push("/auth/login")
        return
      }
      setUser(currentUser)

      // Load chat threads
      const userThreads = await getChatThreads()
      setThreads(userThreads || [])
      setLoading(false)
    }
    loadData()
  }, [router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      <NavHeader user={user} />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-foreground">Messages</h1>
          <p className="text-muted-foreground">
            {user.role === "security"
              ? "Chat with claimants to coordinate pickup details"
              : "Chat with security staff about your approved claims"}
          </p>
        </div>

        {threads.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <MessageCircle className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-2 text-sm font-medium text-foreground">No active chats</p>
              <p className="text-center text-sm text-muted-foreground">
                {user.role === "security"
                  ? "Chats will appear here when you approve claims"
                  : "Chats will appear here when your claims are approved"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {threads.map((thread) => {
              const otherParticipant =
                user.id === thread.student_id
                  ? { name: "Security Staff", role: "security" }
                  : { name: "Student", role: "student" }

              return (
                <Link key={thread.id} href={`/chat/${thread.id}`}>
                  <Card className="cursor-pointer transition-all hover:border-primary hover:shadow-md">
                    <CardContent className="flex items-center gap-4 p-4 sm:p-6">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        {otherParticipant.role === "security" ? (
                          <ShieldCheck className="h-6 w-6 text-primary" />
                        ) : (
                          <User className="h-6 w-6 text-primary" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <h3 className="truncate font-semibold text-foreground">{otherParticipant.name}</h3>
                          <Badge variant="secondary" className="text-xs">
                            {otherParticipant.role}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Last updated: {new Date(thread.last_message_at).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <Button size="sm" variant="ghost">
                          Open
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
