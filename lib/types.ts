// Core types for the INFO3170 Project Workspace

// Part 0 - Topic Definition
// Part 1 - Understanding the Problem
// Part 2 - Design Alternatives
// Part 3 - Prototype & Evaluation Plan
// Part 4 - Evaluation

// Core types for UniFind - UWI Mona Lost & Found System

export type UserRole = "student" | "security" | "admin"
export type ItemCategory = "electronics" | "id-cards" | "books" | "clothing" | "accessories" | "bags" | "keys" | "other"

export type ItemStatus = "lost" | "found" | "matched" | "under-review" | "approved" | "collected" | "flagged"
export type ClaimStatus = "pending" | "approved" | "rejected"
export type Priority = "normal" | "high"

// Location presets for UWI Mona Campus
export const CAMPUS_LOCATIONS = [
  "Library",
  "Faculty of Science & Technology",
  "Faculty of Social Sciences",
  "Faculty of Humanities & Education",
  "Faculty of Medical Sciences",
  "Student Union",
  "Amphitheatre",
  "Taylor Hall",
  "Irvine Hall",
  "Chancellor Hall",
  "Sports Complex",
  "Cafeteria",
  "Parking Lot",
  "Chapel",
  "Other",
] as const

export type CampusLocation = (typeof CAMPUS_LOCATIONS)[number]

// User
export interface User {
  id: string
  name: string
  email: string
  studentId?: string
  role: UserRole
  phone?: string
  createdAt: string
}

// Lost Item
export interface LostItem {
  id: string
  userId: string
  userName: string
  itemName: string
  category: ItemCategory
  description: string
  lastSeenLocation: CampusLocation | string
  lastSeenDate: string
  photoUrl?: string
  priority: Priority
  status: ItemStatus
  caseId: string
  createdAt: string
  updatedAt: string
}

// Found Item
export interface FoundItem {
  id: string
  reportedBy: string
  reporterName: string
  itemName: string
  category: ItemCategory
  description: string
  condition: string
  foundLocation: CampusLocation | string
  foundDate: string
  photoUrl?: string
  status: ItemStatus
  droppedOffAtSecurity: boolean
  createdAt: string
  updatedAt: string
}

// Claim
export interface Claim {
  id: string
  lostItemId?: string
  foundItemId: string
  claimantId: string
  claimantName: string
  claimantEmail: string
  verificationAnswers: VerificationAnswer[]
  status: ClaimStatus
  reviewedBy?: string
  reviewNotes?: string
  pickupLocation?: string
  pickupTime?: string
  createdAt: string
  updatedAt: string
}

export interface VerificationAnswer {
  question: string
  answer: string
}

// Notification
export interface Notification {
  id: string
  userId: string
  type: "match" | "claim-update" | "new-claim" | "new-found-item"
  title: string
  message: string
  read: boolean
  relatedItemId?: string
  createdAt: string
}

// Analytics (for Admin)
export interface Analytics {
  totalLostItems: number
  totalFoundItems: number
  itemsReturned: number
  recoveryRate: number
  mostLostCategory: ItemCategory
  averageApprovalTime: string
  monthlyStats: {
    month: string
    lost: number
    found: number
    returned: number
  }[]
}

// Chat/Messaging types for claimant-security communication
export interface ChatThread {
  id: string
  claimId: string
  claimantId: string
  claimantName: string
  securityId: string
  securityName: string
  itemName: string
  createdAt: string
  lastMessageAt: string
}

export interface Message {
  id: string
  threadId: string
  senderId: string
  senderName: string
  senderRole: UserRole
  content: string
  read: boolean
  createdAt: string
}

// Search/Filter Parameters
export interface SearchFilters {
  query?: string
  category?: ItemCategory
  location?: CampusLocation | string
  dateFrom?: string
  dateTo?: string
  unclaimedOnly?: boolean
  status?: ItemStatus
}
