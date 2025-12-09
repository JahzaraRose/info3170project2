"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeft, Send, ShieldCheck, User } from "lucide-react"
import { getCurrentUser } from "@/app/actions/auth"
import { getChatMessages, sendChatMessage, markChatMessagesAsRead, getChatThread } from "@/app/actions/chat"
import { createClient } from "@/lib/supabase/client"

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const threadId = params.threadId as string

  const [user, setUser] = useState<any>(null)
  const [thread, setThread] = useState<any | null>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.push("/auth/login")
        return
      }

      setUser(currentUser)

      // Load chat thread
      const chatThread = await getChatThread(threadId)
      if (!chatThread) {
        router.push(currentUser.role === "student" ? "/dashboard/student" : "/dashboard/security")
        return
      }

      // Check if user has access to this thread
      if (chatThread.user_id !== currentUser.id && chatThread.security_id !== currentUser.id) {
        router.push(currentUser.role === "student" ? "/dashboard/student" : "/dashboard/security")
        return
      }

      setThread(chatThread)

      // Load messages
      const threadMessages = await getChatMessages(threadId)
      setMessages(threadMessages || [])

      // Mark messages as read
      await markChatMessagesAsRead(threadId)
    }

    loadData()
  }, [threadId, router])

  useEffect(() => {
    if (!threadId || !user) return

    const supabase = createClient()

    // Subscribe to new messages in this thread
    const channel = supabase
      .channel(`chat-${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `chat_thread_id=eq.${threadId}`,
        },
        async (payload) => {
          console.log("[v0] New message received:", payload)
          const newMsg = payload.new
          setMessages((prev) => [...prev, newMsg])

          // Mark as read if not sent by current user
          if (newMsg.sender_id !== user.id) {
            await markChatMessagesAsRead(threadId)
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [threadId, user])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !user || !thread) return

    setSending(true)

    try {
      const message = await sendChatMessage(threadId, newMessage.trim())

      if (message) {
        // Message will be added via real-time subscription
        setNewMessage("")
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  if (!user || !thread) {
    return null
  }

  const otherUser = user.id === thread.user_id ? thread.security_name : thread.user_name
  const otherUserRole = user.id === thread.user_id ? "Security" : "Student"

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-card shadow-sm">
        <div className="flex items-center gap-4 px-4 py-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex flex-1 items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {otherUserRole === "Security" ? <ShieldCheck className="h-5 w-5" /> : <User className="h-5 w-5" />}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm">{otherUser}</div>
              <div className="text-xs text-muted-foreground truncate">Re: {thread.item_name}</div>
            </div>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {otherUserRole}
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl">
        <div className="flex h-[calc(100vh-73px)] flex-col">
          {/* Messages Container */}
          <div id="messages-container" className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <p className="text-sm">No messages yet</p>
                  <p className="text-xs mt-1">Start the conversation about pickup details</p>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => {
                  const isCurrentUser = message.sender_id === user.id
                  return (
                    <div key={message.id} className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}>
                      <div className={`flex gap-2 max-w-[80%] ${isCurrentUser ? "flex-row-reverse" : "flex-row"}`}>
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className={isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted"}>
                            {message.sender_role === "security" ? (
                              <ShieldCheck className="h-4 w-4" />
                            ) : (
                              <User className="h-4 w-4" />
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div className={`space-y-1 ${isCurrentUser ? "items-end" : "items-start"}`}>
                          <div
                            className={`rounded-2xl px-4 py-2 ${
                              isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted"
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                          </div>
                          <p className="text-xs text-muted-foreground px-2">
                            {new Date(message.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Input Area */}
          <div className="border-t bg-card p-4">
            <div className="mx-auto max-w-3xl flex gap-2">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
                disabled={sending}
              />
              <Button onClick={handleSendMessage} disabled={!newMessage.trim() || sending} size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
