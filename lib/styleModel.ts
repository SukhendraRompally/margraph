import { StyleModel, STYLE_LABELS } from '@/types'

// Translate numeric style model values into natural language instructions for the Bridge prompt
export function styleModelToPromptInstructions(style: StyleModel): string {
  const instructions: string[] = []

  // Tone
  if (style.tone < 0.3) {
    instructions.push('Use a formal, professional tone. Avoid contractions and casual phrasing.')
  } else if (style.tone > 0.7) {
    instructions.push('Use a conversational, approachable tone. Contractions and natural phrasing are encouraged.')
  } else {
    instructions.push('Balance professional credibility with approachable warmth.')
  }

  // Brevity
  if (style.brevity < 0.3) {
    instructions.push('Write in long-form. Develop ideas fully. 200-300 words is appropriate.')
  } else if (style.brevity > 0.7) {
    instructions.push('Be punchy and concise. Every sentence must earn its place. Under 120 words.')
  } else {
    instructions.push('Aim for 150-200 words. Substantive but not padded.')
  }

  // Hook intensity
  if (style.hookIntensity < 0.3) {
    instructions.push('Open with a calm, considered observation — not a provocation or bold claim.')
  } else if (style.hookIntensity > 0.7) {
    instructions.push('Open with a strong, attention-grabbing hook. The first line must stop the scroll.')
  } else {
    instructions.push('Open with a clear, interesting statement that earns continued reading.')
  }

  // Expertise depth
  if (style.expertiseDepth < 0.3) {
    instructions.push('Write for a general business audience. Explain concepts without assuming prior knowledge.')
  } else if (style.expertiseDepth > 0.7) {
    instructions.push('Write for a technically literate audience. Assume knowledge of industry concepts and tooling.')
  } else {
    instructions.push('Balance accessibility with substance. Define jargon only where necessary.')
  }

  // Evidence style
  if (style.evidenceStyle < 0.3) {
    instructions.push('Lead with narrative and anecdote. Stories over statistics.')
  } else if (style.evidenceStyle > 0.7) {
    instructions.push('Ground claims in data, statistics, and specific metrics where possible.')
  } else {
    instructions.push('Mix narrative with supporting evidence. At least one data point or specific example.')
  }

  // CTA friction
  if (style.ctaFriction < 0.3) {
    instructions.push('End with a soft, open invitation — a question or gentle prompt. No hard sell.')
  } else if (style.ctaFriction > 0.7) {
    instructions.push('End with a clear, direct call to action.')
  } else {
    instructions.push('Close with a low-friction prompt — a thought-provoking question or soft next step.')
  }

  // Perspective
  if (style.perspective < 0.3) {
    instructions.push('Write from the brand\'s perspective ("We believe...", "Our platform..."). Brand-out framing.')
  } else if (style.perspective > 0.7) {
    instructions.push('Write from the audience\'s perspective ("You\'re dealing with...", "Your team faces..."). Audience-in framing.')
  } else {
    instructions.push('Balance brand perspective with audience empathy.')
  }

  // Vocabulary rigor
  if (style.vocabularyRigor < 0.3) {
    instructions.push('Use plain, accessible language. Avoid jargon and acronyms.')
  } else if (style.vocabularyRigor > 0.7) {
    instructions.push('Use precise industry terminology. Technical vocabulary signals credibility to this audience.')
  } else {
    instructions.push('Use industry terms naturally, but don\'t over-engineer the vocabulary.')
  }

  return instructions.join('\n')
}

// Calculate delta between two style models
export function calculateDeltas(before: StyleModel, after: StyleModel) {
  return Object.keys(before).map((key) => {
    const dim = key as keyof StyleModel
    return {
      dimension: dim,
      before: before[dim],
      after: after[dim],
      delta: after[dim] - before[dim],
    }
  }).filter(d => Math.abs(d.delta) > 0.01)
}

// Load styles from JSON file (server-side only)
export function loadStyles(): Record<string, StyleModel> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require('path') as typeof import('path')
  const filePath = path.join(process.cwd(), 'data/servicenow/styles.json')
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Record<string, StyleModel>
}

// Save updated styles (server-side only)
export function saveStyles(styles: Record<string, StyleModel>) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require('path') as typeof import('path')
  const filePath = path.join(process.cwd(), 'data/servicenow/styles.json')
  fs.writeFileSync(filePath, JSON.stringify(styles, null, 2))
}

export function getStyleLabel(dimension: keyof StyleModel): string {
  return STYLE_LABELS[dimension].label
}
