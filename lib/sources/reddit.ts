import { RawSignal } from '@/types'

// Subreddit sets tuned to each persona type
const SUBREDDITS_BY_CONTEXT: Record<string, string[]> = {
  corporate:  ['sysadmin', 'ITManagers', 'BusinessIntelligence', 'artificial'],
  executive:  ['technology', 'business', 'artificial', 'MachineLearning'],
  developer:  ['devops', 'programming', 'node', 'softwareengineering', 'MachineLearning'],
}

export async function fetchRedditSignals(region: string, context: 'corporate' | 'executive' | 'developer' = 'corporate'): Promise<RawSignal[]> {
  const subreddits = SUBREDDITS_BY_CONTEXT[context] ?? SUBREDDITS_BY_CONTEXT.corporate
  const signals: RawSignal[] = []

  for (const subreddit of subreddits.slice(0, 3)) {
    try {
      const res = await fetch(
        `https://www.reddit.com/r/${subreddit}/hot.json?limit=5`,
        {
          headers: { 'User-Agent': 'Margraph/1.0 (content research bot)' },
          next: { revalidate: 3600 },
        }
      )
      if (!res.ok) continue

      const data = await res.json()
      const posts = data?.data?.children ?? []

      for (const post of posts.slice(0, 3)) {
        const p = post.data
        if (p.score < 50) continue
        signals.push({
          source: 'reddit',
          title: p.title,
          summary: `r/${subreddit} — ${p.score} upvotes, ${p.num_comments} comments`,
          url: `https://reddit.com${p.permalink}`,
          region,
          engagementSignal: `${p.score} upvotes`,
        })
      }
    } catch {
      // Non-fatal
    }
  }

  return signals
}
