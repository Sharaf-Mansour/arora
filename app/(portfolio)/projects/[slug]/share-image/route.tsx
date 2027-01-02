import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { projectParams } from '@/data/portfolio'
import { loadStudy } from '@/lib/portfolio-pages'

export const dynamic = 'force-static'
export const dynamicParams = false
export const revalidate = 21600
export const generateStaticParams = projectParams

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { project, profile } = await loadStudy((await params).slug)
  const art = await readFile(join(process.cwd(), 'app/opengraph-image.jpg'))
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', backgroundColor: '#080708', color: '#f0ebe5' }}>
      <img alt="" width={1200} height={630} src={`data:image/jpeg;base64,${art.toString('base64')}`}
        style={{ position: 'absolute', top: 0, left: 85 }} />
      <div style={{ position: 'absolute', display: 'flex', width: '100%', height: '100%',
        backgroundImage: 'linear-gradient(90deg, #080708 0%, #080708 46%, rgba(8,7,8,0) 72%)' }} />
      <div style={{ display: 'flex', flexDirection: 'column', width: 730, padding: '76px 0 74px 72px' }}>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 23, letterSpacing: 5, color: '#dbc098' }}>
          <div style={{ width: 67, height: 3, backgroundColor: '#e32d2a', marginRight: 22 }} />
          ARORA / CASE STUDY
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center' }}>
          <div style={{ display: 'flex', fontSize: project.title.length > 15 ? 72 : 82, lineHeight: 1.08, letterSpacing: -3 }}>{project.title}</div>
          <div style={{ display: 'flex', fontSize: 34, marginTop: 24, color: '#d6c5ad' }}>{project.topic}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 25, letterSpacing: 4 }}>{profile.title.toUpperCase()}</div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  )
}
