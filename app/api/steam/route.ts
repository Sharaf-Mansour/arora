import { fetchSteamPresence } from '@/data/steam'
import { libraryDotaHours } from '@/data/gaming'

// Keep presence independent of the six-hour portfolio cache. A failed lookup
// is an unknown state, never evidence that the player is offline.
export async function GET() {
  const presence = await fetchSteamPresence().catch(() => null)
  // A public profile can report fewer hours than the owner's Total Played view.
  const status = presence && {
    ...presence, dotaHours: Math.max(libraryDotaHours, presence.dotaHours ?? 0),
  }
  return Response.json(status, {
    headers: { 'Cache-Control': `public, max-age=0, s-maxage=${presence ? 60 : 15}, must-revalidate` },
  })
}
