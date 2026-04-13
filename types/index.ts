// ─── Style Model ────────────────────────────────────────────────────────────

export interface StyleModel {
  tone: number            // 0 = formal, 1 = conversational
  brevity: number         // 0 = long-form, 1 = punchy
  hookIntensity: number   // 0 = soft open, 1 = strong hook
  expertiseDepth: number  // 0 = accessible, 1 = deep technical
  evidenceStyle: number   // 0 = anecdotal, 1 = data-driven
  ctaFriction: number     // 0 = soft CTA, 1 = direct ask
  perspective: number     // 0 = brand-out ("we do X"), 1 = audience-in ("you're facing Y")
  vocabularyRigor: number // 0 = plain language, 1 = industry jargon
}

export const STYLE_DIMENSIONS: (keyof StyleModel)[] = [
  'tone', 'brevity', 'hookIntensity', 'expertiseDepth',
  'evidenceStyle', 'ctaFriction', 'perspective', 'vocabularyRigor'
]

export const STYLE_LABELS: Record<keyof StyleModel, { low: string; high: string; label: string }> = {
  tone:            { label: 'Tone',             low: 'Formal',       high: 'Conversational' },
  brevity:         { label: 'Brevity',           low: 'Long-form',    high: 'Punchy' },
  hookIntensity:   { label: 'Hook Intensity',    low: 'Soft open',    high: 'Strong hook' },
  expertiseDepth:  { label: 'Expertise Depth',   low: 'Accessible',   high: 'Technical' },
  evidenceStyle:   { label: 'Evidence Style',    low: 'Anecdotal',    high: 'Data-driven' },
  ctaFriction:     { label: 'CTA Friction',      low: 'Soft ask',     high: 'Direct ask' },
  perspective:     { label: 'Perspective',       low: 'Brand-out',    high: 'Audience-in' },
  vocabularyRigor: { label: 'Vocabulary',        low: 'Plain',        high: 'Industry terms' },
}

// ─── Brand ──────────────────────────────────────────────────────────────────

export interface RegionProfile {
  culturalNotes: string
  trendTopics: string[]
}

export interface Brand {
  id: string
  name: string
  industry: string
  description: string
  valueProps: string[]
  hardConstraints: string[]
  regionProfiles: Record<string, RegionProfile>
}

// ─── Voice ──────────────────────────────────────────────────────────────────

export type Platform = 'linkedin' | 'twitter' | 'instagram' | 'tiktok'
export type Region = 'US' | 'India' | 'UK' | 'Germany'

export interface Voice {
  id: string
  name: string
  region: Region
  persona: string
  description: string
  audienceDescription: string
  toneDescription: string
  platform: Platform
  styleModel: StyleModel
  lastUpdated: string
}

// ─── Scout ──────────────────────────────────────────────────────────────────

export interface RawSignal {
  source: 'trends' | 'reddit' | 'news'
  title: string
  summary: string
  url?: string
  region: string
  engagementSignal?: string
}

export interface ContentOpportunity {
  id: string
  topic: string
  hook: string
  why: string           // Why this is relevant to the brand
  signalStrength: number  // 0–100
  brandFit: number        // 0–100
  region: string
  sourceSignals: string[] // Human-readable signal sources
  trendingTerms: string[]
}

// A Scout result scoped to a specific Voice
export interface VoiceOpportunity {
  voiceId: string
  voiceName: string
  region: Region
  persona: string
  opportunity: ContentOpportunity
}

// ─── Posts ──────────────────────────────────────────────────────────────────

export type GuardianStatus = 'pass' | 'review' | 'block'

export interface GuardianResult {
  status: GuardianStatus
  checks: { rule: string; passed: boolean; note?: string }[]
  summary: string
}

export interface GeneratedPost {
  id: string
  voiceId: string
  voiceName: string
  region: Region
  platform: Platform
  content: string
  opportunity: ContentOpportunity
  styleModelUsed: StyleModel
  guardian?: GuardianResult
  generatedAt: string
}

export interface PublishedPost extends GeneratedPost {
  publishedContent: string  // final content after any human edits
  wasEdited: boolean        // true if publishedContent !== content
  publishedAt: string
}

// ─── Performance & Reflection ────────────────────────────────────────────────

export interface PostPerformance {
  postId: string
  voiceId: string
  impressions: number
  engagementRate: number  // percentage, e.g. 4.2
  clicks: number
  comments: number
}

export interface StyleModelDelta {
  dimension: keyof StyleModel
  before: number
  after: number
  delta: number
  reason: string
}

export interface ReflectionResult {
  voiceId: string
  voiceName: string
  insights: string[]
  deltas: StyleModelDelta[]
  updatedStyleModel: StyleModel
  summary: string
}

// ─── App State ───────────────────────────────────────────────────────────────

export type AppTab = 'discover' | 'create' | 'learn'
