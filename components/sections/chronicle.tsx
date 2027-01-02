'use client'

import Image from 'next/image'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Minus, Plus } from 'lucide-react'
import { RealmHeading } from './realm-heading'
import { useRealm } from '@/components/realm-provider'
import { RealmLink } from '@/components/navigation'
import { ProjectLink } from '@/components/project-link'
import type { Chapter, Project } from '@/data/portfolio'

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

function ChapterLinks({ links }: { links: Chapter['links'] }) {
  return (
    <ul className="chapter-links">
      {links.map(({ label, href, description }) => (
        <li key={href}>
          <a className="script-link" href={href} target="_blank" rel="noopener noreferrer">
            {label} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          {description && <span>{description}</span>}
        </li>
      ))}
    </ul>
  )
}

export function Chronicle({ chapters, projects }: { chapters: Chapter[]; projects: Project[] }) {
  const [selected, setSelected] = useState(chapters.length - 1)
  const [expanded, setExpanded] = useState(false)
  const { cue, animate } = useRealm()
  const chapter = chapters[selected]
  if (!chapter) return null
  const project = projects.find((p) => p.slug === chapter.project)

  return (
    <section id="chronicle" tabIndex={-1} className="realm chronicle" aria-labelledby="chronicle-title">
      <div className="record-landscape" aria-hidden="true">
        <div className="chapter-camera" data-camera>
          <AnimatePresence initial={false}>
            <motion.div className="absolute inset-0" key={chapter.image}
              initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: animate ? .9 : 0 }}>
              <Image src={chapter.image} fill unoptimized alt="" className="object-cover" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="realm-inner">
        <RealmHeading id="chronicle" caption="Career timeline" />
        <div className="record-layout">
          <ol aria-label="Career chapters" className="chapter-list">
            {chapters.map((item, i) => (
              <li key={item.order} data-past={i < selected}>
                <button type="button" onClick={() => { cue('key'); setSelected(i); setExpanded(false) }}
                  aria-controls="record" aria-pressed={selected === i} aria-label={`Chapter ${i+1}: ${item.title}, ${item.organization}`}>
                  <i aria-hidden="true" />
                  <span className="roman">{numerals[i] ?? i+1}</span>
                  <span className="chapter-name">{item.title}<small>{item.organization}</small></span>
                </button>
              </li>
            ))}
          </ol>
          <article id="record" className="record" aria-live="polite" aria-atomic="true">
            <div key={selected} className="record-inner">
              <p className="eyebrow">Chapter {numerals[selected] ?? selected+1} · {chapter.title}</p>
              <h3 className="font-serif text-balance">{chapter.organization}</h3>
              <p className="record-role">{chapter.role}{chapter.period && <span> {chapter.period}</span>}</p>
              <p className="prose-copy">{chapter.summary}</p>
              <ChapterLinks links={chapter.links} />
              <AnimatePresence>
                {expanded && <motion.div id="record-detail" className="overflow-hidden" initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: animate ? .32 : 0 }}>
                  <p className="prose-copy">{chapter.record}</p>
                  {chapter.recordLinks && <ChapterLinks links={chapter.recordLinks} />}
                </motion.div>}
              </AnimatePresence>
            </div>
            <div className="record-actions">
              <button className="script-link" type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
                {expanded ? 'Close record' : 'Read record'}{expanded ? <Minus aria-hidden="true" size={16} /> : <Plus aria-hidden="true" size={16} />}
              </button>
              {chapter.companyActivity && <RealmLink to="procare" className="script-link">
                Team contributions <ArrowUpRight size={16} aria-hidden="true" />
              </RealmLink>}
              {project && <ProjectLink project={project} className="script-link">
                {project.title} <ArrowUpRight aria-hidden="true" size={16} />
              </ProjectLink>}
              <a href="/career" className="script-link">Full career history <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
