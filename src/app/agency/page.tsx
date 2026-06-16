"use client"

import { useState } from "react"

type Client = { id: string; name: string; url: string; email: string; createdAt: string }
type Agency = {
  name: string; plan: string; credits: number; logoUrl: string | null; domain: string | null
  clients: Client[]
}
type UserData = { email: string; agency: Agency }

const PLAN_LABELS: Record<string, string> = {
  agency_starter: "Agency Starter",
  agency_pro: "Agency Pro",
}
const PLAN_CREDITS: Record<string, number> = {
  agency_starter: 10,
  agency_pro: 30,
}

export default function AgencyPage() {
  const [email, setEmail] = useState("")
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState<"login" | "setup" | "portal">("login")
  const [setupForm, setSetupForm] = useState({ name: "", domain: "" })
  const [newClient, setNewClient] = useState({ name: "", url: "", email: "" })
  const [addingClient, setAddingClient] = useState(false)
  const [clientError, setClientError] = useState("")
  const [checkingOut, setCheckingOut] = useState("")

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch(`/api/agency?email=${encodeURIComponent(email)}`)
    if (res.ok) {
      const data = await res.json()
      setUserData(data)
      setView("portal")
    } else {
      setView("setup")
    }
    setLoading(false)
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await fetch("/api/agency", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name: setupForm.name, domain: setupForm.domain }),
    })
    // Send to Stripe to complete plan purchase
    handleCheckout("agency_starter")
  }

  async function handleCheckout(plan: "agency_starter" | "agency_pro") {
    setCheckingOut(plan)
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-agency-plan": plan === "agency_pro" ? "pro" : "starter" },
      body: JSON.stringify({ type: "agency", email }),
    })
    const { url } = await res.json()
    window.location.href = url
  }

  async function handleAddClient(e: React.FormEvent) {
    e.preventDefault()
    setAddingClient(true)
    setClientError("")
    const res = await fetch("/api/agency/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agencyEmail: email, ...newClient }),
    })
    const data = await res.json()
    if (data.error) {
      setClientError(data.error)
    } else {
      setUserData(prev => prev ? {
        ...prev,
        agency: {
          ...prev.agency,
          credits: prev.agency.credits - 1,
          clients: [...prev.agency.clients, data],
        }
      } : null)
      setNewClient({ name: "", url: "", email: "" })
    }
    setAddingClient(false)
  }

  async function handleRemoveClient(clientId: string) {
    await fetch("/api/agency/clients", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId }),
    })
    setUserData(prev => prev ? {
      ...prev,
      agency: { ...prev.agency, clients: prev.agency.clients.filter(c => c.id !== clientId) }
    } : null)
  }

  // ── Landing ───────────────────────────────────────────────────────────────
  if (view === "login") return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-block bg-orange-50 text-orange-700 text-xs font-bold px-3 py-1 rounded-full mb-6 uppercase tracking-wider">
          For Agencies
        </div>
        <h1 className="text-5xl font-black tracking-tight mb-5 leading-tight">
          Resell Directory Submissions<br />Under Your Brand
        </h1>
        <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
          Add a high-margin SEO service to your agency. We do all the work — you take the credit. White-label reports, client portal, bulk submissions.
        </p>

        {/* Pricing */}
        <div className="grid grid-cols-2 gap-6 max-w-2xl mx-auto mb-12">
          {[
            {
              plan: "agency_starter" as const,
              name: "Agency Starter",
              price: "$299",
              period: "/mo",
              credits: 10,
              features: ["10 client submissions/mo", "White-label reports", "Client management portal", "Email support"],
              cta: "Start Reselling",
            },
            {
              plan: "agency_pro" as const,
              name: "Agency Pro",
              price: "$799",
              period: "/mo",
              credits: 30,
              features: ["30 client submissions/mo", "White-label reports", "Priority submissions (7 days)", "Dedicated account manager", "Co-branded client portal"],
              cta: "Go Pro",
              hero: true,
            },
          ].map(p => (
            <div key={p.plan} className={`rounded-2xl p-8 text-left border ${p.hero ? "bg-black text-white border-black" : "border-gray-200"}`}>
              <div className={`text-xs font-bold uppercase tracking-wider mb-3 ${p.hero ? "text-gray-400" : "text-gray-400"}`}>{p.name}</div>
              <div className="flex items-end gap-1 mb-1">
                <span className="text-4xl font-black">{p.price}</span>
                <span className={`text-sm pb-1 ${p.hero ? "text-gray-400" : "text-gray-400"}`}>{p.period}</span>
              </div>
              <div className={`text-sm mb-6 ${p.hero ? "text-gray-400" : "text-gray-500"}`}>{p.credits} client submissions included</div>
              <ul className="space-y-2 mb-8">
                {p.features.map(f => (
                  <li key={f} className={`text-sm flex items-center gap-2 ${p.hero ? "text-gray-300" : "text-gray-600"}`}>
                    <span className={p.hero ? "text-white" : "text-black"}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => { setView("setup"); }}
                disabled={!!checkingOut}
                className={`w-full py-3 rounded-xl font-bold text-sm transition ${
                  p.hero ? "bg-white text-black hover:bg-gray-100" : "bg-black text-white hover:bg-gray-900"
                } disabled:opacity-50`}>
                {checkingOut === p.plan ? "Redirecting…" : p.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Login for existing agencies */}
        <form onSubmit={handleLogin} className="max-w-sm mx-auto">
          <p className="text-sm text-gray-500 mb-3">Already have an agency account?</p>
          <div className="flex gap-2">
            <input type="email" required placeholder="your@agency.com" value={email}
              onChange={e => setEmail(e.target.value)}
              className="flex-1 border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
            <button type="submit" disabled={loading}
              className="bg-black text-white px-5 py-3 rounded-lg font-bold text-sm hover:bg-gray-900 disabled:opacity-50 transition whitespace-nowrap">
              {loading ? "…" : "Sign In →"}
            </button>
          </div>
        </form>
      </section>

      {/* How it works */}
      <section className="border-t border-gray-100 py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl font-black text-center mb-10">How the Agency Plan Works</h2>
          <div className="grid grid-cols-3 gap-6">
            {[
              { step: "1", title: "Sign up + add clients", desc: "Create your agency account, add client websites, and we handle all submissions under your brand." },
              { step: "2", title: "We submit, you report", desc: "Submissions done in 7–14 days. You get a white-label report with your logo to send directly to clients." },
              { step: "3", title: "Bill clients 2–3×", desc: "Charge clients $400–$600 for what costs you $199. High-margin, zero fulfillment work on your end." },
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
    </main>
  )

  // ── Setup ─────────────────────────────────────────────────────────────────
  if (view === "setup") return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="bg-white border border-gray-200 rounded-2xl p-10 max-w-md w-full">
        <h2 className="text-2xl font-black mb-2">Set up your agency</h2>
        <p className="text-gray-500 text-sm mb-8">Takes 60 seconds. You&apos;ll be redirected to complete payment.</p>
        <form onSubmit={handleSetup} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Your email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Agency name</label>
            <input type="text" required placeholder="Acme Digital" value={setupForm.name}
              onChange={e => setSetupForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Agency website <span className="text-gray-400 font-normal">(optional)</span></label>
            <input type="url" placeholder="https://youragency.com" value={setupForm.domain}
              onChange={e => setSetupForm(f => ({ ...f, domain: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="bg-black text-white rounded-lg py-3 font-bold text-sm hover:bg-gray-900 disabled:opacity-50 transition">
              {loading ? "…" : "Starter — $299/mo"}
            </button>
            <button type="button" disabled={loading}
              onClick={() => { handleCheckout("agency_pro") }}
              className="border-2 border-black text-black rounded-lg py-3 font-bold text-sm hover:bg-gray-50 disabled:opacity-50 transition">
              Pro — $799/mo
            </button>
          </div>
        </form>
      </div>
    </main>
  )

  // ── Portal ────────────────────────────────────────────────────────────────
  const agency = userData!.agency
  const creditsMax = PLAN_CREDITS[agency.plan] ?? 10

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Agency Portal</div>
            <h1 className="text-3xl font-black">{agency.name}</h1>
            <div className="text-sm text-gray-500 mt-1">{PLAN_LABELS[agency.plan]}</div>
          </div>
          <button onClick={() => handleCheckout("agency_pro")}
            className="text-sm bg-black text-white px-5 py-2.5 rounded-lg font-bold hover:bg-gray-900 transition">
            Upgrade to Pro →
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
            <div className="text-3xl font-black mb-1">{agency.clients.length}</div>
            <div className="text-xs text-gray-500 font-medium">Active Clients</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
            <div className="text-3xl font-black mb-1 text-blue-600">{agency.credits}</div>
            <div className="text-xs text-gray-500 font-medium">Submission Credits Left</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 text-center">
            <div className="text-3xl font-black mb-1 text-green-600">
              ${(agency.clients.length * 400).toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 font-medium">Est. Client Revenue</div>
          </div>
        </div>

        {/* Credits bar */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold">Monthly credits used</span>
            <span className="text-sm text-gray-500">{creditsMax - agency.credits}/{creditsMax}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-black h-2 rounded-full transition-all"
              style={{ width: `${((creditsMax - agency.credits) / creditsMax) * 100}%` }}
            />
          </div>
        </div>

        {/* Add client */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-8">
          <h2 className="font-bold text-sm mb-4">Add New Client</h2>
          <form onSubmit={handleAddClient} className="grid grid-cols-3 gap-3">
            <input type="text" required placeholder="Client name" value={newClient.name}
              onChange={e => setNewClient(f => ({ ...f, name: e.target.value }))}
              className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
            <input type="url" required placeholder="https://client.com" value={newClient.url}
              onChange={e => setNewClient(f => ({ ...f, url: e.target.value }))}
              className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
            <input type="email" required placeholder="client@email.com" value={newClient.email}
              onChange={e => setNewClient(f => ({ ...f, email: e.target.value }))}
              className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black" />
            {clientError && <p className="col-span-3 text-red-500 text-xs">{clientError}</p>}
            <button type="submit" disabled={addingClient || agency.credits <= 0}
              className="col-span-3 bg-black text-white rounded-lg py-2.5 font-bold text-sm hover:bg-gray-900 disabled:opacity-50 transition">
              {addingClient ? "Adding…" : agency.credits <= 0 ? "No credits remaining — upgrade plan" : `Submit Client (uses 1 credit · ${agency.credits} left)`}
            </button>
          </form>
        </div>

        {/* Client list */}
        <div>
          <h2 className="font-bold text-sm mb-4 text-gray-500 uppercase tracking-wider">Clients ({agency.clients.length})</h2>
          {agency.clients.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-400 text-sm">
              No clients yet — add your first client above to begin submissions
            </div>
          ) : (
            <div className="space-y-3">
              {agency.clients.map(client => (
                <div key={client.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm">{client.name}</div>
                    <a href={client.url} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline">{client.url}</a>
                    <div className="text-xs text-gray-400 mt-0.5">{client.email}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-1 rounded-full">Submitted</span>
                    <div className="text-xs text-gray-400">
                      {new Date(client.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                    </div>
                    <button onClick={() => handleRemoveClient(client.id)}
                      className="text-xs text-red-400 hover:text-red-600 transition font-medium">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
