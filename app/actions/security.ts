"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { createNotification } from "@/app/actions/notifications"

export async function updateClaimStatus(
  claimId: string,
  status: "approved" | "rejected",
  securityNotes?: string,
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  // 1) Update the claim itself
  const { data: updatedClaim, error } = await supabase
    .from("claims")
    .update({
      status,
      review_notes: securityNotes,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", claimId)
    .select()
    .single()

  if (error || !updatedClaim) {
    console.error("Error updating claim:", error)
    throw error || new Error("Failed to update claim")
  }

  // 2) If approved, mark the related found item as claimed
  if (status === "approved" && updatedClaim.found_item_id) {
    const { error: itemError } = await supabase
      .from("found_items")
      .update({ status: "claimed" })
      .eq("id", updatedClaim.found_item_id)

    if (itemError) {
      console.error("Error marking item as claimed:", itemError)
      // don't throw; the claim is already updated
    }

    // 3) Auto-reject any other pending claims for this same item
    const { data: autoRejected, error: autoRejectError } = await supabase
      .from("claims")
      .update({
        status: "rejected",
        review_notes:
          "Automatically rejected because another claim for this item was approved.",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("found_item_id", updatedClaim.found_item_id)
      .neq("id", updatedClaim.id)
      .eq("status", "pending")
      .select("id, claimant_id")

    if (autoRejectError) {
      console.error("Error auto-rejecting other claims:", autoRejectError)
    } else if (autoRejected && autoRejected.length > 0) {
      // Optional: notify auto-rejected claimants
      for (const c of autoRejected) {
        if (!c.claimant_id) continue
        try {
          await createNotification(
            c.claimant_id,
            "Claim Rejected",
            "Your claim was automatically rejected because another claim for this item was approved.",
            "info",
            `/dashboard/student`, // adjust if you have a dedicated claims page
          )
        } catch (notifError) {
          console.error("Failed to create auto-reject notification:", notifError)
        }
      }
    }

    // ✅ Make sure browse + search pages see the updated item status
    revalidatePath("/browse")
    revalidatePath("/dashboard/student/search")
  }

  // 4) Notification for the claimant whose claim was directly reviewed
  if (updatedClaim.claimant_id) {
    const title = status === "approved" ? "Claim Approved!" : "Claim Rejected"
    const message =
      status === "approved"
        ? "Your claim has been approved by security. You can now pick up your item from the UWI Security Office."
        : `Your claim has been rejected. ${
            securityNotes ? `Reason: ${securityNotes}` : ""
          }`

    try {
      await createNotification(
        updatedClaim.claimant_id,
        title,
        message,
        status === "approved" ? "success" : "info",
        `/dashboard/security/claim/${claimId}`,
      )
    } catch (notifError) {
      console.error("Failed to create notification:", notifError)
    }
  }

  // 5) Revalidate dashboards
  revalidatePath("/dashboard/security")
  revalidatePath(`/dashboard/security/claim/${claimId}`)
  revalidatePath("/dashboard/student")

  return updatedClaim
}

export async function deleteFoundItem(itemId: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("found_items").delete().eq("id", itemId)

  if (error) throw error

  revalidatePath("/dashboard/security")
  revalidatePath("/dashboard/student")
  revalidatePath("/browse")
  revalidatePath("/dashboard/student/search")
}
