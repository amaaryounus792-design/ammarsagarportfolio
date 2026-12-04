import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Github, Linkedin, Mail, Download, ArrowDownRight, Sparkles } from 'lucide-react'
import GlowButton from './ui/GlowButton.jsx'
import { profile } from '../data/portfolio.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

function useTypewriter(words, speed = 70, pause = 1400) {
  const reduced = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (reduced) {
      setText(words[0])
      return
    }
    const word = words[index % words.length]
    let timeout

    if (!deleting && text === word) {
      timeout = setTimeout(() => setDeleting(true), pause)
    } else if (deleting && text === '') {
      setDeleting(false)
      setIndex((i) => (i + 1) % words.length)
    } else {
      timeout = setTimeout(
        () => {
          setText((t) =>
            deleting ? word.slice(0, t.length - 1) : word.slice(0, t.length + 1)
          )
        },
        deleting ? speed / 2 : speed
      )
    }
    return () => clearTimeout(timeout)
  }, [text, deleting, index, words, speed, pause, reduced])

  return text
}

export default function Hero({ profile: profileData, hero, socialLinks = [], cv }) {
  const p = profileData || profile
  const roles = hero?.typing_texts?.length ? hero.typing_texts : profile.roles
  const typed = useTypewriter(roles)
  const reduced = useReducedMotion()

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="home" className="relative min-h-screen flex items-center pt-24 pb-20 overflow-hidden">
      {/* Background glows */}
      <div className="pointer-events-none absolute inset-0 bg-grid-fade" />
      <div className="pointer-events-none absolute -top-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-primary/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 -right-32 h-[28rem] w-[28rem] rounded-full bg-accent/15 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 w-full grid lg:grid-cols-2 gap-14 items-center">
        {/* LEFT */}
        <div>
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted"
          >
            <Sparkles size={14} className="text-accent" />
            HELLO, I'M
          </motion.div>

          <motion.h1
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="mt-5 font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.02]"
          >
            {(hero?.main_heading || p.name || 'Ammar Sagar').split(' ').map((word, i, words) =>
              i === words.length - 1 ? <span key={word} className="gradient-text"> {word}</span> : <span key={`${word}-${i}`}>{word} </span>
            )}
          </motion.h1>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="mt-3 text-lg sm:text-xl text-ink/90 font-medium"
          >
            {hero?.professional_title || p.title || profile.title}
          </motion.p>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-2 font-mono text-sm sm:text-base text-accent min-h-[1.5rem]"
            aria-live="polite"
          >
            {typed}
            <span className="ml-0.5 inline-block w-[1ch] animate-pulse">|</span>
          </motion.p>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-6 max-w-xl text-muted leading-relaxed"
          >
            {hero?.introduction || p.introduction || p.intro || profile.intro}
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <GlowButton as={cv?.enabled === false ? 'button' : 'a'} href={cv?.url || (cv ? undefined : profile.cvUrl)} download={Boolean(cv?.url || profile.cvUrl)}>
              <Download size={16} /> {cv?.download_text || 'Download My CV'}
            </GlowButton>
            <GlowButton variant="ghost" onClick={() => scrollTo('skills')}>
              Explore My Skills <ArrowDownRight size={16} />
            </GlowButton>
          </motion.div>

          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-8 flex items-center gap-3"
          >
            {(socialLinks.find(s=>s.platform?.toLower?.().includes('github')&&s.visible)?.url || profile.socials.github) && (
              <a
                href={socialLinks.find(s=>s.platform?.toLower?.().includes('github')&&s.visible)?.url || profile.socials.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted hover:text-ink hover:bg-white/10 transition"
              >
                <Github size={18} />
              </a>
            )}
            {(socialLinks.find(s=>s.platform?.toLower?.().includes('linkedin')&&s.visible)?.url || profile.socials.linkedin) && (
              <a
                href={socialLinks.find(s=>s.platform?.toLower?.().includes('linkedin')&&s.visible)?.url || profile.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted hover:text-ink hover:bg-white/10 transition"
              >
                <Linkedin size={18} />
              </a>
            )}
            <a
              href={socialLinks.find(s=>s.platform?.toLower?.().includes('email')&&s.visible)?.url || profile.socials.email}
              aria-label="Email"
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted hover:text-ink hover:bg-white/10 transition"
            >
              <Mail size={18} />
            </a>
            {(!profile.socials.github || !profile.socials.linkedin) && (
              <span className="text-xs text-muted/70">
                Add your GitHub / LinkedIn URLs in <code>src/data/portfolio.js</code>
              </span>
            )}
          </motion.div>
        </div>

        {/* RIGHT */}
        <div className="relative flex justify-center lg:justify-end">
          <div className="relative">
            {/* outer rotating ring */}
            {!reduced && (
              <div
                aria-hidden
                className="absolute -inset-6 rounded-full border border-dashed border-white/10 animate-spin-slow"
              />
            )}
            <div className="relative h-64 w-64 sm:h-80 sm:w-80 md:h-96 md:w-96 rounded-full p-[2px] bg-gradient-to-br from-primary via-accent to-primary shadow-glow">
              <div className="h-full w-full rounded-full bg-bg-2 overflow-hidden">
                {(hero?.profile_picture || p.profile_picture || profile.avatarUrl) ? (
                  <img
                    src={hero?.profile_picture || p.profile_picture || profile.avatarUrl}
                    alt={p.name || 'Ammar Sagar'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full grid place-items-center bg-gradient-to-br from-bg-2 to-card">
                    <div className="text-center">
                      <div className="font-display text-6xl font-bold gradient-text">AS</div>
                      <div className="mt-2 text-xs text-muted">Profile photo placeholder</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Floating tech chips */}
            {!reduced && (
              <>
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -left-6 top-6 rounded-xl glass px-3 py-2 text-xs font-medium shadow-lg"
                >
                  ⚡ Apex
                </motion.div>
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -right-4 top-24 rounded-xl glass px-3 py-2 text-xs font-medium shadow-lg"
                >
                  ⚛ React
                </motion.div>
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute left-2 bottom-4 rounded-xl glass px-3 py-2 text-xs font-medium shadow-lg"
                >
                  ☁ Salesforce
                </motion.div>
              </>
            )}

            {/* Status card */}
            <div className="mt-6 flex justify-center lg:justify-end">
              <div className="relative inline-flex items-center gap-3 rounded-2xl glass px-4 py-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-pulse-ring" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-400" />
                </span>
                <span className="text-sm font-medium">{hero?.availability_status || 'Open to Learning & Opportunities'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <button
        onClick={() => scrollTo('about')}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-muted hover:text-ink transition"
        aria-label="Scroll to About section"
      >
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] uppercase tracking-[0.25em]">Scroll</span>
          <motion.span
            animate={reduced ? {} : { y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="block h-6 w-[1px] bg-gradient-to-b from-primary to-accent"
          />
        </div>
      </button>
    </section>
  )
}