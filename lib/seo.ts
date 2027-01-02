import type { Metadata } from 'next'
import type { Profile, Study } from '@/data/portfolio'

// Local builds, deploy previews and the public site share one canonical domain.
export const origin = 'https://lord.inovext.co.uk'
export const absolute = (path: string) => new URL(path, origin).href
export const displayName = (p: Profile) => `${p.title} (${p.alias})`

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
      url, title, description, siteName: profile.alias, images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export function homeMetadata(p: Profile) {
  return pageMetadata(p, '/', `${displayName(p)} | Software Architect & CTOO`,
    `${p.title}, also known as ${p.alias}, leads technology and operations at ${p.organization}. Explore his career, .NET libraries and TypeScript projects.`)
}

export function studyMetadata(profile: Profile, project: Study) {
  return pageMetadata(profile, project.path, `${project.title} — ${project.topic} | ${profile.title}`, project.description, project)
}
