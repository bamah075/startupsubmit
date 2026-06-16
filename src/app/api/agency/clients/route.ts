import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// POST — add a client to an agency
export async function POST(req: NextRequest) {
  const { agencyEmail, name, url, email } = await req.json()
  if (!agencyEmail || !name || !url || !email) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { email: agencyEmail },
    include: { agency: true },
  })

  if (!user?.agency) return NextResponse.json({ error: "Agency not found" }, { status: 404 })

  if (user.agency.credits <= 0) {
    return NextResponse.json({ error: "No submission credits remaining. Upgrade your plan." }, { status: 402 })
  }

  const client = await prisma.agencyClient.create({
    data: { agencyId: user.agency.id, name, url, email },
  })

  // Deduct one credit
  await prisma.agency.update({
    where: { id: user.agency.id },
    data: { credits: { decrement: 1 } },
  })

  return NextResponse.json(client)
}

// DELETE — remove a client
export async function DELETE(req: NextRequest) {
  const { clientId } = await req.json()
  await prisma.agencyClient.delete({ where: { id: clientId } })
  return NextResponse.json({ success: true })
}
