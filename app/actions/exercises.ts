'use server'

import { createClient } from '@/lib/supabase/server'
import type { ExerciseCategory, Tables } from '@/types/database.types'

export async function getExercises(
  query?: string,
  category?: ExerciseCategory
): Promise<Tables<'exercise_masters'>[]> {
  const supabase = await createClient()

  let req = supabase
    .from('exercise_masters')
    .select('*')
    .order('is_default', { ascending: false })
    .order('name', { ascending: true })

  if (query) {
    req = req.ilike('name', `%${query}%`)
  }

  if (category) {
    req = req.eq('category', category)
  }

  const { data, error } = await req

  if (error) {
    return []
  }

  return (data ?? []) as Tables<'exercise_masters'>[]
}
