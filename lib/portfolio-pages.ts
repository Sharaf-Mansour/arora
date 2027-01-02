import { cache } from 'react'
import { notFound } from 'next/navigation'
import { getPortfolio } from '@/data/portfolio'

// Share one complete, validated inventory across routes generated in a burst.
// Keep the six-hour page revalidation independent of individual GitHub requests.
let batch: { started: number; result: ReturnType<typeof getPortfolio> } | undefined

export const loadPortfolio = cache(() => {
  const now = Date.now()
  if (!batch || now - batch.started >= 30_000) {
    batch = { started: now, result: getPortfolio() }
  }
  return batch.result
})

export const loadStudy = cache(async (slug: string) => {
  const portfolio = await loadPortfolio()
  const project = portfolio.projects.find(item => item.slug === slug)
  if (!project) notFound()
  return { ...portfolio, project }
})
