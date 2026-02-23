import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createSession } from '@/app/actions/workout'

async function handleCreateSession() {
  'use server'
  const result = await createSession()
  if ('error' in result) {
    redirect('/workouts/new?error=' + encodeURIComponent(result.error))
  }
  redirect(`/workouts/${result.id}`)
}

export default function NewWorkoutPage() {
  return (
    <div className="container mx-auto max-w-md px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>ワークアウトを開始</CardTitle>
          <CardDescription>
            新しいワークアウトセッションを開始します
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleCreateSession}>
            <Button type="submit" className="w-full">
              新しいワークアウトを開始
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
