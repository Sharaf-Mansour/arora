export const realms = [
  { id: 'throne', name: 'Throne', title: 'The Throne' },
  { id: 'chronicle', name: 'Chronicle', title: 'The Chronicle' },
  { id: 'arsenal', name: 'Arsenal', title: 'The Arsenal' },
  { id: 'creations', name: 'Creations', title: 'The Creations' },
  { id: 'monument', name: 'Monument', title: 'The Monument' },
  { id: 'procare', name: 'ProCare', title: 'ProCare Experts' },
  { id: 'mind', name: 'Mind', title: 'The Mind' },
  { id: 'gamer', name: 'Gamer', title: 'The Gamer' },
  { id: 'game-records', name: 'Steam', title: 'Steam Library' },
  { id: 'youtube', name: 'YouTube', title: 'YouTube' },
  { id: 'portal', name: 'Contact', title: 'The Portal' },
] as const

export type RealmId = (typeof realms)[number]['id']
export type Destination = RealmId | 'steam-replay'
export const mainNav = realms.filter(({ id }) => !['monument', 'mind'].includes(id))
export const qualityLevels = ['Auto', 'Low', 'Medium', 'High', 'Ultra'] as const
export type Quality = (typeof qualityLevels)[number]
export type Detail = Exclude<Quality, 'Auto'>
export const graphics = {
  Low: { dpr: 0.8, embers: 240, debris: 12, bloom: false },
  Medium: { dpr: 1.15, embers: 640, debris: 26, bloom: false },
  High: { dpr: 1.5, embers: 1200, debris: 42, bloom: true },
  Ultra: { dpr: 2, embers: 2200, debris: 64, bloom: true },
}

export const ordinal = (n: number) => String(n).padStart(2, '0')
