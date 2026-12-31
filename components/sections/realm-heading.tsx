import { ordinal, realms, type RealmId } from '@/data/realms'

export function RealmHeading({ id, caption }: { id: RealmId; caption: string }) {
  const index = realms.findIndex((r) => r.id === id)
  return (
    <div className="realm-heading" data-reveal>
      <p className="eyebrow"><span>{ordinal(index + 1)}</span><i aria-hidden="true" />{caption}</p>
      <h2 id={`${id}-title`} className="engraved font-serif">{realms[index].title}</h2>
    </div>
  )
}
