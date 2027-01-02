import { ordinal, realms, type RealmId } from '@/data/realms'

export function RealmHeading({ id, caption }: { id: RealmId; caption: string }) {
  const index = realms.findIndex((r) => r.id === id)
  return (
    <h2 id={`${id}-title`} className="realm-heading" data-reveal>
      <span className="eyebrow"><span aria-hidden="true">{ordinal(index + 1)}</span><i aria-hidden="true" />{caption}</span>{' '}
      <span className="engraved font-serif block">{realms[index].title}</span>
    </h2>
  )
}
