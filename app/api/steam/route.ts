import { fetchSteamPresence } from '@/data/steam'

// Keep presence independent of the six-hour portfolio cache. A failed lookup
// is an unknown state, never evidence that the player is offline.
export async function GET() {
  const presence = await fetchSteamPresence().catch(() => null)
  return Response.json(presence, {
    headers: { 'X-Robots-Tag': 'noindex', 'Cache-Control': `public, max-age=0, s-maxage=${presence ? 60 : 15}, must-revalidate` },
  })
}
