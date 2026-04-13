'use client'

import { PublishedPost, PostPerformance } from '@/types'
import { useState } from 'react'
import { Pencil } from 'lucide-react'

interface PerformanceInputProps {
  posts: PublishedPost[]
  onSubmit: (performances: PostPerformance[]) => void
  isLoading: boolean
}

const REGION_COLORS: Record<string, string> = {
  US: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
  India: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
}

export default function PerformanceInput({ posts, onSubmit, isLoading }: PerformanceInputProps) {
  const [performances, setPerformances] = useState<Record<string, Omit<PostPerformance, 'postId' | 'voiceId'>>>(
    Object.fromEntries(posts.map(p => [p.id, { impressions: 1000, engagementRate: 2.0, clicks: 20, comments: 5 }]))
  )

  function update(postId: string, field: keyof Omit<PostPerformance, 'postId' | 'voiceId'>, value: number) {
    setPerformances(prev => ({ ...prev, [postId]: { ...prev[postId], [field]: value } }))
  }

  function handleSubmit() {
    const result: PostPerformance[] = posts.map(p => ({
      postId: p.id,
      voiceId: p.voiceId,
      ...performances[p.id],
    }))
    onSubmit(result)
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-100 mb-1">Input Performance Data</h3>
        <p className="text-xs text-slate-400">
          Enter engagement metrics for each published post. If you edited a post before publishing, the Reflection Agent will factor in both the edits and the results.
        </p>
      </div>

      <div className="space-y-3">
        {posts.map(post => {
          const perf = performances[post.id]
          return (
            <div key={post.id} className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-slate-100">{post.voiceName}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${REGION_COLORS[post.region] ?? 'text-slate-300 bg-slate-700 border-slate-600'}`}>
                  {post.region}
                </span>
                {post.wasEdited && (
                  <span className="flex items-center gap-1 text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                    <Pencil size={9} />
                    Edited before publish
                  </span>
                )}
              </div>

              <p className="text-[11px] text-slate-500 mb-3 line-clamp-2">{post.publishedContent}</p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Impressions</label>
                  <input
                    type="number"
                    value={perf?.impressions ?? 1000}
                    onChange={e => update(post.id, 'impressions', Number(e.target.value))}
                    className="w-full bg-slate-700/50 border border-slate-600 text-slate-100 text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Engagement Rate %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={perf?.engagementRate ?? 2.0}
                    onChange={e => update(post.id, 'engagementRate', Number(e.target.value))}
                    className="w-full bg-slate-700/50 border border-slate-600 text-slate-100 text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Clicks</label>
                  <input
                    type="number"
                    value={perf?.clicks ?? 20}
                    onChange={e => update(post.id, 'clicks', Number(e.target.value))}
                    className="w-full bg-slate-700/50 border border-slate-600 text-slate-100 text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Comments</label>
                  <input
                    type="number"
                    value={perf?.comments ?? 5}
                    onChange={e => update(post.id, 'comments', Number(e.target.value))}
                    className="w-full bg-slate-700/50 border border-slate-600 text-slate-100 text-sm rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <button
        onClick={handleSubmit}
        disabled={isLoading}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-semibold rounded-xl transition-colors"
      >
        {isLoading ? 'Running Reflection Agent…' : 'Run Reflection & Update Style Models'}
      </button>
    </div>
  )
}
