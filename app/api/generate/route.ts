import { NextRequest, NextResponse } from 'next/server'
import { runBridge } from '@/lib/agents/bridge'
import { runGuardian } from '@/lib/agents/guardian'
import { loadStyles } from '@/lib/styleModel'
import brandData from '@/data/servicenow/brand.json'
import voicesData from '@/data/servicenow/voices.json'
import { Brand, Voice, ContentOpportunity, GeneratedPost } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { voiceId, opportunity }: { voiceId: string; opportunity: ContentOpportunity } = await req.json()

    const brand = brandData as Brand
    const styles = loadStyles()

    const voiceBase = (voicesData as { id: string; name: string; region: string; persona: string; description: string; audienceDescription: string; toneDescription: string; platform: string }[])
      .find(v => v.id === voiceId)

    if (!voiceBase) {
      return NextResponse.json({ error: 'Voice not found', detail: `No voice with id: ${voiceId}` }, { status: 400 })
    }

    const styleModel = styles[voiceId]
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

    return NextResponse.json({ post })
  } catch (err) {
    console.error('Generate error:', err)
    return NextResponse.json({ error: 'Generation failed', detail: String(err) }, { status: 500 })
  }
}
