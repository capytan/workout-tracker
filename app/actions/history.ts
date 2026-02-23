'use server'

import { createClient } from '@/lib/supabase/server'
import type { Tables } from '@/types/database.types'

export async function getSessions(): Promise<Tables<'workout_sessions'>[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('started_at', { ascending: false })

  if (error) return []

  return data as Tables<'workout_sessions'>[]
}

export async function getSessionDetail(sessionId: string): Promise<{
  session: Tables<'workout_sessions'>
  sets: (Tables<'workout_sets'> & { exercise: Tables<'exercise_masters'> })[]
} | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: session, error: sessionError } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('id', sessionId)
    .eq('user_id', user.id)
    .single()

  if (sessionError || !session) return null

  const { data: sets, error: setsError } = await supabase
    .from('workout_sets')
    .select('*, exercise:exercise_masters(*)')
    .eq('session_id', sessionId)
    .order('set_number', { ascending: true })

  if (setsError) return null

  return {
    session: session as Tables<'workout_sessions'>,
    sets: sets as (Tables<'workout_sets'> & { exercise: Tables<'exercise_masters'> })[],
  }
}
