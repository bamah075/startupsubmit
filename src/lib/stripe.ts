import Stripe from "stripe"

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-05-28.basil",
})

export const PRICES = {
  gapReport:         process.env.STRIPE_PRICE_GAP_REPORT!,
  monitorBasic:      process.env.STRIPE_PRICE_MONITOR_BASIC!,
  monitorPro:        process.env.STRIPE_PRICE_MONITOR_PRO!,
  aiVisibility:      process.env.STRIPE_PRICE_AI_VISIBILITY!,
  aiVisibilitySub:   process.env.STRIPE_PRICE_AI_VISIBILITY_SUB!,
  agencyStarter:     process.env.STRIPE_PRICE_AGENCY_STARTER!,
  agencyPro:         process.env.STRIPE_PRICE_AGENCY_PRO!,
}
