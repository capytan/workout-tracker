import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { completeSession } from '@/app/actions/workout'
import { SetList } from '@/components/workout/SetList'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Tables } from '@/types/database.types'

interface WorkoutPageProps {
  params: Promise<{ id: string }>
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // セッション取得（自分のセッションのみ）
  const { data: sessionRaw } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  const session = sessionRaw as Tables<'workout_sessions'> | null

  if (!session) {
    notFound()
  }

  // セッション済みなら履歴にリダイレクト
  if (session.ended_at) {
    redirect('/history')
  }

  // このセッションのセット一覧取得
  const { data: setsRaw } = await supabase
    .from('workout_sets')
    .select('*')
    .eq('session_id', id)
    .order('created_at', { ascending: true })

  const sets = (setsRaw ?? []) as Tables<'workout_sets'>[]

  // セットに含まれる種目IDを収集
  const exerciseIds = [...new Set(sets.map(s => s.exercise_id))]

  // 種目マスタ取得（セットに含まれる種目 + デフォルト種目）
  const { data: exercisesRaw } = await supabase
    .from('exercise_masters')
    .select('*')
    .or(
      exerciseIds.length > 0
        ? `is_default.eq.true,id.in.(${exerciseIds.join(',')})`
        : 'is_default.eq.true'
    )
    .order('is_default', { ascending: false })
    .order('name', { ascending: true })

  const exercises = (exercisesRaw ?? []) as Tables<'exercise_masters'>[]

  const startedAt = new Date(session.started_at).toLocaleString('ja-JP', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  async function handleComplete() {
    'use server'
    const result = await completeSession(id)
    if (!result.error) {
      redirect('/history')
    }
  }

  return (
    <div className="container mx-auto max-w-lg px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">ワークアウト記録</h1>
          <p className="text-sm text-muted-foreground">{startedAt} 開始</p>
        </div>
        <form action={handleComplete}>
          <Button type="submit" variant="default">
            完了
          </Button>
        </form>
      </div>

      <SetList
        sessionId={id}
        sets={sets}
        exercises={exercises}
      />

      {sets.length === 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-sm">まだ記録がありません</CardTitle>
            <CardDescription>
              上から種目を検索してセットを追加してください
            </CardDescription>
          </CardHeader>
          <CardContent />
        </Card>
      )}
    </div>
  )
}
