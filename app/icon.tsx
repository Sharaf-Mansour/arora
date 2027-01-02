import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const size = { width: 192, height: 192 }
export const contentType = 'image/png'

export default async function Icon() {
  const mark = await readFile(join(process.cwd(), 'public/icon.svg'))
  return new ImageResponse(
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: '#09090b' }}>
      <img alt="" width={136} height={153} src={`data:image/svg+xml;base64,${mark.toString('base64')}`} />
    </div>,
    size,
  )
}
