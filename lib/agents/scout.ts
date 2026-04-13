import { azureClient, DEPLOYMENT } from '@/lib/azureClient'
import { Brand, ContentOpportunity, Region } from '@/types'
import { fetchRedditSignals } from '@/lib/sources/reddit'
import { fetchNewsSignals } from '@/lib/sources/news'

export interface VoiceConfig {
  id: string
  name: string
  region: Region
  persona: string
  scoutContext: string
}

function getRedditContext(persona: string): 'corporate' | 'executive' | 'developer' {
  const p = persona.toLowerCase()
  if (p.includes('ceo') || p.includes('thought leadership') || p.includes('executive')) return 'executive'
  if (p.includes('developer') || p.includes('engineer')) return 'developer'
  return 'corporate'
}

export async function runScoutForVoice(
  brand: Brand,
  voice: VoiceConfig
): Promise<ContentOpportunity[]> {
  const context = getRedditContext(voice.persona)

  const [redditSignals, newsSignals] = await Promise.all([
    fetchRedditSignals(voice.region, context),
    fetchNewsSignals(voice.region),
  ])

  const allSignals = [...redditSignals, ...newsSignals]

  const signalText = allSignals.map(s =>
    `[${s.source.toUpperCase()} | ${s.region}] ${s.title}\n  → ${s.summary}${s.engagementSignal ? ` (${s.engagementSignal})` : ''}`
  ).join('\n\n')

  const prompt = `You are the Scout agent for Margraph, an autonomous marketing intelligence system.

Your job is to find the best content opportunities for a specific brand Voice, tailored to that voice's persona, audience, and region.

## Brand: ${brand.name}
**Industry:** ${brand.industry}
**Value Propositions:**
${brand.valueProps.map(v => `- ${v}`).join('\n')}

## Voice: ${voice.name}
**Region:** ${voice.region}
**Persona:** ${voice.persona}
**What to look for:** ${voice.scoutContext}

## Raw Signals Gathered Today
${signalText}

## Your Task
Find the 3 best content opportunities from the signals above, tailored specifically to this voice's persona and audience.

Each opportunity must be:
1. Genuinely relevant to THIS voice's persona and audience (not a generic brand topic)
2. Timely based on real signals above
3. Authentically connected to the brand — not forced
4. Distinct from each other — different topics, angles, or audience needs

Return a JSON array with exactly 3 objects:
[
  {
    "id": "opp-1",
    "topic": "concise topic title (5-8 words)",
    "hook": "the specific angle that makes this timely and relevant (1 sentence)",
    "why": "why this opportunity fits this voice's persona and audience (1-2 sentences)",
    "signalStrength": <0-100>,
    "brandFit": <0-100>,
    "region": "${voice.region}",
    "sourceSignals": ["1-2 specific signals from above that drove this"],
    "trendingTerms": ["2-3 trending terms"]
  }
]

Return only the JSON array, no other text.`

  const response = await azureClient.chat.completions.create({
    model: DEPLOYMENT,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 2000,
    temperature: 0.7,
  })

  const text = response.choices[0]?.message?.content ?? ''
  const jsonMatch = text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) throw new Error('Could not parse Scout response as JSON')

  const raw = JSON.parse(jsonMatch[0]) as ContentOpportunity[]
  // Ensure unique IDs scoped to voice
  return raw.map((opp, i) => ({ ...opp, id: `opp-${voice.id}-${i + 1}` }))
}
