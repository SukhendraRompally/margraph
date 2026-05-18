import { Router, Request, Response } from 'express'
import { runReflection } from '../lib/agents/reflection'
import { loadStyles, saveStyles } from '../lib/styleModel'
import { PublishedPost, PostPerformance } from '../types'

const router = Router()

router.post('/', async (req: Request, res: Response) => {
  try {
    const { posts, performances }: { posts: PublishedPost[]; performances: PostPerformance[] } = req.body

    const currentStyles = loadStyles()
    const results = await runReflection(posts, performances, currentStyles)

    const updatedStyles = { ...currentStyles }
    for (const result of results) {
      updatedStyles[result.voiceId] = result.updatedStyleModel
    }
    saveStyles(updatedStyles)

    return res.json({ results, updatedStyles })
  } catch (err) {
    console.error('Reflection error:', err)
    return res.status(500).json({ error: 'Reflection failed', detail: String(err) })
  }
})

export default router
