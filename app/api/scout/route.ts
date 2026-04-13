import { NextRequest, NextResponse } from 'next/server'
import { runScoutForVoice } from '@/lib/agents/scout'
import brandData from '@/data/servicenow/brand.json'
import voicesData from '@/data/servicenow/voices.json'
import { Brand, Region } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { voiceId }: { voiceId: string } = await req.json()

    const voiceRaw = (voicesData as { id: string; name: string; region: string; persona: string; scoutContext: string }[])
      .find(v => v.id === voiceId)

    if (!voiceRaw) {
      return NextResponse.json({ error: 'Voice not found', detail: `No voice with id: ${voiceId}` }, { status: 400 })
    }

    const voice = {
      id: voiceRaw.id,
      name: voiceRaw.name,
      region: voiceRaw.region as Region,
      persona: voiceRaw.persona,
      scoutContext: voiceRaw.scoutContext,
    }

    const opportunities = await runScoutForVoice(brandData as Brand, voice)
    return NextResponse.json({ opportunities })
  } catch (err) {
    console.error('Scout error:', err)
    return NextResponse.json({ error: 'Scout failed', detail: String(err) }, { status: 500 })
  }
}
