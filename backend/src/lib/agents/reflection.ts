import { azureClient, DEPLOYMENT } from '../azureClient'
import { PublishedPost, PostPerformance, StyleModel, ReflectionResult, StyleModelDelta, STYLE_LABELS } from '../../types'

export async function runReflection(
  posts: PublishedPost[],
  performances: PostPerformance[],
  currentStyles: Record<string, StyleModel>
): Promise<ReflectionResult[]> {
  const results: ReflectionResult[] = []

  const postsByVoice = posts.reduce((acc, post) => {
    if (!acc[post.voiceId]) acc[post.voiceId] = []
    acc[post.voiceId].push(post)
    return acc
  }, {} as Record<string, PublishedPost[]>)

  for (const [voiceId, voicePosts] of Object.entries(postsByVoice)) {
    const currentStyle = currentStyles[voiceId]
    if (!currentStyle) continue

    const voiceName = voicePosts[0]?.voiceName ?? voiceId
    const voicePerformances = performances.filter(p => p.voiceId === voiceId)
    if (voicePerformances.length === 0) continue

    const postSummaries = voicePosts.map(post => {
      const perf = voicePerformances.find(p => p.postId === post.id)
      return {
        generatedContent: (post.content ?? '').slice(0, 300) + ((post.content?.length ?? 0) > 300 ? '...' : ''),
        publishedContent: (post.publishedContent ?? post.content ?? '').slice(0, 300) + (((post.publishedContent ?? post.content)?.length ?? 0) > 300 ? '...' : ''),
        wasEdited: post.wasEdited,
        styleUsed: post.styleModelUsed,
        performance: perf ? {
          engagementRate: perf.engagementRate,
          impressions: perf.impressions,
          clicks: perf.clicks,
          comments: perf.comments,
        } : null,
      }
    }).filter(s => s.performance !== null)

    if (postSummaries.length === 0) continue

    const styleDescription = Object.entries(STYLE_LABELS).map(([key, val]) => {
      const current = currentStyle[key as keyof StyleModel]
      return `${val.label}: ${current.toFixed(2)} (${current < 0.33 ? val.low : current > 0.66 ? val.high : 'balanced'})`
    }).join('\n')

    const prompt = `You are the Reflection Agent for Margraph. Analyse the performance of recent LinkedIn posts for a specific brand Voice and recommend precise updates to their style model.

## Voice: ${voiceName}
**Current Style Model:**
${styleDescription}

## Posts and Performance Data
${postSummaries.map((s, i) => `
### Post ${i + 1}
**Published content:** ${s.publishedContent}${s.wasEdited ? `\n**Originally generated:** ${s.generatedContent}\n**Note:** Human edited this post before publishing — the published version reflects their corrections to tone, length, or style.` : ''}
**Performance:** ${s.performance?.engagementRate}% engagement, ${s.performance?.impressions} impressions, ${s.performance?.clicks} clicks, ${s.performance?.comments} comments
**Style used:** tone=${s.styleUsed.tone.toFixed(2)}, brevity=${s.styleUsed.brevity.toFixed(2)}, hookIntensity=${s.styleUsed.hookIntensity.toFixed(2)}, expertiseDepth=${s.styleUsed.expertiseDepth.toFixed(2)}, evidenceStyle=${s.styleUsed.evidenceStyle.toFixed(2)}, ctaFriction=${s.styleUsed.ctaFriction.toFixed(2)}, perspective=${s.styleUsed.perspective.toFixed(2)}, vocabularyRigor=${s.styleUsed.vocabularyRigor.toFixed(2)}
`).join('\n')}

Style dimensions (0.0 to 1.0):
- tone: 0=formal → 1=conversational
- brevity: 0=long-form → 1=punchy
- hookIntensity: 0=soft open → 1=strong hook
- expertiseDepth: 0=accessible → 1=technical
- evidenceStyle: 0=anecdotal → 1=data-driven
- ctaFriction: 0=soft ask → 1=direct ask
- perspective: 0=brand-out → 1=audience-in
- vocabularyRigor: 0=plain → 1=industry terms

Return JSON only:
{
  "insights": ["2-3 specific observations about what drove performance"],
  "deltas": [
    {
      "dimension": "dimensionName",
      "currentValue": <0-1>,
      "suggestedValue": <0-1>,
      "reason": "one sentence grounded in the data"
    }
  ],
  "summary": "2-3 sentence plain English summary of what changed and why"
}

Max 4 deltas. Only include dimensions where you have evidence.`

    try {
      const response = await azureClient.chat.completions.create({
        model: DEPLOYMENT,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
        temperature: 0.3,
      })

      const text = response.choices[0]?.message?.content ?? '{}'
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { insights: [], deltas: [], summary: '' }

      const updatedStyle = { ...currentStyle }
      const styleDeltaResults: StyleModelDelta[] = []

      for (const delta of result.deltas ?? []) {
        const dim = delta.dimension as keyof StyleModel
        if (dim in updatedStyle) {
          const before = updatedStyle[dim]
          const after = Math.max(0, Math.min(1, delta.suggestedValue))
          updatedStyle[dim] = after
          styleDeltaResults.push({ dimension: dim, before, after, delta: after - before, reason: delta.reason })
        }
      }

      results.push({
        voiceId,
        voiceName,
        insights: result.insights ?? [],
        deltas: styleDeltaResults,
        updatedStyleModel: updatedStyle,
        summary: result.summary ?? 'Reflection complete.',
      })
    } catch {
      results.push({
        voiceId,
        voiceName,
        insights: ['Could not complete reflection analysis.'],
        deltas: [],
        updatedStyleModel: currentStyle,
        summary: 'Reflection skipped due to an error.',
      })
    }
  }

  return results
}
