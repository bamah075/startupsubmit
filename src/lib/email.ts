import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.RESEND_FROM_EMAIL ?? "noreply@startupsubmit.app"

export async function sendReportEmail(to: string, reportId: string, gapCount: number) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/report/${reportId}`
  await resend.emails.send({
    from: FROM,
    to,
    subject: `Your Gap Report — ${gapCount} directories found`,
    html: `
      <h2>Your Competitor Gap Report is ready</h2>
      <p>We found <strong>${gapCount} directories</strong> your competitors are listed on that you're not.</p>
      <a href="${url}" style="background:#18181b;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">
        View Full Report →
      </a>
      <p style="color:#888;font-size:13px">This link is private and only accessible to you.</p>
    `,
  })
}

export async function sendUpsellEmail(to: string, gapCount: number, daysAfter: 2 | 5) {
  const subjects: Record<number, string> = {
    2: `Those ${gapCount} gaps are costing you traffic every day`,
    5: `Last chance — your competitors are pulling ahead`,
  }
  const ctaUrl = `${process.env.NEXT_PUBLIC_APP_URL}/#pricing`

  await resend.emails.send({
    from: FROM,
    to,
    subject: subjects[daysAfter],
    html: `
      <h2>${daysAfter === 2 ? `Here's what closing your top gaps does for your DR score` : `We'll fix all ${gapCount} gaps for $199`}</h2>
      <p>${daysAfter === 2
        ? `Based on our data from 1,500+ submitted startups, closing ${gapCount} gaps like yours adds an average of +18 Domain Rating points within 30 days.`
        : `Your competitors aren't waiting. For $199 we manually submit you to every directory you're missing — guaranteed DA 30+ or your money back.`
      }</p>
      <a href="${ctaUrl}" style="background:#18181b;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">
        Fix All ${gapCount} Gaps — $199 →
      </a>
    `,
  })
}

export async function sendMonitorAlert(to: string, directoryName: string, listingUrl: string) {
  await resend.emails.send({
    from: FROM,
    to,
    subject: `⚠️ Listing broken — ${directoryName}`,
    html: `
      <h2>One of your directory listings went down</h2>
      <p><strong>${directoryName}</strong> is no longer showing your listing at ${listingUrl}.</p>
      <p>If you're on the Pro monitor plan, we've already queued a resubmission. You'll get a confirmation within 48 hours.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="background:#18181b;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">
        View Dashboard →
      </a>
    `,
  })
}
