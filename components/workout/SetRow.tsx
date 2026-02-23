'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

interface SetRowProps {
  setNumber: number
  onAdd: (weightKg: number | null, reps: number) => void
}

export function SetRow({ setNumber, onAdd }: SetRowProps) {
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')

  function handleAdd() {
    const repsNum = parseInt(reps, 10)
    if (isNaN(repsNum) || repsNum <= 0) return

    const weightNum = weight.trim() === '' ? null : parseFloat(weight)
    if (weightNum !== null && isNaN(weightNum)) return

    onAdd(weightNum, repsNum)
    setWeight('')
    setReps('')
  }

  return (
    <div className="flex items-end gap-2">
      <div className="flex-none w-8 text-sm text-muted-foreground pt-5">
        {setNumber}
      </div>
      <div className="flex-1 space-y-1">
        <Label htmlFor={`weight-${setNumber}`} className="text-xs">重量 (kg)</Label>
        <Input
          id={`weight-${setNumber}`}
          type="number"
          min="0"
          step="0.5"
          placeholder="自重"
          value={weight}
          onChange={e => setWeight(e.target.value)}
          aria-label={`セット${setNumber} 重量`}
        />
      </div>
      <div className="flex-1 space-y-1">
        <Label htmlFor={`reps-${setNumber}`} className="text-xs">回数</Label>
        <Input
          id={`reps-${setNumber}`}
          type="number"
          min="1"
          step="1"
          placeholder="回数"
          value={reps}
          onChange={e => setReps(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
          aria-label={`セット${setNumber} 回数`}
        />
      </div>
      <Button
        type="button"
        onClick={handleAdd}
        disabled={!reps || parseInt(reps, 10) <= 0}
        className="flex-none"
      >
        追加
      </Button>
    </div>
  )
}
