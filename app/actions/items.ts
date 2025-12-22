"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { checkAndNotifyMatchingLostItems } from "@/app/actions/notifications"

export async function getFoundItems() {
  const supabase = await createClient()

  const { data, error } = await supabase.from("found_items").select("*").order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching found items:", error)
    return []
  }

  return data
}

export async function getFoundItemById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("found_items").select("*").eq("id", id).single()

  if (error) {
    console.error("Error fetching found item:", error)
    return null
  }

  return data
}

export async function getLostItems(userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("lost_items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching lost items:", error)
    return []
  }

  return data
}

export async function createLostItem(itemData: any) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { data, error } = await supabase
    .from("lost_items")
    .insert([
      {
        ...itemData,
        user_id: user.id,
        status: "active", // ✅ ensure status is set
      },
    ])
    .select()
    .single()

  if (error) {
    console.error("Error creating lost item:", error)
    throw new Error("Failed to create lost item")
  }

  revalidatePath("/dashboard/student")
  return data
}


export async function createFoundItem(itemData: any) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { data, error } = await supabase
    .from("found_items")
    .insert([{ ...itemData, user_id: user.id }])
    .select()
    .single()

  if (error) {
    console.error("Error creating found item:", error)
    throw new Error("Failed to create found item")
  }

  try {
    await checkAndNotifyMatchingLostItems(data.id)
  } catch (notifyError) {
    console.error("Error checking for matching lost items:", notifyError)
    // Don't throw error - the item was created successfully
  }

  revalidatePath("/dashboard/student")
  revalidatePath("/browse")
  return data
}

export async function deleteFoundItem(itemId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  // Check if user is security or admin
  const { data: userData } = await supabase.from("users").select("role").eq("id", user.id).single()

  if (!userData || (userData.role !== "security" && userData.role !== "admin")) {
    throw new Error("Unauthorized")
  }

  const { error } = await supabase.from("found_items").delete().eq("id", itemId)

  if (error) {
    console.error("Error deleting found item:", error)
    throw new Error("Failed to delete item")
  }

  revalidatePath("/dashboard/security")
  revalidatePath("/browse")
  return true
}
