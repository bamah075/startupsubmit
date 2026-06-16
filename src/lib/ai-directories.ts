// Directories and sources that LLMs (ChatGPT, Perplexity, Gemini) crawl and cite
// These are semantic web sources, structured data aggregators, and high-citation platforms

export const AI_SOURCES = [
  // ── Perplexity heavily cites ─────────────────────────────────────────────
  { name: "Wikipedia",            domain: "wikipedia.org",          priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Wikidata",             domain: "wikidata.org",           priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Crunchbase",           domain: "crunchbase.com",         priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "G2",                   domain: "g2.com",                 priority: 1, llms: ["perplexity","gemini"] },
  { name: "Product Hunt",         domain: "producthunt.com",        priority: 1, llms: ["perplexity","gemini"] },
  { name: "GitHub",               domain: "github.com",             priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Hacker News",          domain: "news.ycombinator.com",   priority: 1, llms: ["chatgpt","perplexity"] },
  { name: "Reddit",               domain: "reddit.com",             priority: 1, llms: ["perplexity","gemini"] },
  { name: "Stack Overflow",       domain: "stackoverflow.com",      priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Dev.to",               domain: "dev.to",                 priority: 2, llms: ["perplexity"] },
  { name: "Medium",               domain: "medium.com",             priority: 2, llms: ["perplexity","gemini"] },
  { name: "Substack",             domain: "substack.com",           priority: 2, llms: ["perplexity"] },
  { name: "HackerNoon",           domain: "hackernoon.com",         priority: 2, llms: ["perplexity","gemini"] },

  // ── Structured data / semantic web ──────────────────────────────────────
  { name: "Schema.org Markup",    domain: "schema.org",             priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Freebase (via Google)",domain: "freebase.com",           priority: 1, llms: ["gemini"] },
  { name: "DBpedia",              domain: "dbpedia.org",            priority: 1, llms: ["chatgpt","gemini"] },

  // ── AI-specific directories LLMs reference ───────────────────────────────
  { name: "Futurepedia",          domain: "futurepedia.io",         priority: 1, llms: ["perplexity","gemini"] },
  { name: "There's An AI For That",domain:"theresanaiforthat.com",  priority: 1, llms: ["perplexity","gemini"] },
  { name: "Toolify.ai",           domain: "toolify.ai",             priority: 2, llms: ["perplexity"] },
  { name: "TopAI.tools",          domain: "topai.tools",            priority: 2, llms: ["perplexity"] },
  { name: "OpenTools",            domain: "opentools.ai",           priority: 2, llms: ["perplexity","gemini"] },
  { name: "AI Tool Hunt",         domain: "aitoolfinder.co",        priority: 2, llms: ["perplexity"] },
  { name: "Supertools",           domain: "supertools.therundown.ai",priority:2, llms: ["perplexity"] },
  { name: "Dang.ai",              domain: "dang.ai",                priority: 2, llms: ["perplexity"] },

  // ── Review platforms with LLM training weight ───────────────────────────
  { name: "Capterra",             domain: "capterra.com",           priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "TrustRadius",          domain: "trustradius.com",        priority: 2, llms: ["perplexity","gemini"] },
  { name: "Trustpilot",           domain: "trustpilot.com",         priority: 2, llms: ["perplexity","gemini"] },
  { name: "AlternativeTo",        domain: "alternativeto.net",      priority: 2, llms: ["perplexity","gemini"] },

  // ── News & press (high citation weight) ─────────────────────────────────
  { name: "TechCrunch",           domain: "techcrunch.com",         priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "VentureBeat",          domain: "venturebeat.com",        priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "The Verge",            domain: "theverge.com",           priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Wired",                domain: "wired.com",              priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Forbes",               domain: "forbes.com",             priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "Business Insider",     domain: "businessinsider.com",    priority: 1, llms: ["perplexity","gemini"] },
  { name: "The Next Web",         domain: "thenextweb.com",         priority: 2, llms: ["perplexity","gemini"] },

  // ── Open knowledge bases ─────────────────────────────────────────────────
  { name: "Golden.com",           domain: "golden.com",             priority: 1, llms: ["chatgpt","perplexity"] },
  { name: "Glassdoor",            domain: "glassdoor.com",          priority: 2, llms: ["perplexity","gemini"] },
  { name: "LinkedIn Company Page",domain: "linkedin.com",           priority: 1, llms: ["chatgpt","perplexity","gemini"] },
  { name: "AngelList/Wellfound",  domain: "wellfound.com",          priority: 2, llms: ["perplexity","gemini"] },
  { name: "F6S",                  domain: "f6s.com",                priority: 2, llms: ["perplexity"] },
]

export const LLM_LABELS: Record<string, string> = {
  chatgpt:   "ChatGPT",
  perplexity:"Perplexity",
  gemini:    "Gemini",
}
