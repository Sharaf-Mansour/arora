'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { ArrowUpRight, CornerDownLeft, Terminal } from 'lucide-react'
import type { Profile } from '@/data/portfolio'
import { useRealm } from '@/components/realm-provider'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'

const commands = {
  help: 'List commands', whoami: 'Read the architect’s profile', skills: 'Explore the Arsenal',
  experience: 'Read the Chronicle', projects: 'Browse the Creations', achievements: 'Visit the Monument',
  procare: 'Explore company contributions', steam: 'View Steam status and playtime',
  games: 'Explore Dota 2 results, Steam Replay and game hours', youtube: 'Watch selected videos',
  github: 'Open GitHub profile', repos: 'Search public repositories', contact: 'Go to the Portal', clear: 'Clear the terminal',
  theme: 'Switch visual mode', awaken: 'Invoke the alternative realm', lab: 'Enter the Laboratory',
}
const destinations = { skills: 'arsenal', experience: 'chronicle', projects: 'creations', achievements: 'monument', procare: 'procare', steam: 'gamer', games: 'game-records', youtube: 'youtube', contact: 'portal' } as const
const names = Object.keys(commands) as (keyof typeof commands)[]

export function AroraOS({ profile, input }: { profile: Profile; input: RefObject<HTMLInputElement | null> }) {
  const { go, open, abyss, transform, cue } = useRealm()
  const [query, setQuery] = useState('')
  const [lines, setLines] = useState<{ name: string; result: string }[]>([])
  const transcript = useRef<HTMLDivElement>(null)
  const search = query.trim().toLowerCase()
  const matches = names.filter((word) => word.startsWith(search))
  useEffect(() => {
    const log = transcript.current
    if (log) log.scrollTop = log.scrollHeight
    input.current?.focus({ preventScroll: true })
  }, [input, lines])

  function run(command: string) {
    setQuery('')
    cue('key')
    if (Object.hasOwn(destinations, command)) return go(destinations[command as keyof typeof destinations])
    function print(result: string) { setLines((old) => [...old.slice(-19), { name: command, result }]) }
    switch (command) {
      case 'clear': setLines([]); break
      case 'help': print(names.join('  /  ')); break
      case 'whoami': print(`${profile.title} — ${profile.alias}\n${profile.leadership}\n${profile.bio}`); break
      case 'repos': open('repositories'); break
      case 'github':
        print(profile.github)
        window.open(profile.github, '_blank', 'noopener,noreferrer')
        break
      case 'theme': transform(!abyss); break
      case 'awaken': transform(true); break
      case 'lab': open('laboratory'); break
      default: print('Unknown command. Type help for the full index.')
    }
  }

  return (
    <div className="shell font-mono">
      <div className="dialog-heading"><Terminal size={24} aria-hidden="true" /><DialogTitle>ARORA OS</DialogTitle></div>
      <DialogDescription>Type a command or select one below. Esc closes the terminal.</DialogDescription>
      <div className="terminal-history" ref={transcript} role="log" data-lenis-prevent>
        {lines.map(({ name, result }, i) => (
          <div key={i}>
            <strong>{'> '}{name}</strong>
            {name === 'github' ? <a href={profile.github} rel="noopener noreferrer" target="_blank">{result} <ArrowUpRight size={15} aria-hidden="true" /></a> : <p>{result}</p>}
          </div>
        ))}
      </div>
      <Command shouldFilter={false} loop label="ARORA OS commands" onKeyDownCapture={(event) => {
        if (event.key !== 'Enter') return
        if (event.nativeEvent.isComposing || event.keyCode === 229) return event.stopPropagation()
        if (search && (Object.hasOwn(commands, search) || !matches.length)) {
          event.preventDefault()
          event.stopPropagation()
          run(search)
        }
      }}>
        <CommandInput ref={input} value={query} maxLength={64} autoCapitalize="off" autoComplete="off" spellCheck={false}
          autoCorrect="off" onValueChange={setQuery} placeholder="Enter command…" aria-label="Enter command" />
        <CommandList data-lenis-prevent>
          <CommandGroup>
            {matches.map((key) => (
              <CommandItem key={key} value={key} onSelect={() => run(key)}>
                <strong>{key}</strong><span>{commands[key]}</span><CornerDownLeft aria-hidden="true" />
              </CommandItem>
            ))}
            {!matches.length && <CommandItem value={search} onSelect={() => run(search)}>Unknown command. Press Enter for guidance.</CommandItem>}
          </CommandGroup>
        </CommandList>
      </Command>
      <div className="terminal-footer"><span>Mode · {abyss ? 'The Abyss' : 'Imperial'}</span><span>Ctrl / Cmd + K</span></div>
    </div>
  )
}
