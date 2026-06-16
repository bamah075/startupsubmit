import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const report = await prisma.gapReport.findUnique({ where: { id } })
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const topGaps = report.topGaps as any[]

  if (report.paid) {
    return NextResponse.json({ ...report, topGaps })
  }

  // Return teaser only
  return NextResponse.json({
    id: report.id,
    gapCount: report.gapCount,
    aiNarrative: report.aiNarrative,
    paid: false,
    teaserGaps: topGaps.slice(0, 3),
    targetUrl: report.targetUrl,
    competitorUrls: report.competitorUrls,
  })
}
