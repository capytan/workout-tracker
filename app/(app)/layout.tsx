import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Home, Dumbbell, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1 pb-16">
        {children}
      </main>
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background"
        aria-label="メインナビゲーション"
      >
        <div className="flex h-16 items-center justify-around">
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-primary transition-colors"
            aria-label="ホーム"
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">ホーム</span>
          </Link>
          <Link
            href="/workouts/new"
            className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-primary transition-colors"
            aria-label="記録"
          >
            <Dumbbell className="h-5 w-5" />
            <span className="text-xs">記録</span>
          </Link>
          <Link
            href="/history"
            className="flex flex-col items-center gap-1 px-4 py-2 text-muted-foreground hover:text-primary transition-colors"
            aria-label="履歴"
          >
            <Clock className="h-5 w-5" />
            <span className="text-xs">履歴</span>
          </Link>
        </div>
      </nav>
    </div>
  )
}
