import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getGaps } from "@/lib/ahrefs"
import { generateReportNarrative } from "@/lib/openai"

export async function POST(req: NextRequest) {
  const { email, targetUrl, competitorUrls } = await req.json()

  if (!email || !targetUrl || !competitorUrls?.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const directories = await prisma.directory.findMany({ where: { active: true } })
  const gaps = await getGaps(targetUrl, competitorUrls, directories)
  const gapCount = gaps.length
  const topGaps = gaps.slice(0, 10)

  const narrative = gapCount > 0
    ? await generateReportNarrative(targetUrl, gapCount, topGaps)
    : "Your directory presence looks competitive. Running a full audit may surface niche opportunities."

  const report = await prisma.gapReport.create({
    data: {
      email,
      targetUrl,
      competitorUrls,
      gapCount,
      topGaps,
      aiNarrative: narrative,
      paid: false,
    },
  })

  // Return teaser only — full data unlocks after payment
  return NextResponse.json({
    reportId: report.id,
    gapCount,
    teaserGaps: topGaps.slice(0, 3), // show 3 free, rest paywalled
    narrative,
  })
}
