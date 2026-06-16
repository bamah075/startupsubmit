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
    if (!competitorUrls.length) {
      setError("Add at least one competitor URL")
      setLoading(false)
      return
    }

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
    <main className="min-h-screen bg-white">
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-block bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full mb-6 uppercase tracking-wider">
          Free Teaser · Full Report $29
        </div>
        <h1 className="text-5xl font-black tracking-tight mb-6 leading-tight">
          See Exactly Where Your<br />Competitors Beat You
        </h1>
        <p className="text-xl text-gray-500 mb-4 max-w-2xl mx-auto">
          Enter your URL and up to 3 competitors. We check 250+ directories and show you every listing gap that&apos;s costing you traffic and domain authority.
        </p>
        <p className="text-sm text-gray-400 mb-12">Results in under 60 seconds · No spam · 1,500+ startups analyzed</p>

        <form onSubmit={handleSubmit} className="bg-gray-50 border border-gray-200 rounded-2xl p-8 text-left max-w-2xl mx-auto">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Your email</label>
              <input
                type="email" required placeholder="you@yourapp.com"
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Your startup URL</label>
              <input
                type="url" required placeholder="https://yourstartup.com"
                value={form.targetUrl} onChange={e => setForm(f => ({ ...f, targetUrl: e.target.value }))}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">
                Competitor URLs <span className="text-gray-400 font-normal">(add up to 3)</span>
              </label>
              {(["c1", "c2", "c3"] as const).map((key, i) => (
                <input
                  key={key} type="url" placeholder={`https://competitor${i + 1}.com`}
                  value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black mb-2"
                />
              ))}
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit" disabled={loading}
              className="w-full bg-black text-white rounded-lg py-4 font-bold text-sm hover:bg-gray-900 disabled:opacity-50 transition"
            >
              {loading ? "Analyzing 250+ directories…" : "Run My Free Gap Analysis →"}
            </button>
          </div>
        </form>
      </section>

      <section className="border-t border-gray-100 py-12 bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-sm font-semibold text-gray-500 mb-6">Trusted by founders from</p>
          <div className="flex flex-wrap justify-center gap-8 text-gray-400 font-semibold text-sm">
            {["Product Hunt", "Indie Hackers", "Y Combinator", "500 Startups", "Techstars"].map(name => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
