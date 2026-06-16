import { NextRequest, NextResponse } from "next/server"
import { stripe, PRICES } from "@/lib/stripe"

export async function POST(req: NextRequest) {
  const { type, reportId, email, addMonitor } = await req.json()

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL

  if (type === "gap_report") {
    const lineItems: any[] = [{ price: PRICES.gapReport, quantity: 1 }]
    if (addMonitor) lineItems.push({ price: PRICES.monitorBasic })

    const session = await stripe.checkout.sessions.create({
      mode: addMonitor ? "subscription" : "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: lineItems,
      metadata: { reportId, type: "gap_report" },
      success_url: `${baseUrl}/report/${reportId}?success=true`,
      cancel_url: `${baseUrl}/report/${reportId}`,
    })

    return NextResponse.json({ url: session.url })
  }

  if (type === "submission_plan") {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [{ price: PRICES.gapReport, quantity: 1 }], // swap for real plan price
      metadata: { type: "submission_plan" },
      success_url: `${baseUrl}/dashboard?success=true`,
      cancel_url: `${baseUrl}/#pricing`,
    })
    return NextResponse.json({ url: session.url })
  }

  if (type === "ai_visibility") {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [{ price: PRICES.aiVisibility, quantity: 1 }],
      metadata: { type: "ai_visibility" },
      success_url: `${baseUrl}/ai-visibility?success=true`,
      cancel_url: `${baseUrl}/ai-visibility`,
    })
    return NextResponse.json({ url: session.url })
  }

  if (type === "agency") {
    const plan = req.headers.get("x-agency-plan") === "pro" ? PRICES.agencyPro : PRICES.agencyStarter
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [{ price: plan }],
      metadata: { type: "agency" },
      success_url: `${baseUrl}/agency?success=true`,
      cancel_url: `${baseUrl}/agency`,
    })
    return NextResponse.json({ url: session.url })
  }

  return NextResponse.json({ error: "Unknown checkout type" }, { status: 400 })
}
