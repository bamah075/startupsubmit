import { NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { prisma } from "@/lib/prisma"
import { sendReportEmail } from "@/lib/email"

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get("stripe-signature")!

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any
    const { reportId, type } = session.metadata ?? {}

    if (type === "gap_report" && reportId) {
      const report = await prisma.gapReport.update({
        where: { id: reportId },
        data: { paid: true, stripeSessionId: session.id },
      })
      await sendReportEmail(report.email, reportId, report.gapCount)
    }

    if (type === "ai_visibility") {
      // Future: trigger AI visibility submission workflow
      console.log("AI visibility purchase:", session.customer_email)
    }

    if (type === "agency") {
      const user = await prisma.user.upsert({
        where: { email: session.customer_email },
        update: { stripeCustomerId: session.customer },
        create: { email: session.customer_email, stripeCustomerId: session.customer },
      })
      // Provision agency if not already set up
      const existing = await prisma.agency.findUnique({ where: { userId: user.id } })
      if (!existing) {
        await prisma.agency.create({
          data: {
            userId: user.id,
            name: session.customer_details?.name ?? "My Agency",
            plan: "agency_starter",
            credits: 10,
          },
        })
      }
    }
  }

  if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated") {
    const sub = event.data.object as any
    const customer = await stripe.customers.retrieve(sub.customer as string) as any
    const user = await prisma.user.findUnique({ where: { email: customer.email } })
    if (!user) return NextResponse.json({ received: true })

    await prisma.subscription.upsert({
      where: { stripeSubscriptionId: sub.id },
      update: { status: sub.status, currentPeriodEnd: new Date(sub.current_period_end * 1000) },
      create: {
        userId: user.id,
        stripeSubscriptionId: sub.id,
        stripePriceId: sub.items.data[0].price.id,
        plan: "monitor_basic",
        status: sub.status,
        currentPeriodEnd: new Date(sub.current_period_end * 1000),
      },
    })
  }

  return NextResponse.json({ received: true })
}
