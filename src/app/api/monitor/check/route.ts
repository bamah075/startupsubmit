import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendMonitorAlert } from "@/lib/email"

// Called by Railway cron or manually — checks all active listings
export async function POST(req: NextRequest) {
  // Simple auth guard for cron calls
  const auth = req.headers.get("x-cron-secret")
  if (auth !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const listings = await prisma.listing.findMany({
    where: { status: "active" },
    include: { directory: true },
  })

  const results = { checked: 0, broken: 0, restored: 0 }

  for (const listing of listings) {
    results.checked++
    const isLive = await checkUrl(listing.liveUrl ?? listing.url)

    if (!isLive && listing.status === "active") {
      // Mark broken
      await prisma.listing.update({
        where: { id: listing.id },
        data: { status: "broken", lastChecked: new Date() },
      })
      await prisma.listingAlert.create({
        data: {
          listingId: listing.id,
          type: "broken",
          message: `Listing on ${listing.directory.name} is no longer accessible`,
        },
      })
      await sendMonitorAlert(listing.userEmail, listing.directory.name, listing.liveUrl ?? listing.url)
      results.broken++
    } else if (isLive && listing.status === "broken") {
      // Mark restored
      await prisma.listing.update({
        where: { id: listing.id },
        data: { status: "active", lastChecked: new Date() },
      })
      await prisma.listingAlert.create({
        data: {
          listingId: listing.id,
          type: "restored",
          message: `Listing on ${listing.directory.name} is back online`,
        },
      })
      results.restored++
    } else {
      await prisma.listing.update({
        where: { id: listing.id },
        data: { lastChecked: new Date() },
      })
    }
  }

  return NextResponse.json(results)
}

async function checkUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(8000) })
    return res.status < 400
  } catch {
    return false
  }
}
