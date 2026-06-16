import OpenAI from "openai"

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function generateReportNarrative(
  targetUrl: string,
  gapCount: number,
  topGaps: { name: string; daScore: number }[]
): Promise<string> {
  const topNames = topGaps.slice(0, 5).map(g => g.name).join(", ")

  const { choices } = await client.chat.completions.create({
    model: "claude-haiku-4-5-20251001",
    messages: [
      {
        role: "user",
        content: `You are an SEO expert. Write a 3-sentence executive summary for a startup founder.

Their site: ${targetUrl}
Missing from ${gapCount} directories their competitors are listed on.
Top missed directories: ${topNames}

Be specific, urgent, and data-driven. No fluff. Tell them exactly what they're losing.`,
      },
    ],
    max_tokens: 200,
  })

  return choices[0].message.content ?? ""
}
