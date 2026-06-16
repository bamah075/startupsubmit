"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function Home() {
  const router = useRouter()
  const [form, setForm] = useState({ email: "", targetUrl: "", c1: "", c2: "", c3: "" })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")
    const competitorUrls = [form.c1, form.c2, form.c3].filter(Boolean)
    if (!competitorUrls.length) { setError("Add at least one competitor URL"); setLoading(false); return }
    const res = await fetch("/api/gap-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.email, targetUrl: form.targetUrl, competitorUrls }),
    })
    const data = await res.json()
    if (data.error) { setError(data.error); setLoading(false); return }
    router.push(`/report/${data.reportId}`)
  }

  return (
    <main className="min-h-screen" style={{ background: "#080810" }}>
      {/* Background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-purple w-96 h-96 top-20 -left-20" />
        <div className="orb orb-blue w-80 h-80 top-40 right-10" />
        <div className="orb orb-pink w-64 h-64 bottom-40 left-1/3" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-20">

        {/* Badge */}
        <div className="flex justify-center mb-8">
          <div className="glass rounded-full px-4 py-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            <span className="text-white/60 text-xs font-semibold">Free teaser · Full report $29</span>
          </div>
        </div>

        {/* Hero */}
        <div className="text-center mb-16">
          <h1 className="text-6xl font-black tracking-tight mb-6 leading-tight gradient-text">
            See Exactly Where<br />Your Competitors Beat You
          </h1>
          <p className="text-white/50 text-xl max-w-xl mx-auto leading-relaxed">
            We check 250+ directories and show every listing gap costing you traffic and domain authority.
          </p>
        </div>

        {/* Bento grid */}
        <div className="bento-grid mb-8">

          {/* Main form — wide + tall */}
          <div className="glass glass-light rounded-3xl p-8 bento-wide glow-purple" style={{gridRow:"span 2"}}>
            <div className="text-white/40 text-xs font-bold uppercase tracking-widest mb-6">Run Your Analysis</div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white/60 text-xs font-semibold mb-2 uppercase tracking-wider">Your email</label>
                <input type="email" required placeholder="you@yourapp.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-white/60 text-xs font-semibold mb-2 uppercase tracking-wider">Your startup URL</label>
                <input type="url" required placeholder="https://yourstartup.com"
                  value={form.targetUrl} onChange={e => setForm(f => ({ ...f, targetUrl: e.target.value }))}
                  className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-white/60 text-xs font-semibold mb-2 uppercase tracking-wider">
                  Competitor URLs <span className="text-white/30 normal-case">(up to 3)</span>
                </label>
                {(["c1", "c2", "c3"] as const).map((key, i) => (
                  <input key={key} type="url" placeholder={`https://competitor${i + 1}.com`}
                    value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="input-glass w-full rounded-xl px-4 py-3 text-sm mb-2" />
                ))}
              </div>
              {error && <p className="text-red-400 text-xs">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full py-4 rounded-xl font-bold text-sm text-white transition-all disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                {loading ? "Analyzing 250+ directories…" : "Run My Free Gap Analysis →"}
              </button>
            </form>
          </div>

          {/* Stat card 1 */}
          <div className="glass glass-hover rounded-3xl p-6 flex flex-col justify-between">
            <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-4">Directories Checked</div>
            <div>
              <div className="text-5xl font-black gradient-text-purple mb-1">250+</div>
              <div className="text-white/40 text-xs">Every major platform</div>
            </div>
          </div>

          {/* Stat card 2 */}
          <div className="glass glass-hover rounded-3xl p-6 flex flex-col justify-between">
            <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-4">Startups Analyzed</div>
            <div>
              <div className="text-5xl font-black gradient-text-purple mb-1">1,500+</div>
              <div className="text-white/40 text-xs">And counting</div>
            </div>
          </div>

        </div>

        {/* Bottom bento row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Avg DA Boost", value: "+25", sub: "Domain rating points gained" },
            { label: "Time to Results", value: "60s", sub: "Gap analysis delivered instantly" },
            { label: "Satisfaction", value: "4.9★", sub: "From 1,500+ founders" },
          ].map(s => (
            <div key={s.label} className="glass glass-hover rounded-2xl p-5">
              <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-3">{s.label}</div>
              <div className="text-3xl font-black text-white mb-1">{s.value}</div>
              <div className="text-white/40 text-xs">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Trusted by */}
        <div className="text-center mt-16">
          <p className="text-white/20 text-xs font-semibold uppercase tracking-widest mb-6">Trusted by founders from</p>
          <div className="flex flex-wrap justify-center gap-8 text-white/25 font-semibold text-sm">
            {["Product Hunt", "Indie Hackers", "Y Combinator", "500 Startups", "Techstars"].map(name => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>

      </div>
    </main>
  )
}
