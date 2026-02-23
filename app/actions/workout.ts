'use server'

import { createClient } from '@/lib/supabase/server'
import type { Tables } from '@/types/database.types'

export async function createSession(): Promise<{ id: string } | { error: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: 'ログインが必要です' }
    }

    const { data, error } = await supabase
      .from('workout_sessions')
      .insert({
        user_id: user.id,
        started_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (error) {
      return { error: error.message }
    }

    return { id: data.id }
  } catch {
    return { error: 'セッションの作成に失敗しました' }
  }
}

export async function addSet(
  sessionId: string,
  exerciseId: string,
  weightKg: number | null,
  reps: number
): Promise<{ id: string } | { error: string }> {
  try {
    const supabase = await createClient()

    // 同セッション・種目の既存セット数を取得してset_numberを算出
    const { count } = await supabase
      .from('workout_sets')
      .select('*', { count: 'exact', head: true })
      .eq('session_id', sessionId)
      .eq('exercise_id', exerciseId)

    const setNumber = (count ?? 0) + 1

    const { data, error } = await supabase
      .from('workout_sets')
      .insert({
        session_id: sessionId,
        exercise_id: exerciseId,
        set_number: setNumber,
        weight_kg: weightKg,
        reps,
      })
      .select('id')
      .single()

    if (error) {
      return { error: error.message }
    }

    return { id: data.id }
  } catch {
    return { error: 'セットの追加に失敗しました' }
  }
}

export async function deleteSet(setId: string): Promise<{ error?: string }> {
  try {
    const supabase = await createClient()

    const { error } = await supabase
      .from('workout_sets')
      .delete()
      .eq('id', setId)

    if (error) {
      return { error: error.message }
    }

    return {}
  } catch {
    return { error: 'セットの削除に失敗しました' }
  }
}

export async function completeSession(sessionId: string): Promise<{ error?: string }> {
  try {
    const supabase = await createClient()

    const { error } = await supabase
      .from('workout_sessions')
      .update({ ended_at: new Date().toISOString() })
      .eq('id', sessionId)

    if (error) {
      return { error: error.message }
    }

    return {}
  } catch {
    return { error: 'セッションの完了に失敗しました' }
  }
}

export async function getPreviousRecord(
  exerciseId: string
): Promise<Tables<'workout_sets'>[]> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return []
    }

    const { data, error } = await supabase
      .from('workout_sets')
      .select('*, workout_sessions!inner(user_id)')
      .eq('exercise_id', exerciseId)
      .eq('workout_sessions.user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5)

    if (error) {
      return []
    }

    // workout_sessionsの結合データを除いてworkout_setsのみ返す
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    return (data ?? []).map(({ workout_sessions: _ws, ...rest }) => rest as Tables<'workout_sets'>)
  } catch {
    return []
  }
}
