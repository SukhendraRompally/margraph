import { Router, Request, Response } from 'express'
import { loadStyles } from '../lib/styleModel'

const router = Router()

router.get('/', (_req: Request, res: Response) => {
  try {
    const styles = loadStyles()
    return res.json({ styles })
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load styles', detail: String(err) })
  }
})

export default router
