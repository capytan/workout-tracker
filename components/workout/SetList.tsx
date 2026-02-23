'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { ExerciseSearch } from '@/components/workout/ExerciseSearch'
import { PreviousRecord } from '@/components/workout/PreviousRecord'
import { SetRow } from '@/components/workout/SetRow'
import { addSet, deleteSet } from '@/app/actions/workout'
import type { Tables } from '@/types/database.types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface SetListProps {
  sessionId: string
  sets: Tables<'workout_sets'>[]
  exercises: Tables<'exercise_masters'>[]
}

export function SetList({ sessionId, sets: initialSets, exercises }: SetListProps) {
  const [sets, setSets] = useState<Tables<'workout_sets'>[]>(initialSets)
  const [selectedExercise, setSelectedExercise] = useState<Tables<'exercise_masters'> | null>(null)
  const [error, setError] = useState<string | null>(null)

  const exerciseMap = new Map(exercises.map(e => [e.id, e]))

  // 選択中の種目のセット数
  const currentSetNumber = selectedExercise
    ? sets.filter(s => s.exercise_id === selectedExercise.id).length + 1
    : 1

  async function handleAddSet(weightKg: number | null, reps: number) {
    if (!selectedExercise) return

    // 楽観的更新用の仮IDセット
    const optimisticSet: Tables<'workout_sets'> = {
      id: `optimistic-${Date.now()}`,
      session_id: sessionId,
      exercise_id: selectedExercise.id,
      set_number: currentSetNumber,
      weight_kg: weightKg,
      reps,
      created_at: new Date().toISOString(),
    }

    setSets(prev => [...prev, optimisticSet])
    setError(null)

    const result = await addSet(sessionId, selectedExercise.id, weightKg, reps)

    if ('error' in result) {
      // ロールバック
      setSets(prev => prev.filter(s => s.id !== optimisticSet.id))
      setError(result.error)
      return
    }

    // 仮IDを実IDに置き換え
    setSets(prev =>
      prev.map(s => s.id === optimisticSet.id ? { ...s, id: result.id } : s)
    )
  }

  async function handleDeleteSet(setId: string) {
    const prevSets = sets
    setSets(prev => prev.filter(s => s.id !== setId))
    setError(null)

    const result = await deleteSet(setId)

    if (result.error) {
      // ロールバック
      setSets(prevSets)
      setError(result.error)
    }
  }

  // 種目ごとにセットをグループ化
  const groupedSets = sets.reduce<Map<string, Tables<'workout_sets'>[]>>((acc, set) => {
    const group = acc.get(set.exercise_id) ?? []
    acc.set(set.exercise_id, [...group, set])
    return acc
  }, new Map())

  return (
    <div className="space-y-6">
      {/* 種目選択 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">種目を選択</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ExerciseSearch onSelect={setSelectedExercise} />
          {selectedExercise && (
            <div className="rounded-md border bg-accent/30 px-3 py-2">
              <p className="text-sm font-medium">
                選択中: {selectedExercise.name}
                <span className="ml-2 text-xs text-muted-foreground">{selectedExercise.category}</span>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 前回記録 + セット入力 */}
      {selectedExercise && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{selectedExercise.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PreviousRecord key={selectedExercise.id} exerciseId={selectedExercise.id} />
            <SetRow setNumber={currentSetNumber} onAdd={handleAddSet} />
            {error && (
              <p className="text-xs text-destructive" role="alert">{error}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* 記録済みセット一覧 */}
      {groupedSets.size > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground">記録済みセット</h3>
          {Array.from(groupedSets.entries()).map(([exerciseId, exerciseSets]) => {
            const exercise = exerciseMap.get(exerciseId)
            return (
              <Card key={exerciseId}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">
                    {exercise?.name ?? '不明な種目'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {exerciseSets.map((set, index) => (
                      <li key={set.id} className="flex items-center justify-between text-sm">
                        <span>
                          セット {index + 1}:{' '}
                          {set.weight_kg != null ? `${set.weight_kg}kg` : '自重'} × {set.reps}回
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteSet(set.id)}
                          aria-label={`セット${index + 1}を削除`}
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
