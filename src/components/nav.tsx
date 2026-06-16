"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Nav() {
  const path = usePathname()
  const links = [
    { href: "/",               label: "Gap Report" },
    { href: "/ai-visibility",  label: "AI Visibility" },
    { href: "/dashboard",      label: "Dashboard" },
    { href: "/agency",         label: "Agencies" },
  ]

  return (
    <nav className="border-b border-gray-100 bg-white sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="font-black text-sm tracking-tight">
          StartupSubmit
        </Link>
        <div className="flex items-center gap-1">
          {links.map(l => (
            <Link key={l.href} href={l.href}
              className={`text-sm px-3 py-1.5 rounded-lg font-medium transition ${
                path === l.href
                  ? "bg-black text-white"
                  : "text-gray-500 hover:text-black hover:bg-gray-100"
              }`}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
