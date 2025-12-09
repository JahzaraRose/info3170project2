"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function createOrGetChatThread(otherUserId: string, claimId?: string, itemName?: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  // Check if thread already exists between these users
  const { data: existingThreads, error: existingError } = await supabase
    .from("chat_threads")
    .select("*")
    .or(
      `and(student_id.eq.${user.id},security_id.eq.${otherUserId}),and(student_id.eq.${otherUserId},security_id.eq.${user.id})`,
    )
    .limit(1)

  if (existingError) {
    console.error("Error checking existing chat threads:", existingError)
  }

  if (existingThreads && existingThreads.length > 0) {
    return existingThreads[0]
  }

  // Get user roles to determine who is student and who is security
  const { data: currentUserData } = await supabase.from("users").select("role").eq("id", user.id).single()
  const { data: otherUserData } = await supabase.from("users").select("role").eq("id", otherUserId).single()

  const studentId = currentUserData?.role === "student" ? user.id : otherUserId
  const securityId = currentUserData?.role === "security" ? user.id : otherUserId

  // Create new thread
  const { data: newThread, error } = await supabase
    .from("chat_threads")
    .insert({
      student_id: studentId,
      security_id: securityId,
      claim_id: claimId || null,
      item_name: itemName || "Chat",
      last_message_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) throw error

  revalidatePath("/chats")
  return newThread
}

export async function getChatThread(threadId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("chat_threads").select("*").eq("id", threadId).single()

  if (error) throw error
  return data
}

export async function getChatMessages(threadId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true })

  if (error) throw error
  return data || []
}

export async function sendChatMessage(threadId: string, content: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data, error } = await supabase
    .from("messages")
    .insert({
      thread_id: threadId,
      sender_id: user.id,
      content,
      // no `read` field here
    })
    .select()
    .single()

  if (error) throw error

  // Update thread's last message time
  await supabase.from("chat_threads").update({ last_message_at: new Date().toISOString() }).eq("id", threadId)

  revalidatePath(`/chat/${threadId}`)
  return data
}

export async function markChatMessagesAsRead(threadId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  // ⚠️ No `read` column in DB, so we make this a no-op for now.
  // If you later add a boolean `read` column, you can re-enable an update here.

  revalidatePath(`/chat/${threadId}`)
  revalidatePath("/chats")
}

export async function getChatThreads() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data, error } = await supabase
    .from("chat_threads")
    .select("*")
    .or(`student_id.eq.${user.id},security_id.eq.${user.id}`)
    .order("last_message_at", { ascending: false })

  if (error) throw error
  return data || []
}

export async function getUnreadMessageCount() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return 0

  // ⚠️ Since there is no `read` column on messages,
  // we can't track unread properly. For now, always return 0
  // to avoid DB errors.
  return 0
}
