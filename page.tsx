'use client'
import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { Sparkles, RefreshCw, Zap, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { getCat, scoreColor, scoreGlow } from '@/lib/utils'
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'

export default function InsightsPage() {
  const { aiLoading, setAiLoading, setLastInsight } = useStore()
  const [insights, setInsights] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const latest = insights[0]

  useEffect(() => {
    fetch('/api/insights?limit=8').then(r => r.json()).then(d => { setInsights(d.insights || []); setLoading(false) })
  }, [])

  async function runAnalysis() {
    setAiLoading(true)
    try {
      const r = await fetch('/api/ai/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: new Date().toISOString() }) })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setInsights(p => [d.insight, ...p])
      setLastInsight(d.insight)
      toast.success('ANALYSIS COMPLETE ⚡')
    } catch (err: any) { toast.error(err.message || 'Check your Gemini API key')
    } finally { setAiLoading(false) }
  }

  const pieData = latest?.timeBreakdown
    ? Object.entries(latest.timeBreakdown).map(([k, v]) => ({ name: getCat(k).label, value: Math.round((v as number) * 10) / 10, color: getCat(k).color })).filter(d => d.value > 0)
    : []

  const trendData = [...insights].reverse().map((ins, i) => ({ week: `W${i + 1}`, score: ins.productivityScore, date: format(new Date(ins.createdAt), 'MMM d') }))
  const score = latest?.productivityScore || 0
  const glow = scoreGlow(score)

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-xs text-white/30 tracking-[0.2em] mb-1">// AI INTELLIGENCE</p>
          <h1 className="font-display text-xl font-bold uppercase tracking-wider gradient-text-chrona">Insights</h1>
          {latest && <p className="font-mono text-xs text-white/20 mt-1">LAST SCAN: {format(new Date(latest.createdAt), 'MMM d, yyyy · h:mm a').toUpperCase()}</p>}
        </div>
        <button onClick={runAnalysis} disabled={aiLoading}
          className="btn-neon text-xs py-2.5 px-5 flex items-center gap-2 disabled:opacity-40">
          {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {aiLoading ? 'SCANNING WEEK...' : 'RUN ANALYSIS'}
        </button>
      </div>

      {!loading && !latest && (
        <div className="glass-bright rounded-lg p-16 text-center" style={{ border: '1px solid rgba(0,255,247,0.08)' }}>
          <Sparkles className="w-12 h-12 mx-auto mb-4" style={{ color: 'rgba(0,255,247,0.2)' }} />
          <h2 className="font-display text-xl uppercase font-bold text-white/50 mb-2">NO DATA YET</h2>
          <p className="text-white/30 text-sm mb-6">Add events to your calendar, then run an AI scan to get insights.</p>
          <button onClick={runAnalysis} disabled={aiLoading} className="btn-neon text-xs py-2.5 px-8">{aiLoading ? 'SCANNING...' : 'RUN FIRST SCAN'}</button>
        </div>
      )}

      {latest && (
        <>
          {/* Score + Summary */}
          <div className="grid md:grid-cols-3 gap-5">
            <div className="glass-bright rounded-lg p-6 flex flex-col items-center justify-center" style={{ border: `1px solid ${glow}22` }}>
              <p className="font-mono text-xs tracking-[0.2em] text-white/30 mb-4">PRODUCTIVITY SCORE</p>
              <div className="relative w-32 h-32">
                <svg className="w-full h-full" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <circle cx="60" cy="60" r="52" fill="none" stroke={glow} strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${(score / 100) * 326.7} 326.7`} transform="rotate(-90 60 60)"
                    style={{ filter: `drop-shadow(0 0 6px ${glow})`, transition: 'all 1s ease' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-4xl font-black" style={{ color: glow, textShadow: `0 0 20px ${glow}` }}>{score}</span>
                  <span className="font-mono text-xs text-white/30">/100</span>
                </div>
              </div>
              <p className="font-mono text-xs mt-3 tracking-widest" style={{ color: glow }}>
                {score >= 80 ? '🚀 OPTIMAL' : score >= 60 ? '⚡ GOOD' : '📈 NEEDS WORK'}
              </p>
              <p className="font-mono text-xs text-white/20 mt-1">BALANCE: {latest.balanceScore}/100</p>
            </div>

            <div className="md:col-span-2 glass-bright rounded-lg p-6" style={{ border: '1px solid rgba(0,255,247,0.08)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5" style={{ color: '#00fff7', filter: 'drop-shadow(0 0 4px #00fff7)' }} />
                <p className="font-mono text-xs tracking-[0.2em]" style={{ color: '#00fff7' }}>// WEEKLY SUMMARY</p>
              </div>
              <p className="text-white/60 leading-relaxed mb-4">{latest.summary}</p>
              {latest.overloadWarning && (
                <div className="flex items-center gap-2 p-3 rounded mb-4 font-mono text-xs" style={{ background: 'rgba(255,238,0,0.06)', border: '1px solid rgba(255,238,0,0.15)', color: '#ffee00' }}>
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  SCHEDULE OVERLOAD DETECTED — CONSIDER REMOVING OR SPACING EVENTS
                </div>
              )}
              {latest.focusBlocks?.length > 0 && (
                <div>
                  <p className="font-mono text-xs text-white/25 tracking-widest mb-2">RECOMMENDED FOCUS BLOCKS</p>
                  <div className="flex flex-wrap gap-2">
                    {latest.focusBlocks.map((b: string, i: number) => (
                      <span key={i} className="font-mono text-xs px-3 py-1.5 rounded" style={{ background: 'rgba(0,255,247,0.08)', border: '1px solid rgba(0,255,247,0.15)', color: '#00fff7', fontSize: '10px' }}>
                        🎯 {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-5">
            {pieData.length > 0 && (
              <div className="glass-bright rounded-lg p-6" style={{ border: '1px solid rgba(0,255,247,0.08)' }}>
                <p className="font-mono text-xs text-white/30 tracking-[0.2em] mb-4">// TIME BREAKDOWN</p>
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="50%" height={180}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={42} outerRadius={72} paddingAngle={4} dataKey="value">
                        {pieData.map((e, i) => <Cell key={i} fill={e.color} style={{ filter: `drop-shadow(0 0 4px ${e.color})` }} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-2">
                    {pieData.map(item => (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.color, boxShadow: `0 0 4px ${item.color}` }} />
                          <span className="font-mono text-xs text-white/40">{item.name.toUpperCase()}</span>
                        </div>
                        <span className="font-mono text-xs font-bold" style={{ color: item.color }}>{item.value}h</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {trendData.length > 1 && (
              <div className="glass-bright rounded-lg p-6" style={{ border: '1px solid rgba(0,255,247,0.08)' }}>
                <p className="font-mono text-xs text-white/30 tracking-[0.2em] mb-4">// PRODUCTIVITY TREND</p>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00fff7" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00fff7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,255,247,0.05)" />
                    <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.25)', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.25)', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#0d0d1a', border: '1px solid rgba(0,255,247,0.2)', borderRadius: 4, fontSize: 11, fontFamily: 'JetBrains Mono' }} labelStyle={{ color: 'rgba(255,255,255,0.5)' }} itemStyle={{ color: '#00fff7' }} />
                    <Area type="monotone" dataKey="score" stroke="#00fff7" strokeWidth={2} fill="url(#sg)" dot={{ fill: '#00fff7', r: 3, filter: 'drop-shadow(0 0 4px #00fff7)' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {latest.suggestions?.length > 0 && (
            <div className="glass-bright rounded-lg p-6" style={{ border: '1px solid rgba(255,238,0,0.08)' }}>
              <div className="flex items-center gap-2 mb-5">
                <Zap className="w-3.5 h-3.5" style={{ color: '#ffee00', filter: 'drop-shadow(0 0 4px #ffee00)' }} />
                <p className="font-mono text-xs tracking-[0.2em]" style={{ color: '#ffee00' }}>// AI RECOMMENDATIONS</p>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {latest.suggestions.map((s: string, i: number) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded" style={{ background: 'rgba(255,238,0,0.03)', border: '1px solid rgba(255,238,0,0.08)' }}>
                    <div className="w-5 h-5 flex items-center justify-center flex-shrink-0 font-mono text-xs font-bold" style={{ color: '#ffee00', background: 'rgba(255,238,0,0.1)', borderRadius: '2px' }}>{i + 1}</div>
                    <p className="text-sm text-white/50 leading-relaxed">{s}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {insights.length > 1 && (
            <div className="glass-bright rounded-lg p-6" style={{ border: '1px solid rgba(0,255,247,0.06)' }}>
              <p className="font-mono text-xs text-white/30 tracking-[0.2em] mb-4">// SCAN HISTORY</p>
              <div className="space-y-2">
                {insights.slice(1).map(ins => (
                  <div key={ins.id} className="flex items-center justify-between p-3 rounded hover:bg-white/2 transition-colors" style={{ border: '1px solid rgba(255,255,255,0.04)' }}>
                    <div>
                      <p className="font-mono text-xs text-white/50">{format(new Date(ins.createdAt), 'MMM d, yyyy · h:mm a').toUpperCase()}</p>
                      <p className="text-xs text-white/25 mt-0.5 line-clamp-1">{ins.summary}</p>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                      <span className="font-display text-lg font-bold" style={{ color: scoreGlow(ins.productivityScore), textShadow: `0 0 8px ${scoreGlow(ins.productivityScore)}` }}>{ins.productivityScore}</span>
                      <span className="font-mono text-xs text-white/25">/100</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
