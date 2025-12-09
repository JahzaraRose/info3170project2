import Link from "next/link"
import { Package } from "lucide-react"

export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Package className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-foreground">UniFind</h1>
              <p className="text-xs text-muted-foreground">UWI Mona Lost & Found</p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  )
}
