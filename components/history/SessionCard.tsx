import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import type { Tables } from '@/types/database.types'

interface SessionCardProps {
  session: Tables<'workout_sessions'>
}

export function SessionCard({ session }: SessionCardProps) {
  const formattedDate = new Date(session.started_at).toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <Link href={`/history/${session.id}`} className="block">
      <Card className="hover:bg-accent transition-colors cursor-pointer">
        <CardContent className="py-4">
          <p className="font-medium">{formattedDate}</p>
          {session.notes && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{session.notes}</p>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
