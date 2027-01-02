'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { ArrowUpRight, CornerDownLeft, Terminal } from 'lucide-react'
import type { Profile } from '@/data/portfolio'
import type { Destination } from '@/data/realms'
import { useRealm } from '@/components/realm-provider'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Capsule, Poster } from '@/components/sections/media-art'
import { searchActivity, type ActivityData } from '@/lib/activity-search'

const commands = {
  procare: 'Company contributions', steam: 'Steam library and status',
  replay: 'Steam Replay by year', youtube: 'Featured videos and uploads',
  help: 'List commands', whoami: 'Read the architect’s profile', skills: 'Explore the Arsenal',
  experience: 'Read the Chronicle', projects: 'Browse the Creations', achievements: 'Visit the Monument',
  gamer: 'Steam status and player profile', games: 'Search titles by hours played',
  throne: 'Return to the Throne', mind: 'Read the manifesto',
  github: 'Open GitHub profile', repos: 'Search public repositories', contact: 'Go to the Portal', clear: 'Clear the terminal',
  theme: 'Switch visual mode', awaken: 'Invoke the alternative realm', lab: 'Enter the Laboratory',
}
const destinations = {
  throne: 'throne', skills: 'arsenal', experience: 'chronicle', projects: 'creations',
  achievements: 'monument', procare: 'procare', gamer: 'gamer', mind: 'mind',
  steam: 'game-records', games: 'game-records', replay: 'steam-replay', youtube: 'youtube', contact: 'portal',
} as const satisfies Partial<Record<keyof typeof commands, Destination>>
const names = Object.keys(commands) as (keyof typeof commands)[]

export function AroraOS({ profile, input, games, replays }: {
  profile: Profile; input: RefObject<HTMLInputElement | null>
} & ActivityData) {
  const { go, open, abyss, transform, cue } = useRealm()
  const [query, setQuery] = useState('')
  const [lines, setLines] = useState<{ name: string; result: string }[]>([])
  const transcript = useRef<HTMLDivElement>(null)
  const search = query.trim().toLowerCase()
  const matches = names.filter(word => word.startsWith(search))
    .concat(names.filter(word => !word.startsWith(search) && commands[word].toLowerCase().includes(search)))
  const results = searchActivity(query, profile.youtube, { games, replays })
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
      case 'help': print(names.join('  /  ') + '\nTry “steam Warframe”, “replay ' + replays[0].year + '” or “youtube PlasticDash”.'); break
      case 'whoami': print(`${profile.title} — ${profile.alias}\n${profile.leadership}\n${profile.bio}`); break
      case 'repos': open('repositories'); break
      case 'github':
        print(profile.github)
        window.open(profile.github, '_blank', 'noopener,noreferrer')
        break
      case 'theme': transform(!abyss); break
      case 'awaken': transform(true); break
      case 'lab': open('laboratory'); break
      default: print('No matches. Try a shorter title or type help for examples.')
    }
  }

  return (
    <div className="shell font-mono">
      <div className="dialog-heading"><Terminal size={24} aria-hidden="true" /><DialogTitle>ARORA OS</DialogTitle></div>
      <DialogDescription>Find a command, Steam title, Replay year or YouTube video. Esc closes the terminal.</DialogDescription>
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
      }}>
        <CommandInput ref={input} value={query} maxLength={320} autoCapitalize="off" autoComplete="off" spellCheck={false}
          autoCorrect="off" onValueChange={setQuery} placeholder="Command or title…" aria-label="Enter command" />
        <CommandList data-lenis-prevent>
          <CommandGroup>
            {matches.map((key) => (
              <CommandItem key={key} value={key} onSelect={() => run(key)}>
                <strong>{key}</strong><span>{commands[key]}</span><CornerDownLeft aria-hidden="true" />
              </CommandItem>
            ))}
            {results.map(({ key, target, title, detail }) => (
              <CommandItem className="command-result" key={key} value={key} onSelect={() => go(target)}>
                {target.id === 'game-records' ? <Capsule id={target.appId} /> : target.id === 'youtube'
                  ? <span className="reel-thumb"><Poster id={target.videoId} /></span>
                  : <span className="command-year font-serif" aria-hidden="true">{target.year}</span>}
                <span><strong>{title}</strong><small>{detail}</small></span><CornerDownLeft aria-hidden="true" />
              </CommandItem>
            ))}
            {!matches.length && !results.length && <CommandItem className="command-missing" value="help" onSelect={() => run('help')}>
              No matches. Press Enter for search tips.
            </CommandItem>}
          </CommandGroup>
        </CommandList>
      </Command>
      <div className="terminal-footer"><span>Mode · {abyss ? 'The Abyss' : 'Imperial'}</span><span>Ctrl / Cmd + K</span></div>
    </div>
  )
}
