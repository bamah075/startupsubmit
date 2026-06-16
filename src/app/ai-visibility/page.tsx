"use client"

import { useState } from "react"

type LLMScore = { llm: string; score: number; covered: number; total: number }
type Source = { name: string; domain: string; priority: number; llms: string[]; listed: boolean }
type ScanResult = {
  totalSources: number
  listedCount: number
  missingCount: number
  listedSources: Source[]
  missingSources: Source[]
  llmVisibility: LLMScore[]
  avgScore: number
  narrative: string
}

const LLM_COLORS: Record<string, string> = {
  chatgpt:    "bg-green-100 text-green-700",
  perplexity: "bg-blue-100 text-blue-700",
  gemini:     "bg-purple-100 text-purple-700",
}

const LLM_LABELS: Record<string, string> = {
  chatgpt: "ChatGPT", perplexity: "Perplexity", gemini: "Gemini"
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
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-12 text-center">
        <div className="inline-flex items-center gap-2 bg-gray-900 text-white text-xs font-bold px-4 py-2 rounded-full mb-6">
          <span>NEW</span>
          <span className="opacity-50">·</span>
          <span>AI Search Visibility</span>
        </div>
        <h1 className="text-5xl font-black tracking-tight mb-5 leading-tight">
          Does Your Startup Show Up<br />When Someone Asks ChatGPT?
        </h1>
        <p className="text-xl text-gray-500 mb-4 max-w-2xl mx-auto">
          40% of product discovery now happens through AI. We get your startup listed on every source ChatGPT, Perplexity, and Gemini trust — so you show up in the answers.
        </p>
        <p className="text-sm text-gray-400 mb-10">Free scan · Full submission $299 · $79/mo to stay visible</p>

        {!result ? (
          <form onSubmit={handleScan} className="bg-gray-50 border border-gray-200 rounded-2xl p-8 text-left max-w-xl mx-auto">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Your startup URL</label>
                <input type="url" required placeholder="https://yourstartup.com"
                  value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">Company name</label>
                  <input type="text" placeholder="Acme AI" value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Category</label>
                  <input type="text" placeholder="AI writing tool" value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
                </div>
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full bg-black text-white rounded-lg py-4 font-bold text-sm hover:bg-gray-900 disabled:opacity-50 transition">
                {loading ? "Scanning AI sources…" : "Scan My AI Visibility — Free →"}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-left max-w-3xl mx-auto">

            {/* Narrative */}
            {result.narrative && (
              <div className="bg-gray-900 text-white rounded-2xl p-6 mb-8">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">AI Visibility Assessment</div>
                <p className="text-gray-200 leading-relaxed">{result.narrative}</p>
              </div>
            )}

            {/* LLM Score cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {result.llmVisibility.map(l => (
                <div key={l.llm} className="bg-white border border-gray-200 rounded-xl p-5 text-center">
                  <div className={`text-3xl font-black mb-1 ${
                    l.score >= 60 ? "text-green-600" : l.score >= 30 ? "text-yellow-500" : "text-red-500"
                  }`}>{l.score}%</div>
                  <div className="text-sm font-bold mb-1">{LLM_LABELS[l.llm]}</div>
                  <div className="text-xs text-gray-400">{l.covered}/{l.total} sources covered</div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center">
                <div className="text-3xl font-black text-green-600 mb-1">{result.listedCount}</div>
                <div className="text-xs text-gray-500 font-medium">Sources Listed</div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-center">
                <div className="text-3xl font-black text-red-500 mb-1">{result.missingCount}</div>
                <div className="text-xs text-gray-500 font-medium">Sources Missing</div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-center">
                <div className="text-3xl font-black text-blue-600 mb-1">{result.avgScore}%</div>
                <div className="text-xs text-gray-500 font-medium">Avg AI Visibility</div>
              </div>
            </div>

            {/* Missing sources */}
            <h2 className="text-lg font-bold mb-4">Where you&apos;re invisible to AI</h2>
            <div className="space-y-2 mb-8">
              {result.missingSources.map((s, i) => (
                <div key={s.domain} className="flex items-center justify-between border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-400 w-5">{i + 1}</span>
                    <div>
                      <div className="font-semibold text-sm">{s.name}</div>
                      <div className="flex gap-1 mt-1">
                        {s.llms.map(llm => (
                          <span key={llm} className={`text-xs font-bold px-2 py-0.5 rounded-full ${LLM_COLORS[llm]}`}>
                            {LLM_LABELS[llm]}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className={`text-xs font-bold px-2 py-1 rounded-full ${
                    s.priority === 1 ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {s.priority === 1 ? "High priority" : "Medium"}
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="bg-black text-white rounded-2xl p-8 text-center">
              <h3 className="text-2xl font-black mb-3">
                Get listed on all {result.missingCount} missing sources
              </h3>
              <p className="text-gray-400 text-sm mb-6">
                We manually submit your startup to every AI-indexed source you&apos;re missing. One-time $299 submission + optional $79/mo to monitor and maintain your AI visibility.
              </p>
              <div className="mb-4">
                <input type="email" placeholder="Your email" value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-lg px-4 py-3 text-sm w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-white/40" />
              </div>
              <button onClick={handleBuy} disabled={checkingOut || !form.email}
                className="bg-white text-black font-bold py-4 px-8 rounded-xl hover:bg-gray-100 disabled:opacity-50 transition text-sm">
                {checkingOut ? "Redirecting…" : "Get Me Found in AI — $299 →"}
              </button>
              <p className="text-xs text-gray-500 mt-3">Results within 14 days · Money-back guarantee</p>
            </div>
          </div>
        )}
      </section>

      {/* How it works */}
      {!result && (
        <section className="border-t border-gray-100 py-16 bg-gray-50">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="text-2xl font-black text-center mb-10">How AI Visibility Works</h2>
            <div className="grid grid-cols-3 gap-6">
              {[
                { step: "1", title: "We scan 40+ AI sources", desc: "Check every platform ChatGPT, Perplexity, and Gemini crawl and cite in their answers." },
                { step: "2", title: "We submit to the gaps", desc: "Manually add your startup to every missing source — structured data, knowledge bases, review platforms, AI directories." },
                { step: "3", title: "You appear in AI answers", desc: "When someone asks an AI what tool to use in your category, your startup shows up." },
              ].map(item => (
                <div key={item.step} className="text-center">
                  <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-black text-sm mx-auto mb-4">{item.step}</div>
                  <div className="font-bold mb-2">{item.title}</div>
                  <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
