import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Download, Moon, Sun } from 'lucide-react'
import { useActiveSection } from '../hooks/useActiveSection.js'
import { profile } from '../data/portfolio.js'

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' }
]

const IDS = NAV_ITEMS.map((n) => n.id)

export default function Navbar({ profile: profileData, navigation = [], cv } = {}) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('portfolio-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })
  const navItems = navigation.filter(n => n.visible).sort((a,b)=>(a.display_order||0)-(b.display_order||0)).map(n=>({id:n.destination?.replace('#','')||n.destination,label:n.label}))
  const NAV = navItems.length ? navItems : NAV_ITEMS
  const active = useActiveSection(NAV.map(n=>n.id))

  useEffect(() => {
    const isLight = theme === 'light'
    document.documentElement.classList.toggle('light', isLight)
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      isLight ? '#F6FAF7' : '#07130C'
    )
    localStorage.setItem('portfolio-theme', theme)
  }, [theme])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const go = (id) => {
    setOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-bg/80 backdrop-blur-xl border-b border-white/5'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <nav className="mx-auto max-w-7xl px-5 sm:px-8 h-16 flex items-center justify-between">
        <button
          onClick={() => go('home')}
          className="font-display text-xl font-bold tracking-tight"
          aria-label="Go to top"
        >
          <span className="gradient-text">AS.</span>
        </button>

        <ul className="hidden lg:flex items-center gap-1">
          {NAV.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => go(item.id)}
                className={`relative px-3 py-2 text-sm rounded-lg transition-colors ${
                  active === item.id ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
                {active === item.id && (
                  <motion.span
                    layoutId="active-pill"
                    className="absolute inset-0 -z-10 rounded-lg bg-white/5 ring-1 ring-white/10"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-ink transition hover:bg-white/10"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            <ThemeIcon size={18} />
          </button>

          <a
            href={cv?.enabled===false?undefined:(cv?.url||profile.cvUrl)}
            download
            className="hidden md:inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-white shadow-glow hover:shadow-glow-cyan transition-shadow"
          >
            <Download size={16} /> Download CV
          </a>

          <button
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-ink"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden border-t border-white/5 bg-bg/95 backdrop-blur-xl"
          >
            <ul className="px-5 py-4 grid gap-1">
              {NAV.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => go(item.id)}
                    className={`w-full text-left px-3 py-3 rounded-lg text-sm ${
                      active === item.id
                        ? 'bg-white/5 text-ink ring-1 ring-white/10'
                        : 'text-muted hover:text-ink hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li className="pt-2">
                <a
                  href={cv?.enabled===false?undefined:(cv?.url||profile.cvUrl)}
                  download
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-semibold text-white"
                >
                  <Download size={16} /> Download CV
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}