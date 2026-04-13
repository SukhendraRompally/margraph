'use client'

import { Voice, StyleModel, STYLE_LABELS } from '@/types'
import StyleRadar from './StyleRadar'

interface VoiceCardProps {
  voice: Omit<Voice, 'styleModel' | 'lastUpdated'>
  styleModel: StyleModel
  previousModel?: StyleModel
  isSelected?: boolean
  onSelect?: () => void
}

const REGION_COLORS: Record<string, string> = {
  US: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
  India: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  UK: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
}

export default function VoiceCard({ voice, styleModel, previousModel, isSelected, onSelect }: VoiceCardProps) {
  const topDimensions = (Object.keys(STYLE_LABELS) as (keyof StyleModel)[])
    .sort((a, b) => styleModel[b] - styleModel[a])
    .slice(0, 3)

  return (
    <div
      onClick={onSelect}
      className={`rounded-lg p-3 border transition-colors cursor-pointer ${
        isSelected
          ? 'bg-indigo-600/20 border-indigo-500/60 ring-1 ring-indigo-500/40'
          : 'bg-slate-800/60 border-slate-700/50 hover:border-indigo-500/40'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-100 truncate">{voice.name}</p>
          <p className="text-xs text-slate-400 truncate">{voice.persona}</p>
        </div>
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ml-2 shrink-0 ${REGION_COLORS[voice.region] ?? 'bg-slate-700 text-slate-300'}`}>
          {voice.region}
        </span>
      </div>

      <div className="flex items-center gap-3 mt-2">
        <StyleRadar current={styleModel} previous={previousModel} size={80} />
        <div className="flex-1">
          <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Top traits</p>
          <div className="space-y-1">
            {topDimensions.map(dim => (
              <div key={dim} className="flex items-center gap-1.5">
                <div className="flex-1 h-1 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${styleModel[dim] * 100}%` }}
                  />
                </div>
                <span className="text-[9px] text-slate-400 w-12 truncate">
                  {STYLE_LABELS[dim].label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
