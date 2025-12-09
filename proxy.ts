import { NextResponse } from "next/server"
import { updateSession } from "./lib/supabase/middleware"

export function proxy(request: Request) {
  return NextResponse.next();
}

export async function middleware(request: any) {
  return await updateSession(request)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
