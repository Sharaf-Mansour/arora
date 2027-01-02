import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { openingScript } from '@/components/cinematic/opening-script'
import { origin } from '@/lib/seo'
import './globals.css'

const cinzel = localFont({
  src: '../node_modules/@fontsource-variable/cinzel/files/cinzel-latin-wght-normal.woff2',
  variable: '--cinzel', weight: '400 900', display: 'swap', adjustFontFallback: 'Times New Roman',
})
const space = localFont({
  src: '../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  variable: '--space', weight: '300 700', display: 'swap',
})

const icon = { url: '/icon', type: 'image/png', sizes: '192x192' }
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  icons: { icon, apple: icon },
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
