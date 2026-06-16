"use client"

import { useState } from "react"

type LLMScore = { llm: string; score: number; covered: number; total: number }
type Source = { name: string; domain: string; priority: number; llms: string[]; listed: boolean }
type ScanResult = {
  totalSources: number; listedCount: number; missingCount: number
  listedSources: Source[]; missingSources: Source[]
  llmVisibility: LLMScore[]; avgScore: number; narrative: string
}

const LLM_STYLES: Record<string, { pill: string; bar: string; label: string }> = {
  chatgpt:    { pill: "bg-green-500/10 text-green-400 border border-green-500/20",  bar: "#22c55e", label: "ChatGPT" },
  perplexity: { pill: "bg-blue-500/10 text-blue-400 border border-blue-500/20",    bar: "#3b82f6", label: "Perplexity" },
  gemini:     { pill: "bg-purple-500/10 text-purple-400 border border-purple-500/20", bar: "#a855f7", label: "Gemini" },
}

export default function AIVisibilityPage() {
  const [form, setForm] = useState({ url: "", name: "", category: "", email: "" })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [checkingOut, setCheckingOut] = useState(false)
  const [error, setError] = useState("")

  async function handleScan(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const res = await fetch("/api/ai-visibility/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: form.url, companyName: form.name, category: form.category }),
    })
    const data = await res.json()
    if (data.error) { setError(data.error); setLoading(false); return }
    setResult(data)
    setLoading(false)
  }

  async function handleBuy() {
    setCheckingOut(true)
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "ai_visibility", email: form.email }),
    })
    const { url } = await res.json()
    window.location.href = url
  }

  return (
    <main className="min-h-screen" style={{ background: "#080810" }}>
      {/* Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-purple w-96 h-96 top-10 -left-20" />
        <div className="orb orb-pink w-72 h-72 top-60 right-0" />
        <div className="orb orb-blue w-64 h-64 bottom-20 left-1/3" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-28 pb-20">

        {/* Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            <span className="text-white/50 text-xs font-semibold">New — AI Search Visibility</span>
          </div>
          <h1 className="text-6xl font-black tracking-tight mb-5 leading-tight gradient-text">
            Does Your Startup Show Up<br />When Someone Asks ChatGPT?
          </h1>
          <p className="text-white/40 text-lg max-w-xl mx-auto leading-relaxed">
            40% of product discovery now happens through AI. We get you listed on every source ChatGPT, Perplexity, and Gemini trust.
          </p>
        </div>

        {!result ? (
          <div className="max-w-2xl mx-auto">
            {/* LLM badges */}
            <div className="flex justify-center gap-3 mb-8">
              {Object.entries(LLM_STYLES).map(([key, s]) => (
                <div key={key} className={`text-xs font-bold px-3 py-1.5 rounded-full ${s.pill}`}>{s.label}</div>
              ))}
            </div>

            <div className="glass-light rounded-3xl p-8 glow-purple">
              <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-6">Scan Your AI Visibility — Free</div>
              <form onSubmit={handleScan} className="space-y-4">
                <div>
                  <label className="block text-white/50 text-xs font-semibold mb-2 uppercase tracking-wider">Your startup URL</label>
                  <input type="url" required placeholder="https://yourstartup.com"
                    value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                    className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-white/50 text-xs font-semibold mb-2 uppercase tracking-wider">Company name</label>
                    <input type="text" placeholder="Acme AI" value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-white/50 text-xs font-semibold mb-2 uppercase tracking-wider">Category</label>
                    <input type="text" placeholder="AI writing tool" value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
                  </div>
                </div>
                {error && <p className="text-red-400 text-xs">{error}</p>}
                <button type="submit" disabled={loading}
                  className="w-full py-4 rounded-xl font-bold text-white text-sm disabled:opacity-50 transition-all"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                  {loading ? "Scanning AI sources…" : "Scan My AI Visibility — Free →"}
                </button>
              </form>
            </div>

            {/* How it works */}
            <div className="grid grid-cols-3 gap-4 mt-8">
              {[
                { step: "1", title: "We scan 40+ AI sources", desc: "Every platform ChatGPT, Perplexity, and Gemini crawl and cite." },
                { step: "2", title: "We fill the gaps",       desc: "Manually submit to every missing knowledge base and AI directory." },
                { step: "3", title: "You appear in answers",  desc: "When founders ask AI what tool to use — you show up." },
              ].map(item => (
                <div key={item.step} className="glass glass-hover rounded-2xl p-5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs text-white mb-3"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                    {item.step}
                  </div>
                  <div className="text-white font-bold text-sm mb-1">{item.title}</div>
                  <p className="text-white/40 text-xs leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">

            {/* Narrative */}
            {result.narrative && (
              <div className="glass-light rounded-3xl p-6 mb-8 glow-purple">
                <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-3">AI Visibility Assessment</div>
                <p className="text-white/70 text-sm leading-relaxed">{result.narrative}</p>
              </div>
            )}

            {/* LLM score bento */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {result.llmVisibility.map(l => {
                const s = LLM_STYLES[l.llm]
                const scoreColor = l.score >= 60 ? "text-green-400" : l.score >= 30 ? "text-yellow-400" : "text-red-400"
                return (
                  <div key={l.llm} className="glass glass-hover rounded-2xl p-5">
                    <div className={`text-xs font-bold px-2 py-1 rounded-full w-fit mb-4 ${s.pill}`}>{s.label}</div>
                    <div className={`text-4xl font-black mb-1 ${scoreColor}`}>{l.score}%</div>
                    <div className="text-white/30 text-xs mb-3">{l.covered}/{l.total} sources covered</div>
                    {/* Progress bar */}
                    <div className="w-full bg-white/05 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full transition-all" style={{ width: `${l.score}%`, background: s.bar }} />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Sources Listed",  value: result.listedCount,  color: "text-green-400" },
                { label: "Sources Missing", value: result.missingCount, color: "text-red-400" },
                { label: "Avg Visibility",  value: `${result.avgScore}%`, color: "text-purple-400" },
              ].map(s => (
                <div key={s.label} className="glass glass-hover rounded-2xl p-5 text-center">
                  <div className={`text-3xl font-black mb-1 ${s.color}`}>{s.value}</div>
                  <div className="text-white/30 text-xs uppercase tracking-wider">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Missing sources */}
            <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-4">Where you&apos;re invisible to AI</div>
            <div className="space-y-2 mb-8">
              {result.missingSources.map((s, i) => (
                <div key={s.domain} className="glass glass-hover rounded-2xl px-5 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-white/20 text-sm w-5">{i + 1}</span>
                    <div>
                      <div className="text-white font-semibold text-sm mb-1">{s.name}</div>
                      <div className="flex gap-1 flex-wrap">
                        {s.llms.map(llm => (
                          <span key={llm} className={`text-xs font-bold px-2 py-0.5 rounded-full ${LLM_STYLES[llm]?.pill}`}>
                            {LLM_STYLES[llm]?.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className={`text-xs font-bold px-2 py-1 rounded-full ${
                    s.priority === 1
                      ? "bg-red-500/10 text-red-400 border border-red-500/20"
                      : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                  }`}>
                    {s.priority === 1 ? "High priority" : "Medium"}
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="glass-light rounded-3xl p-8 glow-purple text-center">
              <h3 className="text-2xl font-black text-white mb-3">
                Get listed on all {result.missingCount} missing sources
              </h3>
              <p className="text-white/40 text-sm mb-6 max-w-sm mx-auto">
                Manual submission to every AI-indexed source you&apos;re missing. $299 one-time + $79/mo to stay visible.
              </p>
              <input type="email" placeholder="Your email" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-glass w-full max-w-sm rounded-xl px-4 py-3 text-sm mb-4 mx-auto block" />
              <button onClick={handleBuy} disabled={checkingOut || !form.email}
                className="py-4 px-8 rounded-xl font-bold text-white text-sm disabled:opacity-50 transition-all"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                {checkingOut ? "Redirecting…" : "Get Me Found in AI — $299 →"}
              </button>
              <p className="text-white/20 text-xs mt-3">Results within 14 days · Money-back guarantee</p>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
