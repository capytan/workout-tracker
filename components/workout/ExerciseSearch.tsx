'use client'

import { useState } from 'react'
import { getExercises } from '@/app/actions/exercises'
import type { ExerciseCategory, Tables } from '@/types/database.types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const CATEGORIES: ExerciseCategory[] = ['胸', '背中', '脚', '肩', '腕', '体幹', '有酸素', 'その他']

interface ExerciseSearchProps {
  onSelect: (exercise: Tables<'exercise_masters'>) => void
}

export function ExerciseSearch({ onSelect }: ExerciseSearchProps) {
  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | undefined>()
  const [results, setResults] = useState<Tables<'exercise_masters'>[]>([])
  const [isSearching, setIsSearching] = useState(false)

  async function handleSearch() {
    setIsSearching(true)
    try {
      const data = await getExercises(query || undefined, selectedCategory)
      setResults(data)
    } finally {
      setIsSearching(false)
    }
  }

  function handleCategoryToggle(category: ExerciseCategory) {
    setSelectedCategory(prev => prev === category ? undefined : category)
  }

  function handleSelect(exercise: Tables<'exercise_masters'>) {
    onSelect(exercise)
    setQuery('')
    setSelectedCategory(undefined)
    setResults([])
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="種目名で検索..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSearch() }}
          aria-label="種目名"
        />
        <Button
          type="button"
          onClick={handleSearch}
          disabled={isSearching}
          variant="outline"
        >
          検索
        </Button>
      </div>

      <div className="flex flex-wrap gap-1" role="group" aria-label="カテゴリフィルタ">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryToggle(cat)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              selectedCategory === cat
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:border-primary hover:text-primary'
            }`}
            aria-pressed={selectedCategory === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      {results.length > 0 && (
        <ul className="divide-y rounded-md border" role="listbox" aria-label="種目一覧">
          {results.map(exercise => (
            <li key={exercise.id}>
              <button
                type="button"
                onClick={() => handleSelect(exercise)}
                className="w-full px-4 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                role="option"
                aria-selected={false}
              >
                <span className="font-medium">{exercise.name}</span>
                {exercise.category && (
                  <span className="ml-2 text-xs text-muted-foreground">{exercise.category}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
