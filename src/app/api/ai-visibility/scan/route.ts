import { NextRequest, NextResponse } from "next/server"
import { checkListing } from "@/lib/ahrefs"
import { AI_SOURCES } from "@/lib/ai-directories"
import OpenAI from "openai"

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  const { url, companyName, category } = await req.json()

  if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 })

  // Check which AI-indexed sources already have this startup listed
  const results = await Promise.all(
    AI_SOURCES.map(async (source) => {
      const listed = await checkListing(url, source.domain)
      return { ...source, listed }
    })
  )

  const listed = results.filter(r => r.listed)
  const missing = results.filter(r => !r.listed)

  // Score: how visible are they to each LLM?
  const llmScores: Record<string, { total: number; covered: number }> = {
    chatgpt:    { total: 0, covered: 0 },
    perplexity: { total: 0, covered: 0 },
    gemini:     { total: 0, covered: 0 },
  }

  for (const source of results) {
    for (const llm of source.llms) {
      if (llmScores[llm]) {
        llmScores[llm].total++
        if (source.listed) llmScores[llm].covered++
      }
    }
  }

  const llmVisibility = Object.entries(llmScores).map(([llm, s]) => ({
    llm,
    score: Math.round((s.covered / s.total) * 100),
    covered: s.covered,
    total: s.total,
  }))

  // AI narrative
  const avgScore = Math.round(llmVisibility.reduce((s, l) => s + l.score, 0) / llmVisibility.length)

  const { choices } = await openai.chat.completions.create({
    model: "claude-haiku-4-5-20251001",
    messages: [{
      role: "user",
      content: `You are an AI visibility expert. Write 2 sentences for a SaaS founder.

Company: ${companyName || url}
Category: ${category || "SaaS tool"}
Listed on ${listed.length} of ${AI_SOURCES.length} AI-indexed sources.
Average LLM visibility score: ${avgScore}%.
Top missing sources: ${missing.slice(0, 3).map(s => s.name).join(", ")}.

Tell them exactly what they're losing and what getting listed on the missing sources would do for their AI visibility.`,
    }],
    max_tokens: 150,
  })

  return NextResponse.json({
    url,
    totalSources: AI_SOURCES.length,
    listedCount: listed.length,
    missingCount: missing.length,
    listedSources: listed,
    missingSources: missing.slice(0, 20), // top 20 gaps
    llmVisibility,
    avgScore,
    narrative: choices[0].message.content,
  })
}
