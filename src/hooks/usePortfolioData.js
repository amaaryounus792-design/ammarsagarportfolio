import { useEffect, useState } from 'react'
import { getDatabase } from '../lib/database.js'

export function usePortfolioData() {
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      const database=getDatabase()
      const tables = [
        'profile','hero_settings','about_settings','website_sections',
        'skill_categories','skills','experience','projects','certificates','education',
        'achievements','career_goals','social_links','navigation_items','theme_settings',
        'cvs','seo_settings','website_settings'
      ]
      const result = {}
      await Promise.all(tables.map(async (table) => {
        const query = database.from(table).select('*')
        const { data: rows } = await query
        result[table] = rows || []
      }))
      if (active) {
        setData(result)
        setLoading(false)
      }
    }
    load()

    const refresh=()=>load()
    const timer=setInterval(refresh,30000)
    window.addEventListener('focus',refresh)

    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus',refresh)
    }
  }, [])

  return { data, loading }
}
