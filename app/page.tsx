'use client'

import { useState, useEffect } from 'react'
import {
  ContentOpportunity, GeneratedPost, PublishedPost, PostPerformance,
  ReflectionResult, StyleModel, AppTab
} from '@/types'
import voicesData from '@/data/servicenow/voices.json'
import defaultStyles from '@/data/servicenow/styles.json'

const STYLES_STORAGE_KEY = 'margraph:styles'

function loadStoredStyles(): Record<string, StyleModel> {
  try {
    const raw = localStorage.getItem(STYLES_STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Record<string, StyleModel>
  } catch { /* ignore */ }
  return defaultStyles as Record<string, StyleModel>
}
import OpportunityCard from '@/components/OpportunityCard'
import PostCard from '@/components/PostCard'
import VoiceCard from '@/components/VoiceCard'
import PerformanceInput from '@/components/PerformanceInput'
import ReflectionPanel from '@/components/ReflectionPanel'
import type { Voice as VoiceType } from '@/types'
import { Radar, Zap, BarChart2, RefreshCw, ChevronRight } from 'lucide-react'

type VoiceBase = Omit<VoiceType, 'styleModel' | 'lastUpdated'>

const TABS: { id: AppTab; label: string; icon: React.ElementType }[] = [
  { id: 'discover', label: 'Discover', icon: Radar },
  { id: 'create',   label: 'Create',   icon: Zap },
  { id: 'learn',    label: 'Learn',    icon: BarChart2 },
]

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<AppTab>('discover')
  const [styles, setStyles] = useState<Record<string, StyleModel>>(defaultStyles as Record<string, StyleModel>)
  const [previousStyles, setPreviousStyles] = useState<Record<string, StyleModel>>({})

  useEffect(() => {
    setStyles(loadStoredStyles())
  }, [])

  // Voice + opportunity selection
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>(null)
  const [opportunities, setOpportunities] = useState<ContentOpportunity[]>([])
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)

  // Post generation
  const [currentPost, setCurrentPost] = useState<GeneratedPost | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)

  // Published posts + reflection
  const [publishedPosts, setPublishedPosts] = useState<PublishedPost[]>([])
  const [reflectionResults, setReflectionResults] = useState<ReflectionResult[]>([])
  const [isReflecting, setIsReflecting] = useState(false)
  const [reflectError, setReflectError] = useState<string | null>(null)

  const voices = voicesData as unknown as VoiceBase[]

  function handleVoiceSelect(voiceId: string) {
    if (voiceId === selectedVoiceId) return
    setSelectedVoiceId(voiceId)
    setOpportunities([])
    setSelectedOpportunityId(null)
    setCurrentPost(null)
    setScanError(null)
    setGenerateError(null)
  }

  async function handleScan() {
    if (!selectedVoiceId) return
    setIsScanning(true)
    setScanError(null)
    setOpportunities([])
    setSelectedOpportunityId(null)
    setCurrentPost(null)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/scout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceId: selectedVoiceId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail ?? data.error)
      setOpportunities(data.opportunities)
    } catch (err) {
      setScanError(String(err))
    } finally {
      setIsScanning(false)
    }
  }

  async function handleGenerate() {
    if (!selectedVoiceId || !selectedOpportunityId) return
    const opportunity = opportunities.find(o => o.id === selectedOpportunityId)
    if (!opportunity) return

    setIsGenerating(true)
    setGenerateError(null)
    setCurrentPost(null)
    setActiveTab('create')
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceId: selectedVoiceId, opportunity, styleModel: styles[selectedVoiceId] }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail ?? data.error)
      setCurrentPost(data.post)
    } catch (err) {
      setGenerateError(String(err))
    } finally {
      setIsGenerating(false)
    }
  }

  function handlePublish(content: string) {
    if (!currentPost) return
    const published: PublishedPost = {
      ...currentPost,
      publishedContent: content,
      wasEdited: content !== currentPost.content,
      publishedAt: new Date().toISOString(),
    }
    setPublishedPosts(prev => [...prev, published])
    setActiveTab('learn')
  }

  async function handleReflect(performances: PostPerformance[]) {
    setIsReflecting(true)
    setReflectError(null)
    setPreviousStyles({ ...styles })
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reflect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ posts: publishedPosts, performances, currentStyles: styles }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail ?? data.error)
      setReflectionResults(data.results)
      setStyles(data.updatedStyles)
      localStorage.setItem(STYLES_STORAGE_KEY, JSON.stringify(data.updatedStyles))
    } catch (err) {
      setReflectError(String(err))
    } finally {
      setIsReflecting(false)
    }
  }

  function handleNewCycle() {
    setReflectionResults([])
    setOpportunities([])
    setSelectedOpportunityId(null)
    setCurrentPost(null)
    setPublishedPosts([])
    setActiveTab('discover')
  }

  const selectedVoice = voices.find(v => v.id === selectedVoiceId)
  const selectedOpportunity = opportunities.find(o => o.id === selectedOpportunityId) ?? null

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      {/* ── Sidebar ── */}
      <aside className="w-64 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">M</span>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-100 leading-none">Margraph</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Autonomous Marketing</p>
            </div>
          </div>
        </div>

        <div className="p-4 border-b border-slate-800">
          <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-2">Active Brand</p>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-green-700 rounded-md flex items-center justify-center text-[10px] font-bold text-white">SN</div>
            <div>
              <p className="text-sm font-medium text-slate-100">ServiceNow</p>
              <p className="text-[10px] text-slate-400">Enterprise SaaS · LinkedIn</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <p className="text-[10px] text-slate-500 uppercase tracking-wide px-1 mb-1">
            Voices — select to begin
          </p>
          {voices.map(voice => (
            <VoiceCard
              key={voice.id}
              voice={voice}
              styleModel={styles[voice.id] ?? defaultStyles[voice.id as keyof typeof defaultStyles] as StyleModel}
              previousModel={previousStyles[voice.id]}
              isSelected={selectedVoiceId === voice.id}
              onSelect={() => handleVoiceSelect(voice.id)}
            />
          ))}
        </div>

        <div className="p-3 border-t border-slate-800">
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Loop active · {voices.length} voices
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="shrink-0 bg-slate-900/80 backdrop-blur border-b border-slate-800 px-6 py-3 flex items-center gap-4">
          <nav className="flex gap-1">
            {TABS.map(tab => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              )
            })}
          </nav>

          {/* Breadcrumb — shows current selection state */}
          {selectedVoice && (
            <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-400">
              <span className="text-slate-300 font-medium">{selectedVoice.name}</span>
              {selectedOpportunity && (
                <>
                  <ChevronRight size={12} />
                  <span className="text-slate-400 truncate max-w-[200px]">{selectedOpportunity.topic}</span>
                </>
              )}
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto">

          {/* ── DISCOVER ── */}
          {activeTab === 'discover' && (
            <div className="p-6 max-w-3xl">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-100 mb-1">Discover Opportunities</h2>
                <p className="text-sm text-slate-400">
                  Select a Voice from the sidebar, scan for tailored opportunities, then pick one to generate a post.
                </p>
              </div>

              {!selectedVoiceId ? (
                <div className="text-center py-16 text-slate-500 border border-dashed border-slate-700 rounded-xl">
                  <Radar size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Select a Voice from the sidebar to get started</p>
                  <p className="text-xs mt-1 text-slate-600">Each Voice gets opportunities tailored to its persona and audience</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <button
                      onClick={handleScan}
                      disabled={isScanning}
                      className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      <RefreshCw size={14} className={isScanning ? 'animate-spin' : ''} />
                      {isScanning
                        ? 'Scanning…'
                        : opportunities.length > 0
                        ? `Rescan for ${selectedVoice?.name}`
                        : `Scan for ${selectedVoice?.name}`}
                    </button>

                    {selectedOpportunityId && (
                      <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="flex items-center gap-2 px-5 py-2.5 bg-green-700 hover:bg-green-600 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-semibold rounded-xl transition-colors"
                      >
                        <Zap size={14} />
                        Generate Post
                      </button>
                    )}
                  </div>

                  {isScanning && (
                    <div className="space-y-2 mb-6">
                      {['Scanning Reddit signals…', 'Fetching industry news…', 'Analysing brand fit…'].map(msg => (
                        <div key={msg} className="flex items-center gap-2 text-xs text-slate-400">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                          {msg}
                        </div>
                      ))}
                    </div>
                  )}

                  {scanError && (
                    <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                      {scanError}
                    </div>
                  )}

                  {opportunities.length > 0 && (
                    <div>
                      <p className="text-xs text-slate-400 mb-3">
                        {opportunities.length} opportunities for <span className="text-slate-200">{selectedVoice?.name}</span> — select one, then Generate Post
                      </p>
                      <div className="space-y-3">
                        {opportunities.map(opp => (
                          <OpportunityCard
                            key={opp.id}
                            opportunity={opp}
                            isSelected={selectedOpportunityId === opp.id}
                            onSelect={() => setSelectedOpportunityId(opp.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {!isScanning && opportunities.length === 0 && !scanError && (
                    <div className="text-center py-12 text-slate-500">
                      <p className="text-sm">Click Scan to discover opportunities for <span className="text-slate-300">{selectedVoice?.name}</span></p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── CREATE ── */}
          {activeTab === 'create' && (
            <div className="p-6 max-w-2xl">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-100 mb-1">Generated Post</h2>
                <p className="text-sm text-slate-400">
                  Review and edit the post, then hit Publish. Any edits you make will be factored into the learning alongside engagement data.
                </p>
              </div>

              {generateError && (
                <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                  {generateError}
                </div>
              )}

              {(currentPost || isGenerating) ? (
                isGenerating
                  ? <PostCard key="loading" post={{} as GeneratedPost} isLoading />
                  : currentPost && (
                      <PostCard
                        key={currentPost.id}
                        post={currentPost}
                        onPublish={handlePublish}
                      />
                    )
              ) : (
                <div className="text-center py-16 text-slate-500">
                  <Zap size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No post yet — go to Discover, select an opportunity, and click Generate</p>
                </div>
              )}
            </div>
          )}

          {/* ── LEARN ── */}
          {activeTab === 'learn' && (
            <div className="p-6 max-w-4xl">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-100 mb-1">Reflect &amp; Learn</h2>
                <p className="text-sm text-slate-400">
                  Enter engagement data for published posts. The Reflection Agent updates each Voice&apos;s style model based on what worked — including any edits you made.
                </p>
              </div>

              {reflectError && (
                <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                  {reflectError}
                </div>
              )}

              {publishedPosts.length === 0 ? (
                <div className="text-center py-16 text-slate-500">
                  <BarChart2 size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Publish a post first, then come here to input its performance</p>
                </div>
              ) : reflectionResults.length > 0 ? (
                <div className="space-y-6">
                  <ReflectionPanel results={reflectionResults} previousStyles={previousStyles} />
                  <button
                    onClick={handleNewCycle}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    <RefreshCw size={14} />
                    Start New Cycle
                  </button>
                </div>
              ) : (
                <PerformanceInput
                  posts={publishedPosts}
                  onSubmit={handleReflect}
                  isLoading={isReflecting}
                />
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
