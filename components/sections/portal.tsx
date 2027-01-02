'use client'

import Image from 'next/image'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { useRealm } from '@/components/realm-provider'
import { RealmLink } from '@/components/navigation'
import type { Profile } from '@/data/portfolio'
import { ordinal, realms } from '@/data/realms'

export function Portal({ profile }: { profile: Profile }) {
  const { open, cue } = useRealm()
  return (
    <section className="portal" id="portal" tabIndex={-1} aria-labelledby="portal-title">
      <div className="portal-art" aria-hidden="true"><Image src="/realms/portal.webp" alt="" unoptimized fill data-camera className="object-cover" /></div>
      <div className="portal-center">
        <p className="eyebrow" data-reveal>{ordinal(realms.length)} &nbsp; / &nbsp; Contact {profile.title}</p>
        <h2 className="engraved font-serif" id="portal-title" data-reveal>The next reality has yet to be built.</h2>
        <p className="prose-copy" data-reveal>Let us create something that does not exist yet.</p>
        <nav className="contact-links" aria-label="Contact" data-reveal>
          {[[profile.github,'GitHub'],[profile.linkedin,'LinkedIn'],[profile.steam.url,'Steam'],[profile.youtube.url,'YouTube'],[profile.employerUrl,profile.organization],
            [profile.company,profile.venture],[profile.partnerUrl,profile.partner]].map(([href, label]) => (
            <a className="script-link" key={href} href={href} target="_blank" rel="noopener noreferrer" onClick={() => cue('portal')}>
              {label} <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>
      <footer className="signature">
        <p className="micro">Built from curiosity.<br />Forged through obsession.<br />Defined by creation.</p>
        <div className="signature-seal">
          <button type="button" aria-label="Enter the hidden laboratory" title="The Laboratory" onClick={() => open('laboratory')}>
            <span className="brand-mark" aria-hidden="true" />
          </button>
          <span className="font-serif">{profile.alias}</span>
          <small>{profile.epithet}.</small>
        </div>
        <RealmLink to="throne" className="script-link">Back to throne <ArrowUp size={16} aria-hidden="true" /></RealmLink>
      </footer>
    </section>
  )
}
