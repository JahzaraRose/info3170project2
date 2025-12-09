"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function getCurrentUser() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return null
  }

  const { data: userData, error: userError } = await supabase.from("users").select("*").eq("id", user.id).single()

  if (userError) {
    console.error("Error fetching user data:", userError)
    return null
  }

  return userData
}

export async function loginUser(email: string, password: string) {
  const supabase = await createClient()

  const { data, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (signInError) {
    let errorMessage = signInError.message

    if (signInError.message.includes("Invalid login credentials")) {
      errorMessage = "Invalid email or password. Please check your credentials and try again."
    } else if (signInError.message.includes("Email not confirmed")) {
      errorMessage = "Please confirm your email address before logging in."
    }

    return { success: false, error: errorMessage }
  }

  if (!data.user) {
    return { success: false, error: "Login failed. Please try again." }
  }

  // Get user profile to determine role
  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("role")
    .eq("id", data.user.id)
    .single()

  if (profileError) {
    return { success: false, error: "Failed to fetch user profile. Please try logging in again." }
  }

  return { success: true, role: profile.role }
}

export async function signupUser(email: string, password: string, fullName: string, role: string, studentId?: string) {
  const supabase = await createClient()

  const { data, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        student_id: role === "student" ? studentId : null,
        role: role,
      },
      emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || undefined,
    },
  })

  if (signUpError) {
    let errorMessage = signUpError.message

    if (
      signUpError.message.includes("email_address_invalid") ||
      signUpError.message.includes("Example and test domains")
    ) {
      errorMessage =
        "This email address is not accepted. Please use a real email address (e.g., yourname@gmail.com or name@mymona.edu.jm). Avoid test/example emails."
    } else if (signUpError.message.includes("User already registered")) {
      errorMessage = "An account with this email already exists. Please sign in instead."
    } else if (signUpError.message.includes("Password should be")) {
      errorMessage = "Password is too weak. Please use at least 6 characters."
    }

    return { success: false, error: errorMessage }
  }

  if (!data.user) {
    return { success: false, error: "Failed to create account. Please try again." }
  }

  // Check if email confirmation is required
  const emailConfirmationRequired = data.user.identities && data.user.identities.length === 0

  return {
    success: true,
    role: role,
    needsEmailConfirmation: emailConfirmationRequired,
    userId: data.user.id,
  }
}

export async function logoutUser() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/")
}
