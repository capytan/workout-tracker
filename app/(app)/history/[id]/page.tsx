import { notFound } from 'next/navigation'
import { getSessionDetail } from '@/app/actions/history'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface SessionDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function SessionDetailPage({ params }: SessionDetailPageProps) {
  const { id } = await params
  const detail = await getSessionDetail(id)

  if (!detail) {
    notFound()
  }

  const { session, sets } = detail

  const formattedDate = new Date(session.started_at).toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })

  const totalVolume = sets.reduce((acc, set) => {
    return acc + (set.weight_kg ?? 0) * set.reps
  }, 0)

  const exerciseMap = new Map<string, typeof sets>()
  for (const set of sets) {
    const name = set.exercise.name
    if (!exerciseMap.has(name)) {
      exerciseMap.set(name, [])
    }
    exerciseMap.get(name)!.push(set)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">セッション詳細</h1>
      <p className="text-muted-foreground mb-6">{formattedDate}</p>

      <div className="flex gap-4 mb-6">
        <Card className="flex-1">
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-bold">{sets.length}</p>
            <p className="text-sm text-muted-foreground">総セット数</p>
          </CardContent>
        </Card>
        <Card className="flex-1">
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-bold">{totalVolume.toLocaleString('ja-JP')}</p>
            <p className="text-sm text-muted-foreground">総ボリューム (kg)</p>
          </CardContent>
        </Card>
      </div>

      {exerciseMap.size === 0 ? (
        <p className="text-center text-muted-foreground py-8">セットの記録がありません</p>
      ) : (
        <div className="flex flex-col gap-4">
          {Array.from(exerciseMap.entries()).map(([name, exerciseSets]) => (
            <Card key={name}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{name}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-1">
                  {exerciseSets.map((set) => (
                    <li key={set.id} className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground w-12">セット{set.set_number}</span>
                      <span>
                        {set.weight_kg !== null ? `${set.weight_kg}kg` : '体重'} × {set.reps}回
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {session.notes && (
        <Card className="mt-4">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">メモ</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{session.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
