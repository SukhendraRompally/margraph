import { RawSignal } from '../../types'

const QUERIES = [
  'enterprise AI automation',
  'IT workflow automation',
  'agentic AI enterprise',
  'digital transformation 2025',
]

export async function fetchNewsSignals(region: string): Promise<RawSignal[]> {
  const apiKey = process.env.NEWS_API_KEY
  if (!apiKey) return getMockNewsSignals(region)

  const signals: RawSignal[] = []

  for (const query of QUERIES.slice(0, 2)) {
    try {
      const res = await fetch(
        `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=3&apiKey=${apiKey}`
      )
      if (!res.ok) continue

      const data = await res.json() as { articles?: { title: string; description?: string; url: string }[] }
      for (const article of data.articles ?? []) {
        signals.push({
          source: 'news',
          title: article.title,
          summary: article.description ?? article.title,
          url: article.url,
          region,
        })
      }
    } catch {
      // Non-fatal
    }
  }

  return signals.length > 0 ? signals : getMockNewsSignals(region)
}

function getMockNewsSignals(region: string): RawSignal[] {
  return [
    {
      source: 'news',
      title: 'Gartner: 80% of enterprises will use AI agents for IT operations by 2026',
      summary: 'New Gartner research shows accelerating adoption of autonomous AI agents in enterprise IT, with cost reduction and speed as primary drivers.',
      region,
    },
    {
      source: 'news',
      title: 'IDC Report: Digital workflow automation delivers 3.5x ROI for enterprise IT teams',
      summary: 'IDC study across 500 enterprises finds workflow automation consistently delivers measurable returns within 18 months of deployment.',
      region,
    },
    {
      source: 'news',
      title: 'CIOs prioritise AI-powered ITSM as talent shortage drives automation push',
      summary: 'Survey of 300 CIOs reveals AI-driven IT service management is top investment priority for 2025 as enterprises face growing skills gaps.',
      region,
    },
    {
      source: 'news',
      title: 'India\'s IT sector leads Asia-Pacific in enterprise AI adoption, survey finds',
      summary: 'NASSCOM research shows Indian enterprises are adopting AI-powered workflows at twice the rate of regional peers, driven by scale requirements.',
      region,
    },
  ]
}
