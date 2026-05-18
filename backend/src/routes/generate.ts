import { Router, Request, Response } from 'express'
import { runBridge } from '../lib/agents/bridge'
import { runGuardian } from '../lib/agents/guardian'
import { loadStyles } from '../lib/styleModel'
import brandData from '../../data/servicenow/brand.json'
import voicesData from '../../data/servicenow/voices.json'
import { Brand, Voice, ContentOpportunity, GeneratedPost, StyleModel } from '../types'

const router = Router()

router.post('/', async (req: Request, res: Response) => {
  try {
    const { voiceId, opportunity, styleModel: clientStyleModel }: {
      voiceId: string
      opportunity: ContentOpportunity
      styleModel?: StyleModel
    } = req.body

    const brand = brandData as Brand

    const voiceBase = (voicesData as { id: string; name: string; region: string; persona: string; description: string; audienceDescription: string; toneDescription: string; platform: string }[])
      .find(v => v.id === voiceId)

    if (!voiceBase) {
      return res.status(400).json({ error: 'Voice not found', detail: `No voice with id: ${voiceId}` })
    }

    // Prefer style model sent by the client (reflects any learned updates stored in their browser)
    const styleModel = clientStyleModel ?? loadStyles()[voiceId]

    const voice: Voice = {
      ...voiceBase,
      region: voiceBase.region as Voice['region'],
      platform: voiceBase.platform as Voice['platform'],
      styleModel,
      lastUpdated: new Date().toISOString(),
    }

    const content = await runBridge(brand, voice, opportunity, styleModel)
    const guardian = await runGuardian(content, brand)

    const post: GeneratedPost = {
      id: `post-${voiceId}-${Date.now()}`,
      voiceId,
      voiceName: voiceBase.name,
      region: voice.region,
      platform: voice.platform,
      content,
      opportunity,
      styleModelUsed: styleModel,
      guardian,
      generatedAt: new Date().toISOString(),
    }

    return res.json({ post })
  } catch (err) {
    console.error('Generate error:', err)
    return res.status(500).json({ error: 'Generation failed', detail: String(err) })
  }
})

export default router
