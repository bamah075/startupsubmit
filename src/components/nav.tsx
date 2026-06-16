"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Nav() {
  const path = usePathname()
  const links = [
    { href: "/",              label: "Gap Report" },
    { href: "/ai-visibility", label: "AI Visibility" },
    { href: "/dashboard",     label: "Dashboard" },
    { href: "/agency",        label: "Agencies" },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 pt-4">
      <div className="max-w-5xl mx-auto">
        <div className="glass rounded-2xl px-5 h-12 flex items-center justify-between">
          <Link href="/" className="text-white font-black text-sm tracking-tight">
            Startup<span className="text-purple-400">Submit</span>
          </Link>
          <div className="flex items-center gap-1">
            {links.map(l => (
              <Link key={l.href} href={l.href}
                className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  path === l.href
                    ? "bg-white/10 text-white border border-white/20"
                    : "text-white/50 hover:text-white/80 hover:bg-white/05"
                }`}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}
