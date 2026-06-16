"use client"

import { useEffect, useState } from "react"

type Alert = { id: string; type: string; message: string; createdAt: string }
type Listing = {
  id: string
  url: string
  liveUrl: string | null
  status: string
  lastChecked: string | null
  directory: { name: string; daScore: number; domain: string }
  alerts: Alert[]
}

const STATUS_COLOR: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  broken: "bg-red-100 text-red-700",
  pending: "bg-yellow-100 text-yellow-700",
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
  const avgDA = listings.length
    ? Math.round(listings.reduce((s, l) => s + l.directory.daScore, 0) / listings.length)
    : 0

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="mb-10">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Listing Health Monitor</div>
          <h1 className="text-3xl font-black mb-2">Your Directory Dashboard</h1>
          <p className="text-gray-500 text-sm">Track the health of all your directory listings in one place.</p>
        </div>

        {!submitted ? (
          <form onSubmit={load} className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md">
            <label className="block text-sm font-semibold mb-2">Enter your email to view your listings</label>
            <input
              type="email" required value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@yourapp.com"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button
              type="submit" disabled={loading}
              className="w-full bg-black text-white rounded-lg py-3 font-bold text-sm hover:bg-gray-900 disabled:opacity-50 transition"
            >
              {loading ? "Loading…" : "View My Listings →"}
            </button>
          </form>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Active Listings", value: active, color: "text-green-600" },
                { label: "Broken Listings", value: broken, color: "text-red-500" },
                { label: "Average DA Score", value: avgDA, color: "text-blue-600" },
              ].map(s => (
                <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-5 text-center">
                  <div className={`text-3xl font-black mb-1 ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-gray-500 font-medium">{s.label}</div>
                </div>
              ))}
            </div>

            {listings.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
                <div className="text-2xl font-bold mb-2">No listings yet</div>
                <p className="text-gray-500 text-sm mb-6">Your directory listings will appear here once your submission plan is complete.</p>
                <a href="/#pricing" className="bg-black text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-gray-900 transition">
                  Get Listed →
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map(listing => (
                  <div key={listing.id} className="bg-white border border-gray-200 rounded-xl p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-bold text-sm mb-1">{listing.directory.name}</div>
                        <div className="text-xs text-gray-400">{listing.directory.domain}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-500">DA {listing.directory.daScore}</span>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${STATUS_COLOR[listing.status]}`}>
                          {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                        </span>
                      </div>
                    </div>

                    {listing.liveUrl && (
                      <a href={listing.liveUrl} target="_blank" rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline block mb-3 truncate">
                        {listing.liveUrl}
                      </a>
                    )}

                    {listing.lastChecked && (
                      <div className="text-xs text-gray-400">
                        Last checked: {new Date(listing.lastChecked).toLocaleDateString("en-AU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </div>
                    )}

                    {listing.alerts.length > 0 && (
                      <div className="mt-3 border-t border-gray-100 pt-3 space-y-1">
                        {listing.alerts.map(alert => (
                          <div key={alert.id} className={`text-xs px-3 py-2 rounded-lg ${
                            alert.type === "broken" ? "bg-red-50 text-red-700" :
                            alert.type === "restored" ? "bg-green-50 text-green-700" :
                            "bg-gray-50 text-gray-600"
                          }`}>
                            {alert.message}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Upsell if no monitor subscription */}
            <div className="mt-8 bg-black text-white rounded-2xl p-8 text-center">
              <h3 className="text-xl font-black mb-2">Auto-monitor all your listings</h3>
              <p className="text-gray-400 text-sm mb-6">
                Get alerted the moment a listing breaks. Pro plan auto-resubmits for you. $19–$49/mo.
              </p>
              <a href="/api/stripe/checkout" className="inline-block bg-white text-black font-bold py-3 px-8 rounded-xl hover:bg-gray-100 transition text-sm">
                Start Monitoring — $19/mo →
              </a>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
