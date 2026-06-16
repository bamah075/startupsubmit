import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET — load agency + clients by email
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email")
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 })

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      agency: { include: { clients: true } },
      subscriptions: { where: { status: "active" } },
    },
  })

  if (!user?.agency) return NextResponse.json({ error: "No agency found" }, { status: 404 })
  return NextResponse.json(user)
}

// POST — create or update agency profile
export async function POST(req: NextRequest) {
  const { email, name, logoUrl, domain } = await req.json()
  if (!email || !name) return NextResponse.json({ error: "Email and name required" }, { status: 400 })

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email },
  })

  const agency = await prisma.agency.upsert({
    where: { userId: user.id },
    update: { name, logoUrl, domain },
    create: { userId: user.id, name, logoUrl, domain, plan: "agency_starter", credits: 10 },
  })

  return NextResponse.json(agency)
}
