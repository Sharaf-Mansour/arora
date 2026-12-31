import Image from 'next/image'
import { RealmHeading } from './realm-heading'
import type { Profile } from '@/data/portfolio'

export function Mind({ profile }: { profile: Profile }) {
  return (
    <section id="mind" className="realm mind" aria-labelledby="mind-title" tabIndex={-1}>
      <div className="realm-inner mind-layout">
        <div className="mind-identity">
          <RealmHeading id="mind" caption="Personal philosophy" />
          <div className="thought-image">
            <Image src="/realms/mind.webp" alt="" fill unoptimized className="object-cover" data-camera />
          </div>
          <h3 className="font-serif">{profile.title}</h3>
          <p className="prose-copy">{profile.role} at {profile.organization}. Founder of {profile.venture}. {profile.otherRole}.</p>
          <p className="prose-copy">{profile.bio}</p>
        </div>
        <div className="manifesto">
          {profile.manifesto.map((line) => <p key={line} data-reveal className="text-pretty">{line}</p>)}
          <p className="eyebrow" data-reveal>{profile.philosophy[1]}</p>
        </div>
      </div>
    </section>
  )
}
