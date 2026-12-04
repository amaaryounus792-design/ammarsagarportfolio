import {
  Code2,
  Cloud,
  Zap,
  Layout,
  Server,
  Database,
  Wrench,
  Sparkles
} from 'lucide-react'
import Reveal from './ui/Reveal.jsx'
import SectionHeading from './SectionHeading.jsx'
import { skillCategories } from '../data/portfolio.js'

const icons = {
  Code2,
  Cloud,
  Zap,
  Layout,
  Server,
  Database,
  Wrench
}

function Icon({ name, ...rest }) {
  const Cmp = icons[name] || Sparkles
  return <Cmp {...rest} />
}

export default function Skills({categories: dbCategories, skills: dbSkills=[]}) {
  const categories = dbCategories?.length
    ? dbCategories.filter(c=>c.visible).sort((a,b)=>(a.display_order||0)-(b.display_order||0)).map(c=>({
        ...c,
        skills:(dbSkills||[]).filter(s=>s.category_id===c.id&&s.visible).sort((a,b)=>(a.display_order||0)-(b.display_order||0)).map(s=>s.name)
      }))
    : skillCategories
  return (
    <section id="skills" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Skills"
            title="Technical Skills & Expertise"
            subtitle="Technologies and tools I work with and continuously improve."
          />
        </Reveal>

        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {skillCategories.map((cat, i) => (
            <Reveal key={cat.title} delay={0.03 * i}>
              <div className="group glass rounded-2xl p-6 h-full transition hover:-translate-y-1 hover:shadow-glow">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-accent ring-1 ring-primary/30">
                    <Icon name={cat.icon} size={18} />
                  </span>
                  <h3 className="font-display font-semibold">{cat.title}</h3>
                </div>
                <p className="mt-3 text-sm text-muted">{cat.description}</p>

                {cat.skills.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {cat.skills.map((s) => (
                      <li
                        key={s}
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-ink/90"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-muted/70 italic">
                    Editable area — will be populated from the admin dashboard.
                  </p>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}