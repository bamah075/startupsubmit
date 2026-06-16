// Checks if a target URL has a backlink from a given directory domain
// Falls back to mock data when AHREFS_API_KEY is not set

const MOCK_LISTED = [
  "producthunt.com", "indiehackers.com", "betalist.com", "g2.com", "capterra.com"
]

export async function checkListing(targetUrl: string, directoryDomain: string): Promise<boolean> {
  if (!process.env.AHREFS_API_KEY) {
    // Mock: pretend target is listed on a few known directories
    return MOCK_LISTED.some(d => directoryDomain.includes(d))
  }

  const target = encodeURIComponent(new URL(targetUrl).hostname)
  const referring = encodeURIComponent(directoryDomain)

  const res = await fetch(
    `https://api.ahrefs.com/v3/site-explorer/backlinks?select=url_from&target=${target}&mode=domain&limit=1&where[url_from][contains]=${referring}`,
    {
      headers: { Authorization: `Bearer ${process.env.AHREFS_API_KEY}` },
      next: { revalidate: 86400 }, // cache 24h per domain pair
    }
  )

  if (!res.ok) return false
  const data = await res.json()
  return data.backlinks?.length > 0
}

export async function getGaps(
  targetUrl: string,
  competitorUrls: string[],
  directories: { id: string; domain: string; name: string; daScore: number }[]
) {
  const gaps: { directoryId: string; name: string; daScore: number; competitorPresence: string[] }[] = []

  for (const dir of directories) {
    const targetListed = await checkListing(targetUrl, dir.domain)
    if (targetListed) continue

    const competitorsListed: string[] = []
    for (const comp of competitorUrls) {
      const listed = await checkListing(comp, dir.domain)
      if (listed) competitorsListed.push(comp)
    }

    if (competitorsListed.length > 0) {
      gaps.push({ directoryId: dir.id, name: dir.name, daScore: dir.daScore, competitorPresence: competitorsListed })
    }
  }

  return gaps.sort((a, b) => b.daScore - a.daScore)
}
