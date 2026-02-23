import { getSessions } from '@/app/actions/history'
import { SessionCard } from '@/components/history/SessionCard'

export default async function HistoryPage() {
  const sessions = await getSessions()

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">トレーニング履歴</h1>
      {sessions.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">まだ記録がありません</p>
      ) : (
        <div className="flex flex-col gap-3">
          {sessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      )}
    </div>
  )
}
