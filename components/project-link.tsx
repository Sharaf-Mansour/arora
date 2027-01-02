'use client'

import type { ComponentProps } from 'react'
import type { Project } from '@/data/portfolio'
import { useRealm } from './realm-provider'

// Keep the quick view for ordinary clicks and the full page for native link actions.
export function ProjectLink({ project, ...props }: { project: Project } & Omit<ComponentProps<'a'>, 'href' | 'onClick'>) {
  const { open } = useRealm()
  return (
    <a {...props} href={project.path} aria-haspopup="dialog" onClick={event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      open({ project: project.slug })
    }} />
  )
}
