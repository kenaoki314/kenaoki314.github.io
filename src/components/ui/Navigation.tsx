import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { focus, go, portfolio, system } from '../../hooks/useRoute'
import { star } from '../../data/celestialBodies'
import { profile } from '../../data/profile'

export function Navigation({ webgl, inScene }: { webgl: boolean; inScene: boolean }) {
  const [open, setOpen] = useState(false)
  const links = ['About', 'Experience', 'Projects', 'Resume', 'Contact']
  return (
    <header
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.stopPropagation()
          setOpen(false)
        }
      }}
    >
      <button
        className="brand"
        onClick={() => {
          setOpen(false)
          go(webgl ? '#/' : portfolio)
        }}
      >
        <img src="/orbit.svg" alt="" />
        <span>
          <b>{profile.name}</b>
          <small>{profile.discipline}</small>
        </span>
      </button>
      <button
        className="menu"
        aria-label="Navigation"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? 'open' : ''}>
        {!inScene && webgl && (
          <button
            onClick={() => {
              setOpen(false)
              go(system)
            }}
          >
            System
          </button>
        )}
        {links.map((name) =>
          name === 'Resume' && profile.resume ? (
            <a key={name} href={profile.resume}>
              Resume
            </a>
          ) : (
            <button
              key={name}
              onClick={() => {
                setOpen(false)
                const url =
                  name === 'About' && inScene ? focus(star.id) : portfolio + '/' + name.toLowerCase()
                if (location.hash === url) document.getElementById(name.toLowerCase())?.scrollIntoView()
                else go(url)
              }}
            >
              {name}
              {name === 'Contact' && <ArrowUpRight />}
            </button>
          ),
        )}
      </nav>
    </header>
  )
}
