import { Router, Request, Response } from 'express'
import { runReflection } from '../lib/agents/reflection'
import { loadStyles } from '../lib/styleModel'
import { PublishedPost, PostPerformance, StyleModel } from '../types'

const router = Router()

router.post('/', async (req: Request, res: Response) => {
  try {
    const { posts, performances, currentStyles: clientStyles }: {
      posts: PublishedPost[]
      performances: PostPerformance[]
      currentStyles?: Record<string, StyleModel>
    } = req.body

    // Prefer styles sent by the client (reflects learned updates stored in their browser)
    const currentStyles = clientStyles ?? loadStyles()
    const results = await runReflection(posts, performances, currentStyles)

    const updatedStyles = { ...currentStyles }
    for (const result of results) {
      updatedStyles[result.voiceId] = result.updatedStyleModel
    }

    return res.json({ results, updatedStyles })
  } catch (err) {
    console.error('Reflection error:', err)
    return res.status(500).json({ error: 'Reflection failed', detail: String(err) })
  }
})

export default router
