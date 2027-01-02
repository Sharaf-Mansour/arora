import type { MetadataRoute } from 'next'
import { loadPortfolio } from '@/lib/portfolio-pages'
import { absolute } from '@/lib/seo'

export const dynamic = 'force-static'
export const revalidate = 21600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await loadPortfolio()
  return ['/', '/career', '/projects', ...projects.map(p => p.path)].map(path => ({ url: absolute(path) }))
}
