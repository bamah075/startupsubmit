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
    fetch(`/api/report/${id}`).then(r => r.json()).then(data => {
      setReport(data)
      setLoading(false)
    })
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
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-2xl font-bold mb-2">Analyzing 250+ directories…</div>
        <p className="text-gray-500">This takes about 30 seconds</p>
      </div>
    </div>
  )

  if (!report) return <div className="min-h-screen flex items-center justify-center">Report not found</div>

  const isSuccess = searchParams.get("success") === "true"
  const gaps = report.paid ? (report.topGaps ?? report.teaserGaps) : report.teaserGaps

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-6 py-16">

        {isSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-8 text-green-800 font-semibold text-sm">
            Payment successful — your full report is unlocked. Check your email for a copy.
          </div>
        )}

        {/* Header */}
        <div className="mb-10">
          <div className="text-sm text-gray-400 mb-2 font-medium">Competitor Gap Report</div>
          <h1 className="text-4xl font-black mb-4">
            You&apos;re missing from{" "}
            <span className="text-red-500">{report.gapCount} directories</span>{" "}
            your competitors dominate
          </h1>
          {report.aiNarrative && (
            <p className="text-gray-600 text-lg leading-relaxed bg-gray-50 border border-gray-200 rounded-xl p-5">
              {report.aiNarrative}
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: "Directories Checked", value: "250+" },
            { label: "Gaps Found", value: report.gapCount.toString() },
            { label: "Est. DR Impact", value: `+${Math.round(report.gapCount * 0.4)}` },
          ].map(stat => (
            <div key={stat.label} className="bg-gray-50 border border-gray-200 rounded-xl p-5 text-center">
              <div className="text-3xl font-black mb-1">{stat.value}</div>
              <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Gap list */}
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-4">
            {report.paid ? "All directory gaps" : `Top ${gaps.length} gaps (free preview)`}
          </h2>
          <div className="space-y-3">
            {gaps.map((gap, i) => (
              <div key={gap.directoryId} className="flex items-center justify-between border border-gray-200 rounded-xl px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400 w-5">{i + 1}</span>
                  <div>
                    <div className="font-semibold text-sm">{gap.name}</div>
                    <div className="text-xs text-gray-400">{gap.competitorPresence.length} competitor(s) listed here</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">DA {gap.daScore}</div>
                  <div className="text-xs text-red-500 font-medium">You&apos;re missing</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Paywall */}
        {!report.paid && (
          <div className="bg-gray-900 text-white rounded-2xl p-8 text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              {report.gapCount - gaps.length} more gaps hidden
            </div>
            <h3 className="text-2xl font-black mb-3">Unlock the full report — $29</h3>
            <p className="text-gray-400 text-sm mb-6">
              See every gap, get the priority ranking, and receive the upsell playbook to fix them all.
            </p>

            <label className="flex items-center justify-center gap-3 text-sm text-gray-300 mb-6 cursor-pointer">
              <input
                type="checkbox" checked={addMonitor} onChange={e => setAddMonitor(e.target.checked)}
                className="rounded"
              />
              <span>+ Add Listing Health Monitor ($19/mo) — protect your new listings automatically</span>
            </label>

            <button
              onClick={handleBuy} disabled={checkingOut}
              className="bg-white text-black font-bold py-4 px-8 rounded-xl hover:bg-gray-100 disabled:opacity-50 transition w-full text-sm"
            >
              {checkingOut ? "Redirecting to checkout…" : `Unlock Full Report — $29${addMonitor ? " + $19/mo" : ""} →`}
            </button>
            <p className="text-xs text-gray-500 mt-3">Money-back guarantee if we find fewer than 10 gaps</p>
          </div>
        )}

        {/* Upsell after paid */}
        {report.paid && (
          <div className="bg-black text-white rounded-2xl p-8 text-center mt-8">
            <h3 className="text-2xl font-black mb-3">Fix all {report.gapCount} gaps for $199</h3>
            <p className="text-gray-400 text-sm mb-6">
              We manually submit your startup to every directory you&apos;re missing. DA 30+ guaranteed or your money back. Done in 7–14 days.
            </p>
            <a
              href="/#pricing"
              className="inline-block bg-white text-black font-bold py-4 px-8 rounded-xl hover:bg-gray-100 transition text-sm"
            >
              Get Me Listed — $199 →
            </a>
          </div>
        )}
      </div>
    </main>
  )
}
