import Navbar from '../components/Navbar.jsx'
import Hero from '../components/Hero.jsx'
import About from '../components/About.jsx'
import Skills from '../components/Skills.jsx'
import Footer from '../components/Footer.jsx'
import DynamicPublicSections from '../components/DynamicPublicSections.jsx'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import { useEffect } from 'react'

export default function Home() {
  const { data } = usePortfolioData()
  const profileRow = data.profile?.[0]
  const hero = data.hero_settings?.[0]
  const about = data.about_settings?.[0]
  const theme = data.theme_settings?.[0]
  const seo = data.seo_settings?.[0]
  const settings = data.website_settings?.[0]
  const cv = data.cvs?.find((item) => item.active) || data.cvs?.[0]

  useEffect(() => {
    if (!theme) return
    const root = document.documentElement
    root.classList.toggle('light', theme.mode === 'light')
    if (theme.primary_background) root.style.setProperty('--bg', theme.primary_background.replace('#','').match(/.{2}/g)?.map(v=>parseInt(v,16)).join(' ') || '')
    if (theme.secondary_background) root.style.setProperty('--bg-2', theme.secondary_background.replace('#','').match(/.{2}/g)?.map(v=>parseInt(v,16)).join(' ') || '')
    if (theme.card_background) root.style.setProperty('--card', theme.card_background.replace('#','').match(/.{2}/g)?.map(v=>parseInt(v,16)).join(' ') || '')
  }, [theme])

  useEffect(() => {
    if (seo?.title) document.title = seo.title
    if (seo?.description) {
      let meta = document.querySelector('meta[name="description"]')
      if (!meta) { meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta)}
      meta.content = seo.description
    }
  }, [seo])

  return (
    <div className="relative min-h-screen bg-bg text-ink">
      <Navbar profile={profileRow} hero={hero} navigation={data.navigation_items} cv={cv} />
      <main>
        <Hero profile={profileRow} hero={hero} socialLinks={data.social_links} cv={cv} />
        <About profile={profileRow} about={about} />
        <Skills categories={data.skill_categories} skills={data.skills} />
        <DynamicPublicSections data={data} />
      </main>
      <Footer profile={profileRow} settings={settings} socialLinks={data.social_links} navigation={data.navigation_items} />
    </div>
  )
}