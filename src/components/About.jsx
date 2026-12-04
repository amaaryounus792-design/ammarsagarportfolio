import Reveal from './ui/Reveal.jsx'
import SectionHeading from './SectionHeading.jsx'
import { profile, interests } from '../data/portfolio.js'
import { Sparkles, Target, GraduationCap, Star } from 'lucide-react'

const facts = [
  { icon: GraduationCap, label: 'Degree', value: 'BS Computer Science' },
  { icon: Sparkles, label: 'Semester', value: '4th Semester' },
  { icon: Star, label: 'CGPA', value: '3.12' },
  { icon: Target, label: 'Location', value: profile.location }
]

export default function About({profile: profileData, about}) {
  const p=profileData||profile
  const titles=(about?.paragraphs?.length?about.paragraphs:[p.biography||profile.about])
  const interestList=(about?.interests?.length?about.interests:interests)
  const factList=[
    {icon:GraduationCap,label:'Degree',value:'BS Computer Science'},
    {icon:Sparkles,label:'Semester',value:'4th Semester'},
    {icon:Star,label:'CGPA',value:'3.12'},
    {icon:Target,label:'Location',value:p.location||profile.location}
  ]
  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="About Me"
            title={about?.section_title||"Get To Know Me"}
            subtitle={about?.subtitle||"A quick look at who I am, what I'm learning, and where I'm heading."}
          />
        </Reveal>

        <div className="mt-14 grid lg:grid-cols-5 gap-8">
          {/* Intro / Background */}
          <Reveal className="lg:col-span-3" delay={0.05}>
            <div className="glass rounded-3xl p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold">My Story</h3>
              <p className="mt-4 text-muted leading-relaxed whitespace-pre-line">{titles.join('\n\n')}</p>

              <h4 className="mt-8 font-display text-lg font-semibold">My Background</h4>
              <ul className="mt-3 grid sm:grid-cols-2 gap-2 text-sm text-muted">
                <li>• Currently studying BS Computer Science</li>
                <li>• 4th-semester student</li>
                <li>• The University of Lahore</li>
                <li>• KIPS School (Matriculation)</li>
                <li>• Punjab Group of Colleges (Intermediate)</li>
                <li>• Focused on software &amp; Salesforce</li>
              </ul>
            </div>
          </Reveal>

          {/* Facts */}
          <Reveal className="lg:col-span-2" delay={0.1}>
            <div className="grid grid-cols-2 gap-4 h-full">
              {factList.map((f) => (
                <div key={f.label} className="glass rounded-2xl p-4 flex flex-col justify-between">
                  <f.icon size={18} className="text-accent" />
                  <div>
                    <div className="mt-6 text-xs uppercase tracking-wider text-muted">{f.label}</div>
                    <div className="mt-1 font-display font-semibold text-sm">{f.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Interests */}
        <Reveal className="mt-14" delay={0.05}>
          <h3 className="font-display text-xl font-semibold text-center">My Interests</h3>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {interestList.map((i) => (
              <div
                key={i}
                className="glass rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-glow"
              >
                <Sparkles size={16} className="text-primary" />
                <p className="mt-3 font-medium">{i}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Career goal callout */}
        <Reveal className="mt-14" delay={0.05}>
          <div className="rounded-3xl p-[1px] bg-gradient-to-r from-primary/60 via-accent/60 to-primary/60">
            <div className="rounded-3xl bg-bg-2 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Target className="text-accent" size={18} />
                <span className="text-xs uppercase tracking-widest text-muted">Career Goal</span>
              </div>
              <p className="mt-3 text-lg font-medium leading-relaxed">{about?.career_goals||p.career_goals||profile.careerGoal}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}