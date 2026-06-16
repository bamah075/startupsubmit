"use client"

import { useState } from "react"

type Alert = { id: string; type: string; message: string; createdAt: string }
type Listing = {
  id: string; url: string; liveUrl: string | null; status: string; lastChecked: string | null
  directory: { name: string; daScore: number; domain: string }; alerts: Alert[]
}

const STATUS_STYLES: Record<string, string> = {
  active:  "bg-green-500/10 text-green-400 border border-green-500/20",
  broken:  "bg-red-500/10 text-red-400 border border-red-500/20",
  pending: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
}

export default function Dashboard() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(false)

  async function load(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch(`/api/monitor/listings?email=${encodeURIComponent(email)}`)
    const data = await res.json()
    setListings(data)
    setSubmitted(true)
    setLoading(false)
  }

  const active = listings.filter(l => l.status === "active").length
  const broken = listings.filter(l => l.status === "broken").length
  const avgDA  = listings.length ? Math.round(listings.reduce((s, l) => s + l.directory.daScore, 0) / listings.length) : 0

  return (
    <main className="min-h-screen" style={{ background: "#080810" }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-blue w-80 h-80 top-20 right-0" />
        <div className="orb orb-purple w-64 h-64 bottom-20 -left-10" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-28 pb-20">
        <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-2">Listing Health Monitor</div>
        <h1 className="text-3xl font-black text-white mb-8">Your Directory Dashboard</h1>

        {!submitted ? (
          <div className="glass-light rounded-3xl p-8 max-w-md glow-blue">
            <div className="text-white/40 text-sm mb-6">Enter your email to view your live directory listings.</div>
            <form onSubmit={load} className="space-y-4">
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@yourapp.com" className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white text-sm disabled:opacity-50 transition-all"
                style={{ background: "linear-gradient(135deg, #2563eb, #4f46e5)" }}>
                {loading ? "Loading…" : "View My Listings →"}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Stats bento */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Active",    value: active, color: "text-green-400" },
                { label: "Broken",    value: broken, color: "text-red-400" },
                { label: "Avg DA",    value: avgDA,  color: "text-purple-400" },
              ].map(s => (
                <div key={s.label} className="glass glass-hover rounded-2xl p-5 text-center">
                  <div className={`text-3xl font-black mb-1 ${s.color}`}>{s.value}</div>
                  <div className="text-white/30 text-xs uppercase tracking-wider">{s.label}</div>
                </div>
              ))}
            </div>

            {listings.length === 0 ? (
              <div className="glass rounded-3xl p-12 text-center">
                <div className="text-white font-bold text-xl mb-2">No listings yet</div>
                <p className="text-white/40 text-sm mb-6">Listings appear here after your submission plan completes.</p>
                <a href="/#pricing" className="inline-block py-3 px-6 rounded-xl font-bold text-white text-sm"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                  Get Listed →
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map(listing => (
                  <div key={listing.id} className="glass glass-hover rounded-2xl p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-white font-bold text-sm mb-0.5">{listing.directory.name}</div>
                        <div className="text-white/30 text-xs">{listing.directory.domain}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-white/40 text-xs font-semibold">DA {listing.directory.daScore}</span>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${STATUS_STYLES[listing.status]}`}>
                          {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    {listing.liveUrl && (
                      <a href={listing.liveUrl} target="_blank" rel="noopener noreferrer"
                        className="text-blue-400 text-xs hover:underline block mb-2 truncate">{listing.liveUrl}</a>
                    )}
                    {listing.lastChecked && (
                      <div className="text-white/20 text-xs">
                        Checked: {new Date(listing.lastChecked).toLocaleDateString("en-AU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </div>
                    )}
                    {listing.alerts.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-white/05 space-y-1">
                        {listing.alerts.map(a => (
                          <div key={a.id} className={`text-xs px-3 py-2 rounded-lg ${
                            a.type === "broken" ? "bg-red-500/10 text-red-400" :
                            a.type === "restored" ? "bg-green-500/10 text-green-400" : "bg-white/05 text-white/50"
                          }`}>{a.message}</div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Upsell */}
            <div className="glass-light rounded-3xl p-8 text-center mt-8 glow-purple">
              <h3 className="text-xl font-black text-white mb-2">Auto-monitor all listings</h3>
              <p className="text-white/40 text-sm mb-6">Get alerted instantly when a listing breaks. Pro plan auto-resubmits.</p>
              <a href="/api/stripe/checkout"
                className="inline-block py-3 px-8 rounded-xl font-bold text-white text-sm"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                Start Monitoring — $19/mo →
              </a>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
