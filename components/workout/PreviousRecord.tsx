'use client'

import { useEffect, useState } from 'react'
import { getPreviousRecord } from '@/app/actions/workout'
import type { Tables } from '@/types/database.types'

interface PreviousRecordProps {
  exerciseId: string
}

export function PreviousRecord({ exerciseId }: PreviousRecordProps) {
  const [sets, setSets] = useState<Tables<'workout_sets'>[]>([])
  // isLoading の初期値を true にして、exerciseId 変更時は key でリマウントする
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    getPreviousRecord(exerciseId).then(data => {
      if (!cancelled) {
        setSets(data)
        setIsLoading(false)
      }
    })
    return () => { cancelled = true }
  }, [exerciseId])

  if (isLoading) {
    return <p className="text-xs text-muted-foreground">前回記録を取得中...</p>
  }

  if (sets.length === 0) {
    return <p className="text-xs text-muted-foreground">前回の記録なし</p>
  }

  return (
    <div className="rounded-md bg-muted px-3 py-2">
      <p className="mb-1 text-xs font-medium text-muted-foreground">前回の記録</p>
      <ul className="space-y-0.5">
        {sets.map((set, index) => (
          <li key={set.id} className="text-xs text-foreground">
            セット {index + 1}:{' '}
            {set.weight_kg != null ? `${set.weight_kg}kg` : '自重'} × {set.reps}回
          </li>
        ))}
      </ul>
    </div>
  )
}
