import { ArrowUpRight } from 'lucide-react'
import { getProfile } from '@/data/portfolio'
import { displayName } from '@/lib/seo'
import './reading.css'

export default async function PortfolioLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile()
  return (
    <div className="reading">
      <a href="#content" className="skip-link">Skip to main content</a>
      <header className="reading-bar">
        <a className="brand font-serif" href="/" aria-label="Arora home">
          <span className="brand-mark" aria-hidden="true" /><span>Arora</span>
        </a>
        <nav className="micro" aria-label="Portfolio">
          <a href="/career">Career</a>
          <a href="/projects">Projects</a>
          <a href="/#portal">Contact</a>
        </nav>
      </header>
      <main id="content">{children}</main>
      <footer className="reading-bar">
        <a href="/" className="font-serif">{displayName(profile)}</a>
        <nav className="micro" aria-label="Professional links">
          <a href={profile.github}>GitHub <ArrowUpRight aria-hidden="true" size={15} /></a>
          <a href={profile.linkedin}>LinkedIn <ArrowUpRight aria-hidden="true" size={15} /></a>
        </nav>
      </footer>
    </div>
  )
}
