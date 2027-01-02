'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Blocks, BrainCircuit, Cloud, CodeXml, Database, Server } from 'lucide-react'
import type { Domain, Project } from '@/data/portfolio'
import { ordinal } from '@/data/realms'
import { RealmHeading } from './realm-heading'
import { useRealm } from '@/components/realm-provider'
import { GraphicsBoundary } from '@/components/cinematic/graphics-boundary'
import { useVisible } from '@/hooks/use-visible'
import { ProjectLink } from '@/components/project-link'

const StarChart = dynamic(() => import('@/components/three/star-chart'), { ssr: false })
const icons = [Blocks, CodeXml, Server, Database, BrainCircuit, Cloud]

export function Arsenal({ domains, projects }: { domains: Domain[]; projects: Project[] }) {
  const { animate, webgl, loseGraphics, detail, abyss, panel, cue } = useRealm()
  const [selected, select] = useState(0)
  const [started, setStarted] = useState(false)
  const holder = useRef<HTMLDivElement>(null)
  const visible = useVisible(holder, '140px')
  useEffect(() => { if (visible && webgl) setStarted(true) }, [visible, webgl])
  const nodes = useMemo(() => domains.map((_, i) => {
    const theta = i * 2 * Math.PI / domains.length
    return { x: +(50 + Math.sin(theta) * 40).toFixed(3), y: +(48 - Math.cos(theta) * 37.5).toFixed(3) }
  }), [domains])
  const domain = domains[selected]
  if (!domain) return null
  return (
    <section id="arsenal" tabIndex={-1} className="realm arsenal" aria-labelledby="arsenal-title">
      <div className="realm-inner">
        <RealmHeading id="arsenal" caption="Engineering skills and tools" />
        <div className="arsenal-layout">
          <div ref={holder} className="star-chart" role="group" aria-label="Select a technical domain">
            <div className="star-rails" aria-hidden="true" />
            <div className="absolute inset-0" aria-hidden="true">
              {started && animate && webgl ? <GraphicsBoundary onFailure={loseGraphics}>
                <StarChart nodes={nodes} active={visible && !panel} selected={selected} detail={detail} abyss={abyss} onFailure={loseGraphics} />
              </GraphicsBoundary> : <div className="star-core"><span className="brand-mark" /></div>}
            </div>
            {domains.map((item, i) => {
              const Icon = icons[i % icons.length]
              return (
                <button type="button" key={item.title} aria-pressed={selected === i} aria-controls="domain"
                  className="star-node" style={{ left: `${nodes[i].x}%`, top: `${nodes[i].y}%` }}
                  onClick={() => { select(i); cue('key') }}>
                  <i><Icon size={21} strokeWidth={1.5} aria-hidden="true" /></i>
                  <span>{item.title}</span>
                </button>
              )
            })}
          </div>
          <div aria-live="polite" id="domain" className="domain-record">
            <div key={domain.title} className="record-inner">
              <p className="eyebrow">Domain {ordinal(selected + 1)} / {ordinal(domains.length)}</p>
              <h3 className="font-serif">{domain.title}</h3>
              <ul className="tools">{domain.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
              <div className="domain-projects">
                <p className="micro">Related creations</p>
                {domain.projects.map((slug) => {
                  const project = projects.find((p) => p.slug === slug)
                  return project && (
                    <ProjectLink key={slug} project={project}>
                      {project.title} <ArrowUpRight size={16} aria-hidden="true" />
                    </ProjectLink>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
