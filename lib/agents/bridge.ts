import { azureClient, DEPLOYMENT } from '@/lib/azureClient'
import { Brand, Voice, ContentOpportunity, StyleModel } from '@/types'
import { styleModelToPromptInstructions } from '@/lib/styleModel'

export async function runBridge(
  brand: Brand,
  voice: Voice,
  opportunity: ContentOpportunity,
  styleModel: StyleModel
): Promise<string> {
  const regionProfile = brand.regionProfiles[voice.region]
  const styleInstructions = styleModelToPromptInstructions(styleModel)

  const prompt = `You are the Bridge agent for Margraph. Your role is to generate a single, high-quality LinkedIn post that connects a trending signal to a brand's genuine value proposition.

## Brand Context
**Brand:** ${brand.name}
**Industry:** ${brand.industry}
**Core Value Props:**
${brand.valueProps.map(v => `- ${v}`).join('\n')}

**Hard Constraints (non-negotiable):**
${brand.hardConstraints.map(c => `- ${c}`).join('\n')}

## Voice Context
**Voice:** ${voice.name}
**Persona:** ${voice.persona}
**Audience:** ${voice.audienceDescription}
**Tone:** ${voice.toneDescription}
**Region:** ${voice.region}

## Regional Context (${voice.region})
${regionProfile?.culturalNotes ?? 'Standard professional context.'}

## Content Opportunity
**Topic:** ${opportunity.topic}
**Hook angle:** ${opportunity.hook}
**Why this fits the brand:** ${opportunity.why}
**Trending terms:** ${opportunity.trendingTerms.join(', ')}

## Style Instructions (learned from what performs for this Voice)
${styleInstructions}

## Your Task
Write a single LinkedIn post for ${voice.name} on this topic.

Requirements:
- Authentic to ${voice.name}'s voice and persona
- Connects the trending signal to a genuine brand insight — not a forced segue
- Complies with ALL hard constraints
- Applies the style instructions above
- Formatted for LinkedIn: natural line breaks, no markdown headers
- No hashtags unless genuinely organic (max 2-3 if used)
- Do NOT start with "I" as the first word

Write only the post content. No preamble, no explanation.`

  const response = await azureClient.chat.completions.create({
    model: DEPLOYMENT,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 600,
    temperature: 0.8,
  })

  return response.choices[0]?.message?.content?.trim() ?? ''
}
