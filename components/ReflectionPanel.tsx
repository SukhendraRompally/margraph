'use client'

import { ReflectionResult, StyleModel, STYLE_LABELS } from '@/types'
import StyleRadar from './StyleRadar'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface ReflectionPanelProps {
  results: ReflectionResult[]
  previousStyles: Record<string, StyleModel>
}

export default function ReflectionPanel({ results, previousStyles }: ReflectionPanelProps) {
  if (results.length === 0) return null

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-100 mb-1">Reflection Complete</h3>
        <p className="text-xs text-slate-400">The style models have been updated based on performance data. Here&apos;s what changed and why.</p>
      </div>

      {results.map(result => (
        <div key={result.voiceId} className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <h4 className="text-sm font-semibold text-slate-100">{result.voiceName}</h4>
            <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
              Style model updated
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
            {/* Radar comparison */}
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-2">Style Model</p>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <StyleRadar
                    current={result.updatedStyleModel}
                    previous={previousStyles[result.voiceId]}
                    size={120}
                  />
                  <p className="text-[9px] text-slate-500 mt-1">Current (solid) vs Before (dashed)</p>
                </div>
              </div>
            </div>

            {/* Deltas */}
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-2">What Changed</p>
              {result.deltas.length === 0 ? (
                <p className="text-xs text-slate-400">No style changes — current model is already well-calibrated.</p>
              ) : (
                <div className="space-y-2">
                  {result.deltas.map(delta => {
                    const DeltaIcon = delta.delta > 0.01 ? TrendingUp : delta.delta < -0.01 ? TrendingDown : Minus
                    const deltaColor = delta.delta > 0.01 ? 'text-green-400' : delta.delta < -0.01 ? 'text-red-400' : 'text-slate-400'
                    const label = STYLE_LABELS[delta.dimension]

                    return (
                      <div key={delta.dimension} className="bg-slate-700/30 rounded-lg p-2.5">
                        <div className="flex items-center gap-2 mb-1">
                          <DeltaIcon size={12} className={deltaColor} />
                          <span className="text-xs font-medium text-slate-200">{label.label}</span>
                          <span className={`text-xs font-mono ml-auto ${deltaColor}`}>
                            {delta.before.toFixed(2)} → {delta.after.toFixed(2)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{delta.reason}</p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Insights */}
          <div className="border-t border-slate-700/50 pt-4">
            <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-2">Key Insights</p>
            <ul className="space-y-1.5 mb-3">
              {result.insights.map((insight, i) => (
                <li key={i} className="text-xs text-slate-300 flex gap-2">
                  <span className="text-indigo-400 shrink-0">·</span>
                  {insight}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-400 leading-relaxed bg-slate-700/20 rounded-lg p-3 border border-slate-700/30">
              {result.summary}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
