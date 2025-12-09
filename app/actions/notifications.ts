"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export type NotificationType = "info" | "success" | "warning" | "error"

type NotificationInput = {
  userId: string
  title: string
  message: string
  type?: NotificationType
  link?: string | null
}

/**
 * Create a single notification for a user.
 */
export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: NotificationType = "info",
  link?: string | null,
) {
  const supabase = await createClient()

  const { error } = await supabase.from("notifications").insert({
    user_id: userId,
    title,
    message,
    type,
    link: link || null,
    read: false,
  })

  if (error) {
    console.error("[notifications] Error creating notification:", error)
    throw new Error("Failed to create notification")
  }

  // Revalidate dashboards / any page that shows notifications
  revalidatePath("/dashboard/student")
  revalidatePath("/dashboard/security")
}

/**
 * Get notifications for the current logged-in user.
 */
export async function getMyNotifications() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[notifications] Error fetching notifications:", error)
    return []
  }

  return data || []
}

/**
 * Get unread notification count for the current user.
 */
export async function getUnreadNotificationCount() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return 0

  const { count, error } = await supabase
    .from("notifications")
    .select("*", { head: true, count: "exact" })
    .eq("user_id", user.id)
    .eq("read", false)

  if (error) {
    console.error("[notifications] Error fetching unread count:", error)
    return 0
  }

  return count || 0
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationRead(notificationId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", notificationId)
    .eq("user_id", user.id)

  if (error) {
    console.error("[notifications] Error marking notification as read:", error)
    throw new Error("Failed to mark notification as read")
  }

  revalidatePath("/dashboard/student")
}

/**
 * Mark all notifications as read for current user.
 */
export async function markAllNotificationsRead() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", user.id)
    .eq("read", false)

  if (error) {
    console.error("[notifications] Error marking all notifications as read:", error)
    throw new Error("Failed to mark all notifications as read")
  }

  revalidatePath("/dashboard/student")
}

/**
 * When a found item is created, check for matching lost items
 * and notify the owners of those lost items.
 */
export async function checkAndNotifyMatchingLostItems(foundItemId: string) {
  const supabase = await createClient()

  // 1) Get the found item
  const { data: foundItem, error: foundError } = await supabase
    .from("found_items")
    .select("*")
    .eq("id", foundItemId)
    .single()

  if (foundError || !foundItem) {
    console.error("[notifications] Error loading found item:", foundError)
    return
  }

  // 2) Find potentially matching lost items.
  //    You can tweak this logic depending on how strict you want matching to be.
  const { data: matchingLostItems, error: lostError } = await supabase
    .from("lost_items")
    .select("*")
    .eq("category", foundItem.category)
    .neq("user_id", foundItem.user_id) // don't notify the person who found it
    .order("created_at", { ascending: false })

  if (lostError) {
    console.error("[notifications] Error searching for matching lost items:", lostError)
    return
  }

  if (!matchingLostItems || matchingLostItems.length === 0) {
    console.log("[notifications] No matching lost items found for found_item_id:", foundItemId)
    return
  }

  // 3) Send notifications to each matching lost-item owner
  for (const lost of matchingLostItems) {
    if (!lost.user_id) continue

    const title = "Possible Match Found"
    const message = `We found an item (${foundItem.item_name}) that may match your lost item "${lost.item_name}". Go to the found items list to review and submit a claim if it matches.`

    try {
      await createNotification(
        lost.user_id,
        title,
        message,
        "info",
        "/dashboard/student/search", // where they can browse & claim
      )
    } catch (err) {
      console.error("[notifications] Failed to notify user of match:", err)
    }
  }
}
