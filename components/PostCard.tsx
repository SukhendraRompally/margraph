'use client'

import { GeneratedPost } from '@/types'
import { CheckCircle, AlertTriangle, XCircle, Copy, Pencil, Send } from 'lucide-react'
import { useState, useEffect } from 'react'

interface PostCardProps {
  post: GeneratedPost
  onPublish?: (content: string) => void
  isLoading?: boolean
}

const GUARDIAN_CONFIG = {
  pass:   { icon: CheckCircle,   color: 'text-green-400',  bg: 'bg-green-500/10 border-green-500/20',  label: 'Compliant' },
  review: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', label: 'Review' },
  block:  { icon: XCircle,       color: 'text-red-400',    bg: 'bg-red-500/10 border-red-500/20',       label: 'Blocked' },
}

const REGION_COLORS: Record<string, string> = {
  US: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
  India: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
}

export default function PostCard({ post, onPublish, isLoading }: PostCardProps) {
  const [editedContent, setEditedContent] = useState(post.content ?? '')
  const [isEditing, setIsEditing] = useState(false)
  const [copied, setCopied] = useState(false)

  // Sync content when a real post replaces the loading placeholder
  useEffect(() => {
    if (post.content) setEditedContent(post.content)
  }, [post.content])

  const guardian = post.guardian
  const guardianCfg = guardian ? GUARDIAN_CONFIG[guardian.status] : null
  const GuardianIcon = guardianCfg?.icon
  const isBlocked = guardian?.status === 'block'

  function handleCopy() {
    navigator.clipboard.writeText(editedContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (isLoading) {
    return (
      <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4 min-h-[260px] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex gap-1 mb-3">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <p className="text-xs text-slate-400">Generating post…</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-slate-800/50 rounded-xl border transition-colors p-4 flex flex-col gap-3 ${
      isBlocked ? 'border-red-500/30' :
      guardian?.status === 'review' ? 'border-yellow-500/30' :
      'border-slate-700/50'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-100">{post.voiceName}</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${REGION_COLORS[post.region] ?? 'text-slate-300 bg-slate-700 border-slate-600'}`}>
            {post.region}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {guardianCfg && GuardianIcon && (
            <div className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-full border font-medium ${guardianCfg.bg} ${guardianCfg.color}`}>
              <GuardianIcon size={10} />
              {guardianCfg.label}
            </div>
          )}
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-200 transition-colors"
            >
              <Pencil size={10} />
              Edit
            </button>
          )}
        </div>
      </div>

      {/* Post content — editable textarea or read-only */}
      <div className="flex-1">
        {isEditing ? (
          <textarea
            value={editedContent}
            onChange={e => setEditedContent(e.target.value)}
            rows={8}
            className="w-full bg-slate-700/50 border border-indigo-500/40 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-400 leading-relaxed resize-none"
          />
        ) : (
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{editedContent}</p>
        )}
      </div>

      {/* Edit note */}
      {isEditing && editedContent !== post.content && (
        <p className="text-[10px] text-indigo-400/70">
          · Edited from original — changes will be used in learning
        </p>
      )}

      {/* Guardian detail (review/block only) */}
      {guardian && guardian.status !== 'pass' && (
        <div className={`text-xs rounded-lg p-2.5 border ${guardianCfg?.bg} ${guardianCfg?.color}`}>
          <p className="font-medium mb-1">{guardian.summary}</p>
          {guardian.checks.filter(c => !c.passed).map((c, i) => (
            <p key={i} className="opacity-75">· {c.note ?? c.rule}</p>
          ))}
        </div>
      )}

      {/* Opportunity context */}
      {post.opportunity?.topic && (
        <div className="border-t border-slate-700/30 pt-2">
          <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Based on opportunity</p>
          <p className="text-[11px] text-slate-400 leading-relaxed">{post.opportunity.hook}</p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-700/50">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-200 transition-colors"
        >
          <Copy size={10} />
          {copied ? 'Copied!' : 'Copy'}
        </button>

        {onPublish && (
          <button
            onClick={() => { setIsEditing(false); onPublish(editedContent) }}
            disabled={isBlocked}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors bg-green-700 hover:bg-green-600 disabled:bg-slate-700 disabled:text-slate-500 text-white"
          >
            <Send size={11} />
            Publish
          </button>
        )}
      </div>
    </div>
  )
}
