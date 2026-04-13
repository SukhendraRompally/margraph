import { NextRequest, NextResponse } from 'next/server'
import { runReflection } from '@/lib/agents/reflection'
import { loadStyles, saveStyles } from '@/lib/styleModel'
import { PublishedPost, PostPerformance } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { posts, performances }: { posts: PublishedPost[]; performances: PostPerformance[] } = await req.json()

    const currentStyles = loadStyles()
    const results = await runReflection(posts, performances, currentStyles)

    // Persist updated style models
    const updatedStyles = { ...currentStyles }
    for (const result of results) {
      updatedStyles[result.voiceId] = result.updatedStyleModel
    }
    saveStyles(updatedStyles)

    return NextResponse.json({ results, updatedStyles })
  } catch (err) {
    console.error('Reflection error:', err)
    return NextResponse.json({ error: 'Reflection failed', detail: String(err) }, { status: 500 })
  }
}
