"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function getFoundItems() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("found_items")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching found items:", error)
    return []
  }

  return data
}

export async function getFoundItemById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("found_items")
    .select("*")
    .eq("id", id)
    .single()

  if (error) {
    console.error("Error fetching found item:", error)
    return null
  }

  return data
}

export async function getClaims(userId?: string, role?: string) {
  const supabase = await createClient()

  let query = supabase
    .from("claims")
    .select("*")
    .order("created_at", { ascending: false })

  // Filter by user for students
  if (userId && role === "student") {
    query = query.eq("claimant_id", userId)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching claims:", error)
    return []
  }

  return data
}

export async function getClaimById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("claims")
    .select(`
      *,
      claimant:users!claimant_id(full_name, email)
    `)
    .eq("id", id)
    .single()

  if (error) {
    console.error("Error fetching claim:", error)
    return null
  }

  if (data && data.claimant) {
    return {
      ...data,
      claimant_name: data.claimant.full_name,
      claimant_email: data.claimant.email,
    }
  }

  return data
}

export async function createClaim(itemId: string, verificationAnswers: any[]) {
  const supabase = await createClient()

  // 🔒 1. Check the item's current status before allowing a claim
  const { data: item, error: itemError } = await supabase
    .from("found_items")
    .select("id, status")
    .eq("id", itemId)
    .single()

  if (itemError || !item) {
    console.error("Error fetching found item before creating claim:", itemError)
    throw new Error("Item not found")
  }

  if (item.status !== "unclaimed") {
    // If item already claimed/closed/etc → stop here
    throw new Error("This item is no longer accepting claims.")
  }

  // 🔐 2. Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  // 3. Create the claim
  const { data, error } = await supabase
    .from("claims")
    .insert([
      {
        found_item_id: itemId,
        claimant_id: user.id,
        verification_answers: verificationAnswers,
        status: "pending",
      },
    ])
    .select()
    .single()

  if (error) {
    console.error("Error creating claim:", error)
    throw new Error("Failed to create claim")
  }

  revalidatePath("/dashboard/student")
  revalidatePath("/dashboard/security")
  return data
}

export async function updateClaimStatus(claimId: string, status: string, reviewNotes?: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const updateData: any = {
    status,
    reviewed_at: new Date().toISOString(),
    reviewed_by: user.id,
  }

  if (reviewNotes) {
    updateData.review_notes = reviewNotes
  }

  // 1. Update the claim itself
  const { data: updatedClaim, error } = await supabase
    .from("claims")
    .update(updateData)
    .eq("id", claimId)
    .select()
    .single()

  if (error) {
    console.error("Error updating claim:", error)
    throw new Error("Failed to update claim")
  }

  // 2. If this claim was approved, lock the item + optionally close other claims
  if (status === "approved" && updatedClaim?.found_item_id) {
    // Mark the item as claimed
    const { error: itemError } = await supabase
      .from("found_items")
      .update({
        status: "claimed",
        // Optional: if you add these columns to found_items:
        // claimed_by: updatedClaim.claimant_id,
        // claimed_at: new Date().toISOString(),
      })
      .eq("id", updatedClaim.found_item_id)

    if (itemError) {
      console.error("Error updating found item status:", itemError)
      // You could throw here if you want stricter behaviour
    }

    // Reject all other pending claims for this item
    const { error: otherClaimsError } = await supabase
      .from("claims")
      .update({ status: "rejected" })
      .eq("found_item_id", updatedClaim.found_item_id)
      .neq("id", claimId)
      .eq("status", "pending")

    if (otherClaimsError) {
      console.error("Error rejecting other claims for item:", otherClaimsError)
    }
  }

  revalidatePath("/dashboard/security")
  revalidatePath("/dashboard/student")
  return updatedClaim
}
