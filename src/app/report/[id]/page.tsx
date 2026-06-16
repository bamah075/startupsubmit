"use client"

import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "next/navigation"

type Gap = { directoryId: string; name: string; daScore: number; competitorPresence: string[] }
type Report = {
  id: string; gapCount: number; aiNarrative: string; paid: boolean
  teaserGaps: Gap[]; topGaps?: Gap[]; targetUrl: string; competitorUrls: string[]
}

export default function ReportPage() {
  const { id } = useParams()
  const searchParams = useSearchParams()
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkingOut, setCheckingOut] = useState(false)
  const [addMonitor, setAddMonitor] = useState(false)

  useEffect(() => {
    fetch(`/api/report/${id}`).then(r => r.json()).then(data => { setReport(data); setLoading(false) })
  }, [id])

  async function handleBuy() {
    if (!report) return
    setCheckingOut(true)
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "gap_report", reportId: report.id, email: "", addMonitor }),
    })
    const { url } = await res.json()
    window.location.href = url
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#080810" }}>
      <div className="text-center">
        <div className="w-12 h-12 rounded-full border-2 border-purple-500 border-t-transparent animate-spin mx-auto mb-4" />
        <div className="text-white font-bold text-lg mb-1">Analyzing 250+ directories</div>
        <p className="text-white/40 text-sm">Usually takes about 30 seconds</p>
      </div>
    </div>
  )

  if (!report) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#080810" }}>
      <div className="text-white/50">Report not found</div>
    </div>
  )

  const isSuccess = searchParams.get("success") === "true"
  const gaps = report.paid ? (report.topGaps ?? report.teaserGaps) : report.teaserGaps

  return (
    <main className="min-h-screen" style={{ background: "#080810" }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-purple w-96 h-96 top-10 -right-20" />
        <div className="orb orb-blue w-64 h-64 bottom-20 left-10" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6 pt-28 pb-20">

        {isSuccess && (
          <div className="glass rounded-2xl p-4 mb-8 border-green-500/30" style={{ borderColor: "rgba(34,197,94,0.3)" }}>
            <p className="text-green-400 text-sm font-semibold">✓ Payment successful — full report unlocked. Check your email for a copy.</p>
          </div>
        )}

        {/* Header */}
        <div className="mb-10">
          <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-3">Competitor Gap Report</div>
          <h1 className="text-4xl font-black mb-4 leading-tight">
            <span className="gradient-text">You&apos;re missing from </span>
            <span className="text-red-400">{report.gapCount} directories</span>
            <span className="gradient-text"> your competitors dominate</span>
          </h1>
          {report.aiNarrative && (
            <div className="glass rounded-2xl p-5">
              <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-2">AI Assessment</div>
              <p className="text-white/70 text-sm leading-relaxed">{report.aiNarrative}</p>
            </div>
          )}
        </div>

        {/* Stats bento */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: "Checked", value: "250+", color: "text-white" },
            { label: "Gaps Found", value: report.gapCount, color: "text-red-400" },
            { label: "Est. DR Impact", value: `+${Math.round(report.gapCount * 0.4)}`, color: "text-purple-400" },
          ].map(s => (
            <div key={s.label} className="glass glass-hover rounded-2xl p-5 text-center">
              <div className={`text-3xl font-black mb-1 ${s.color}`}>{s.value}</div>
              <div className="text-white/30 text-xs font-medium uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Gap list */}
        <div className="mb-8">
          <h2 className="text-white/50 text-xs font-bold uppercase tracking-widest mb-4">
            {report.paid ? "All directory gaps" : `Top ${gaps.length} gaps — free preview`}
          </h2>
          <div className="space-y-2">
            {gaps.map((gap, i) => (
              <div key={gap.directoryId} className="glass glass-hover rounded-2xl px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-white/20 text-sm w-5">{i + 1}</span>
                  <div>
                    <div className="text-white font-semibold text-sm">{gap.name}</div>
                    <div className="text-white/30 text-xs">{gap.competitorPresence.length} competitor(s) listed here</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white/60 text-xs font-bold">DA {gap.daScore}</div>
                  <div className="text-red-400 text-xs font-semibold">Missing</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Paywall */}
        {!report.paid && (
          <div className="glass-light rounded-3xl p-8 glow-purple text-center">
            <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-3">
              {report.gapCount - gaps.length} more gaps hidden
            </div>
            <h3 className="text-2xl font-black text-white mb-3">Unlock the full report — $29</h3>
            <p className="text-white/40 text-sm mb-6 max-w-sm mx-auto">
              See every gap, priority ranking, and the playbook to fix them all.
            </p>
            <label className="flex items-center justify-center gap-3 text-sm text-white/50 mb-6 cursor-pointer">
              <input type="checkbox" checked={addMonitor} onChange={e => setAddMonitor(e.target.checked)} className="rounded" />
              <span>+ Listing Health Monitor ($19/mo) — auto-protect your new listings</span>
            </label>
            <button onClick={handleBuy} disabled={checkingOut}
              className="w-full py-4 rounded-xl font-bold text-white text-sm disabled:opacity-50 transition-all"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              {checkingOut ? "Redirecting…" : `Unlock Full Report — $29${addMonitor ? " + $19/mo" : ""} →`}
            </button>
            <p className="text-white/20 text-xs mt-3">Money-back guarantee if fewer than 10 gaps found</p>
          </div>
        )}

        {/* Post-payment upsell */}
        {report.paid && (
          <div className="glass-light rounded-3xl p-8 glow-blue text-center mt-8">
            <h3 className="text-2xl font-black text-white mb-3">Fix all {report.gapCount} gaps — $199</h3>
            <p className="text-white/40 text-sm mb-6">
              We manually submit you to every missing directory. DA 30+ guaranteed or money back. Done in 7–14 days.
            </p>
            <a href="/#pricing"
              className="inline-block py-4 px-8 rounded-xl font-bold text-white text-sm transition-all"
              style={{ background: "linear-gradient(135deg, #2563eb, #4f46e5)" }}>
              Get Me Listed — $199 →
            </a>
          </div>
        )}
      </div>
    </main>
  )
}
