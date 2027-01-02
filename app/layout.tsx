import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { openingScript } from '@/components/cinematic/opening-script'
import { getProfile } from '@/data/portfolio'
import './globals.css'

const cinzel = localFont({
  src: '../node_modules/@fontsource-variable/cinzel/files/cinzel-latin-wght-normal.woff2',
  variable: '--cinzel', weight: '400 900', display: 'swap', adjustFontFallback: 'Times New Roman',
})
const space = localFont({
  src: '../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  variable: '--space', weight: '300 700', display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const p = await getProfile()
  const title = `${p.alias.toUpperCase()} — ${p.epithet} | ${p.title}`
  const description = `${p.title}, ${p.role} at ${p.organization}. Explore his work in radiation medicine, software architecture and public GitHub projects.`
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  return {
    metadataBase: new URL(domain ? `https://${domain}` : 'http://localhost:3000'),
    title, description, authors: [{ name: p.title }],
    icons: { icon: '/icon.svg' },
    openGraph: { type: 'profile', title, description, siteName: 'ARORA', username: p.alias },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export const viewport: Viewport = {
  colorScheme: 'dark', themeColor: '#030303', width: 'device-width', initialScale: 1, userScalable: true,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cinzel.variable} ${space.variable} dark bg-background`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: openingScript }} /></head>
      <body className="bg-background font-sans text-foreground antialiased">{children}</body>
    </html>
  )
}
