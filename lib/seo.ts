import type { Metadata } from 'next'
import type { Profile, Study } from '@/data/portfolio'

export function siteOrigin(env: NodeJS.ProcessEnv) {
  const host = env.SITE_URL?.trim() || env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (!host) {
    if (env.VERCEL_ENV === 'production') throw new Error('Set SITE_URL or enable VERCEL_PROJECT_PRODUCTION_URL for production.')
    return 'http://localhost:3000'
  }
  const url = new URL(host.includes('://') ? host : 'https://' + host)
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.username || url.password || url.search || url.hash) {
    throw new Error('Use a public HTTPS origin without a path, credentials, query or fragment for SITE_URL.')
  }
  return url.origin
}

export const origin = siteOrigin(process.env)
export const absolute = (path: string) => new URL(path, origin).href

export function pageMetadata(profile: Profile, path: string, title: string, description: string, project?: Study): Metadata {
  const url = absolute(path)
  const image = {
    url: absolute(project ? project.path + '/share-image' : '/opengraph-image.jpg'),
    width: 1200, height: 630,
    alt: project ? `${project.title} — ${project.topic} by ${profile.title}` : `${profile.alias} — ${profile.epithet}, a red eclipse above a crystal`,
  }
  return {
    title, description, alternates: { canonical: url },
    authors: [{ name: profile.title, url: origin }],
    robots: process.env.VERCEL_ENV === 'preview'
      ? { index: false, follow: false }
      : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      ...(path === '/' ? { type: 'profile', username: profile.alias } as const
        : project ? { type: 'article', authors: [absolute('/')] } as const : { type: 'website' } as const),
      url, title, description, siteName: 'ARORA', images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export function homeMetadata(p: Profile) {
  return pageMetadata(p, '/', `${p.title} (${p.alias}) | Software Architect & CTOO`,
    `${p.title} leads technology and operations at ${p.organization}. Explore his radiation medicine software, .NET libraries and TypeScript projects.`)
}

export function studyMetadata(profile: Profile, project: Study) {
  return pageMetadata(profile, project.path, `${project.title} — ${project.topic} | ${profile.title}`, project.description, project)
}
