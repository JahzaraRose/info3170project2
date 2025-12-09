import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, Package, Shield, BarChart3, Bell, CheckCircle2 } from "lucide-react"

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-24 lg:px-8">
          <div className="text-center">
            <div className="mb-0 flex justify-center">
              <Image
                src="/unifind-logo.png"
                alt="UniFind Logo"
                width={240}
                height={240}
                className="h-36 w-36 sm:h-56 sm:w-56"
              />
            </div>
            <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl text-balance">
              UniFind
            </h1>
            <p className="mb-2 text-lg font-medium text-primary sm:text-xl">UWI Mona Lost & Found</p>
            <p className="mx-auto mb-6 max-w-2xl px-4 text-base text-muted-foreground leading-relaxed sm:text-lg">
              A centralized digital platform to help students, security, and staff report, track, and recover lost items
              on campus. No more scattered WhatsApp messages or outdated notice boards.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3 px-4">
              <Link href="/browse" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto text-base px-8">
                  Browse Found Items
                </Button>
              </Link>
              <Link href="/auth/login" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8 bg-transparent">
                  Sign In
                </Button>
              </Link>
              <Link href="/auth/signup" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8 bg-transparent">
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 text-center sm:mb-12">
          <h2 className="mb-3 text-2xl font-bold text-foreground sm:text-3xl">How UniFind Helps</h2>
          <p className="mx-auto max-w-2xl px-4 text-sm text-muted-foreground leading-relaxed sm:text-base">
            Our platform connects everyone on campus to create a reliable, organized system for recovering lost items.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-2 hover:border-primary transition-colors">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Report & Search</CardTitle>
              <CardDescription>Easy reporting for lost and found items</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Report lost items with photos and details. Search through found items using powerful filters by
                category, location, and date.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-success/10">
                <Bell className="h-6 w-6 text-success" />
              </div>
              <CardTitle>Smart Matching</CardTitle>
              <CardDescription>Get notified when items match</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Receive automatic notifications when a found item matches your lost item report. Stay updated on claim
                status changes.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-warning/10">
                <Shield className="h-6 w-6 text-warning" />
              </div>
              <CardTitle>Secure Verification</CardTitle>
              <CardDescription>Protected claim process</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Campus security reviews all claims with verification questions to ensure items reach their rightful
                owners.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                <CheckCircle2 className="h-6 w-6 text-accent-foreground" />
              </div>
              <CardTitle>Status Tracking</CardTitle>
              <CardDescription>Know where your items are</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Track your lost items and claims through every step: reported, matched, under review, approved, ready
                for pickup.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Organized Database</CardTitle>
              <CardDescription>Centralized item management</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                All found items are logged in one place. Security staff can efficiently manage inventory and match items
                with owners.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardHeader>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-success/10">
                <BarChart3 className="h-6 w-6 text-success" />
              </div>
              <CardTitle>Campus Analytics</CardTitle>
              <CardDescription>Track recovery performance</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Admin staff can view recovery rates, most commonly lost items, and system usage to improve campus
                services.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Problem Statement Section */}
      <div className="bg-muted/30 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl">Solving a Campus-Wide Problem</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="mb-2 font-semibold text-foreground">The Challenge</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Students at UWI Mona frequently lose valuable items like ID cards, phones, laptops, and textbooks. The
                  current recovery process is fragmented, relying on scattered WhatsApp messages, word-of-mouth, and
                  aging notice boards. This leads to frustration, wasted time, and many items never finding their way
                  back to owners.
                </p>
              </div>
              <div>
                <h3 className="mb-2 font-semibold text-foreground">Our Solution</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  UniFind provides a single, trustworthy platform where students can report and search for items,
                  security staff can manage verification, and the entire campus community can work together to reunite
                  people with their belongings.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs text-muted-foreground sm:text-sm">
            UniFind - University of the West Indies, Mona Campus
          </p>
        </div>
      </footer>
    </div>
  )
}
