import { Router, Request, Response } from 'express'
import { runScoutForVoice } from '../lib/agents/scout'
import brandData from '../../data/servicenow/brand.json'
import voicesData from '../../data/servicenow/voices.json'
import { Brand, Region } from '../types'

const router = Router()

router.post('/', async (req: Request, res: Response) => {
  try {
    const { voiceId }: { voiceId: string } = req.body

    const voiceRaw = (voicesData as { id: string; name: string; region: string; persona: string; scoutContext: string }[])
      .find(v => v.id === voiceId)

    if (!voiceRaw) {
      return res.status(400).json({ error: 'Voice not found', detail: `No voice with id: ${voiceId}` })
    }

    const voice = {
      id: voiceRaw.id,
      name: voiceRaw.name,
      region: voiceRaw.region as Region,
      persona: voiceRaw.persona,
      scoutContext: voiceRaw.scoutContext,
    }

    const opportunities = await runScoutForVoice(brandData as Brand, voice)
    return res.json({ opportunities })
  } catch (err) {
    console.error('Scout error:', err)
    return res.status(500).json({ error: 'Scout failed', detail: String(err) })
  }
})

export default router
