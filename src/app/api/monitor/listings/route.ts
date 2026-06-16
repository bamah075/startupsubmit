import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET — fetch all listings for an email
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email")
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 })

  const listings = await prisma.listing.findMany({
    where: { userEmail: email },
    include: { directory: true, alerts: { orderBy: { createdAt: "desc" }, take: 5 } },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(listings)
}

// POST — add a listing to monitor (called after submission plan purchase)
export async function POST(req: NextRequest) {
  const { email, url, directoryId, liveUrl } = await req.json()

  if (!email || !url || !directoryId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }

  const listing = await prisma.listing.create({
    data: { userEmail: email, url, directoryId, liveUrl, status: "active", lastChecked: new Date() },
    include: { directory: true },
  })

  return NextResponse.json(listing)
}
