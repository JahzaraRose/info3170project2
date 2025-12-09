"use client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { User, LogOut, Bell, MessageCircle } from "lucide-react"
import { logoutUser } from "@/app/actions/auth"
import { Badge } from "@/components/ui/badge"

interface NavHeaderProps {
  user: {
    id: string
    email: string
    full_name: string
    role: string
  }
}

export function NavHeader({ user }: NavHeaderProps) {
  const router = useRouter()

  const handleLogout = async () => {
    await logoutUser()
    router.push("/")
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between sm:h-16">
          <Link href={`/dashboard/${user.role}`} className="flex items-center gap-2 sm:gap-3">
            <Image
              src="/unifind-logo.png"
              alt="UniFind Logo"
              width={40}
              height={40}
              className="h-8 w-8 sm:h-10 sm:w-10"
            />
            <div className="hidden sm:block">
              <h1 className="text-base font-semibold text-foreground sm:text-lg">UniFind</h1>
              <p className="text-xs text-muted-foreground">UWI Mona Campus</p>
            </div>
            <div className="sm:hidden">
              <h1 className="text-sm font-semibold text-foreground">UniFind</h1>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/chats">
              <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10">
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>

            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10">
                <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 sm:h-10 sm:w-10">
                  <User className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user.full_name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    <Badge variant="secondary" className="mt-1 w-fit text-xs">
                      {user.role}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}
