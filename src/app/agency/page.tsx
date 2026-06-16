"use client"

import { useState } from "react"

type Client = { id: string; name: string; url: string; email: string; createdAt: string }
type Agency = { name: string; plan: string; credits: number; logoUrl: string | null; domain: string | null; clients: Client[] }
type UserData = { email: string; agency: Agency }

const PLAN_LABELS: Record<string, string> = { agency_starter: "Agency Starter", agency_pro: "Agency Pro" }
const PLAN_CREDITS: Record<string, number> = { agency_starter: 10, agency_pro: 30 }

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
    if (res.ok) { const data = await res.json(); setUserData(data); setView("portal") }
    else setView("setup")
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
    if (data.error) { setClientError(data.error) }
    else {
      setUserData(prev => prev ? {
        ...prev, agency: { ...prev.agency, credits: prev.agency.credits - 1, clients: [...prev.agency.clients, data] }
      } : null)
      setNewClient({ name: "", url: "", email: "" })
    }
    setAddingClient(false)
  }

  async function handleRemoveClient(clientId: string) {
    await fetch("/api/agency/clients", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId }),
    })
    setUserData(prev => prev ? {
      ...prev, agency: { ...prev.agency, clients: prev.agency.clients.filter(c => c.id !== clientId) }
    } : null)
  }

  // ── Landing ───────────────────────────────────────────────────────────────
  if (view === "login") return (
    <main className="min-h-screen" style={{ background: "#080810" }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-pink w-96 h-96 top-20 -right-20" />
        <div className="orb orb-purple w-72 h-72 bottom-20 -left-10" />
        <div className="orb orb-blue w-64 h-64 top-1/2 left-1/2" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-28 pb-20">

        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            <span className="text-white/50 text-xs font-semibold">For Agencies · White-Label</span>
          </div>
          <h1 className="text-6xl font-black tracking-tight mb-5 leading-tight gradient-text">
            Resell Directory Submissions<br />Under Your Brand
          </h1>
          <p className="text-white/40 text-xl max-w-xl mx-auto leading-relaxed">
            We do all the work — you take the credit. White-label reports, client portal, bulk submissions.
          </p>
        </div>

        {/* Pricing bento */}
        <div className="grid grid-cols-2 gap-6 max-w-3xl mx-auto mb-16">
          {[
            {
              plan: "agency_starter" as const,
              name: "Agency Starter", price: "$299", period: "/mo", credits: 10,
              features: ["10 client submissions/mo", "White-label reports", "Client management portal", "Email support"],
              cta: "Start Reselling",
              style: "glass",
            },
            {
              plan: "agency_pro" as const,
              name: "Agency Pro", price: "$799", period: "/mo", credits: 30,
              features: ["30 client submissions/mo", "White-label reports", "Priority submissions (7 days)", "Dedicated account manager", "Co-branded client portal"],
              cta: "Go Pro",
              style: "hero",
            },
          ].map(p => (
            <div key={p.plan}
              className={`rounded-3xl p-8 ${p.style === "hero" ? "glow-purple" : ""}`}
              style={p.style === "hero"
                ? { background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(79,70,229,0.2))", border: "1px solid rgba(139,92,246,0.3)" }
                : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }
              }>
              <div className="text-white/40 text-xs font-bold uppercase tracking-widest mb-4">{p.name}</div>
              <div className="flex items-end gap-1 mb-1">
                <span className="text-5xl font-black text-white">{p.price}</span>
                <span className="text-white/40 text-sm pb-1">{p.period}</span>
              </div>
              <div className="text-white/30 text-sm mb-6">{p.credits} client submissions/mo</div>
              <ul className="space-y-2 mb-8">
                {p.features.map(f => (
                  <li key={f} className="text-white/60 text-sm flex items-center gap-2">
                    <span className="text-purple-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <button onClick={() => setView("setup")} disabled={!!checkingOut}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all disabled:opacity-50 ${
                  p.style === "hero" ? "text-white" : "text-white"
                }`}
                style={p.style === "hero"
                  ? { background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }
                  : { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }
                }>
                {p.cta}
              </button>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="glass rounded-3xl p-8 mb-12">
          <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-8 text-center">How It Works</div>
          <div className="grid grid-cols-3 gap-6">
            {[
              { step: "1", title: "Add clients", desc: "Create your account, add client websites. We handle submissions under your brand." },
              { step: "2", title: "We deliver", desc: "Submissions in 7–14 days. White-label report with your logo sent to each client." },
              { step: "3", title: "Bill 2–3×", desc: "Charge clients $400–$600 for what costs you $199. Zero fulfillment work." },
            ].map(item => (
              <div key={item.step} className="text-center">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-white mx-auto mb-4"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
                  {item.step}
                </div>
                <div className="text-white font-bold text-sm mb-2">{item.title}</div>
                <p className="text-white/40 text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Login */}
        <form onSubmit={handleLogin} className="glass rounded-2xl p-6 max-w-sm mx-auto">
          <div className="text-white/40 text-xs font-semibold mb-3 text-center">Already have an agency account?</div>
          <div className="flex gap-2">
            <input type="email" required placeholder="your@agency.com" value={email}
              onChange={e => setEmail(e.target.value)}
              className="input-glass flex-1 rounded-xl px-4 py-3 text-sm" />
            <button type="submit" disabled={loading}
              className="px-5 py-3 rounded-xl font-bold text-white text-sm disabled:opacity-50 whitespace-nowrap"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              {loading ? "…" : "Sign In →"}
            </button>
          </div>
        </form>
      </div>
    </main>
  )

  // ── Setup ─────────────────────────────────────────────────────────────────
  if (view === "setup") return (
    <main className="min-h-screen flex items-center justify-center px-6" style={{ background: "#080810" }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-purple w-80 h-80 top-20 left-1/4" />
      </div>
      <div className="glass-light rounded-3xl p-10 max-w-md w-full relative z-10 glow-purple">
        <h2 className="text-2xl font-black text-white mb-2">Set up your agency</h2>
        <p className="text-white/40 text-sm mb-8">60 seconds. You&apos;ll be redirected to complete payment.</p>
        <form onSubmit={handleSetup} className="space-y-4">
          <div>
            <label className="block text-white/50 text-xs font-semibold mb-2 uppercase tracking-wider">Your email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
          </div>
          <div>
            <label className="block text-white/50 text-xs font-semibold mb-2 uppercase tracking-wider">Agency name</label>
            <input type="text" required placeholder="Acme Digital" value={setupForm.name}
              onChange={e => setSetupForm(f => ({ ...f, name: e.target.value }))}
              className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
          </div>
          <div>
            <label className="block text-white/50 text-xs font-semibold mb-2 uppercase tracking-wider">
              Agency website <span className="text-white/20 normal-case">(optional)</span>
            </label>
            <input type="url" placeholder="https://youragency.com" value={setupForm.domain}
              onChange={e => setSetupForm(f => ({ ...f, domain: e.target.value }))}
              className="input-glass w-full rounded-xl px-4 py-3 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="py-3 rounded-xl font-bold text-white text-sm disabled:opacity-50 transition-all"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              {loading ? "…" : "Starter — $299/mo"}
            </button>
            <button type="button" disabled={loading} onClick={() => handleCheckout("agency_pro")}
              className="py-3 rounded-xl font-bold text-white text-sm disabled:opacity-50 transition-all"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}>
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
  const creditsUsed = creditsMax - agency.credits

  return (
    <main className="min-h-screen" style={{ background: "#080810" }}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="orb orb-purple w-72 h-72 top-10 right-10" />
        <div className="orb orb-blue w-64 h-64 bottom-10 left-0" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-28 pb-20">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-1">Agency Portal</div>
            <h1 className="text-3xl font-black text-white">{agency.name}</h1>
            <div className="text-white/40 text-sm mt-1">{PLAN_LABELS[agency.plan]}</div>
          </div>
          <button onClick={() => handleCheckout("agency_pro")}
            className="text-sm px-5 py-2.5 rounded-xl font-bold text-white transition-all"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
            Upgrade to Pro →
          </button>
        </div>

        {/* Stats bento */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Active Clients",      value: agency.clients.length,                         color: "text-white" },
            { label: "Credits Left",        value: agency.credits,                                color: "text-blue-400" },
            { label: "Est. Client Revenue", value: `$${(agency.clients.length * 400).toLocaleString()}`, color: "text-green-400" },
          ].map(s => (
            <div key={s.label} className="glass glass-hover rounded-2xl p-5 text-center">
              <div className={`text-3xl font-black mb-1 ${s.color}`}>{s.value}</div>
              <div className="text-white/30 text-xs uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Credits bar */}
        <div className="glass rounded-2xl p-5 mb-8">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white/60 text-sm font-semibold">Monthly credits used</span>
            <span className="text-white/40 text-sm">{creditsUsed}/{creditsMax}</span>
          </div>
          <div className="w-full bg-white/05 rounded-full h-2">
            <div className="h-2 rounded-full transition-all"
              style={{ width: `${(creditsUsed / creditsMax) * 100}%`, background: "linear-gradient(90deg, #7c3aed, #4f46e5)" }} />
          </div>
        </div>

        {/* Add client */}
        <div className="glass-light rounded-2xl p-6 mb-8 glow-blue">
          <div className="text-white/40 text-xs font-bold uppercase tracking-widest mb-4">Add New Client</div>
          <form onSubmit={handleAddClient} className="grid grid-cols-3 gap-3">
            <input type="text" required placeholder="Client name" value={newClient.name}
              onChange={e => setNewClient(f => ({ ...f, name: e.target.value }))}
              className="input-glass rounded-xl px-4 py-2.5 text-sm" />
            <input type="url" required placeholder="https://client.com" value={newClient.url}
              onChange={e => setNewClient(f => ({ ...f, url: e.target.value }))}
              className="input-glass rounded-xl px-4 py-2.5 text-sm" />
            <input type="email" required placeholder="client@email.com" value={newClient.email}
              onChange={e => setNewClient(f => ({ ...f, email: e.target.value }))}
              className="input-glass rounded-xl px-4 py-2.5 text-sm" />
            {clientError && <p className="col-span-3 text-red-400 text-xs">{clientError}</p>}
            <button type="submit" disabled={addingClient || agency.credits <= 0}
              className="col-span-3 py-2.5 rounded-xl font-bold text-white text-sm disabled:opacity-50 transition-all"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              {addingClient ? "Adding…"
                : agency.credits <= 0 ? "No credits remaining — upgrade plan"
                : `Submit Client (uses 1 credit · ${agency.credits} left)`}
            </button>
          </form>
        </div>

        {/* Client list */}
        <div className="text-white/30 text-xs font-bold uppercase tracking-widest mb-4">
          Clients ({agency.clients.length})
        </div>
        {agency.clients.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center text-white/30 text-sm">
            No clients yet — add your first client above
          </div>
        ) : (
          <div className="space-y-3">
            {agency.clients.map(client => (
              <div key={client.id} className="glass glass-hover rounded-2xl px-5 py-4 flex items-center justify-between">
                <div>
                  <div className="text-white font-semibold text-sm">{client.name}</div>
                  <a href={client.url} target="_blank" rel="noopener noreferrer"
                    className="text-blue-400 text-xs hover:underline">{client.url}</a>
                  <div className="text-white/30 text-xs mt-0.5">{client.email}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                    Submitted
                  </span>
                  <div className="text-white/20 text-xs">
                    {new Date(client.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                  </div>
                  <button onClick={() => handleRemoveClient(client.id)}
                    className="text-xs text-red-400/60 hover:text-red-400 transition font-medium">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
