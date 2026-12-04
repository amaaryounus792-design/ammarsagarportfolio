import { Github, Linkedin, Mail } from 'lucide-react'
import { profile } from '../data/portfolio.js'

const quickLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' }
]

export default function Footer({profile: profileData, settings, socialLinks=[],navigation=[]}) {
  const p=profileData||profile
  const links=navigation.filter(n=>n.visible).sort((a,b)=>(a.display_order||0)-(b.display_order||0)).map(n=>({id:n.destination?.replace('#',''),label:n.label}))
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  return (
    <footer className="relative border-t border-white/5 mt-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-14 grid gap-10 md:grid-cols-3">
        <div>
          <div className="font-display text-2xl font-bold">
            <span className="gradient-text">AS.</span> {p.name||'Ammar Sagar'}
          </div>
          <div className="mt-1 text-sm text-muted">{p.title||'Aspiring Software Engineer'}</div>
          <p className="mt-4 text-sm text-muted max-w-sm leading-relaxed">
            Building skills, exploring technologies, and creating innovative digital solutions.
          </p>
        </div>

        <div>
          <div className="text-sm font-semibold">Quick Links</div>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {(links.length?links:quickLinks).map((l) => (
              <li key={l.id}>
                <button
                  onClick={() => scrollTo(l.id)}
                  className="text-muted hover:text-ink transition"
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-sm font-semibold">Connect</div>
          <div className="mt-4 flex items-center gap-3">
            {(socialLinks.find(s=>s.platform?.toLower?.().includes('github')&&s.visible)?.url||profile.socials.github) && (
              <a
                href={socialLinks.find(s=>s.platform?.toLower?.().includes('github')&&s.visible)?.url||profile.socials.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted hover:text-ink hover:bg-white/10 transition"
              >
                <Github size={18} />
              </a>
            )}
            {(socialLinks.find(s=>s.platform?.toLower?.().includes('linkedin')&&s.visible)?.url||profile.socials.linkedin) && (
              <a
                href={socialLinks.find(s=>s.platform?.toLower?.().includes('linkedin')&&s.visible)?.url||profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted hover:text-ink hover:bg-white/10 transition"
              >
                <Linkedin size={18} />
              </a>
            )}
            <a
              href={profile.socials.email}
              aria-label="Email"
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted hover:text-ink hover:bg-white/10 transition"
            >
              <Mail size={18} />
            </a>
          </div>
          <a
            href={`mailto:${settings?.contact_email||p.email||profile.email}`}
            className="mt-4 inline-block text-sm text-accent hover:underline"
          >
            {settings?.contact_email||p.email||profile.email}
          </a>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-6 text-xs text-muted text-center">
          © {new Date().getFullYear()} {settings?.copyright||'Ammar Sagar. All Rights Reserved.'}
        </div>
      </div>
    </footer>
  )
}