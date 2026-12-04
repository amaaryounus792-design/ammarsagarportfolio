import { Navigate, Route, Routes } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getDatabase } from '../lib/database.js'
import Login from './pages/Login.jsx'
import AdminLayout from './AdminLayout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import GenericManager from './pages/GenericManager.jsx'
import MediaManager from './pages/MediaManager.jsx'
import InboxManager from './pages/InboxManager.jsx'
import ThemeManager from './pages/ThemeManager.jsx'
import CvManager from './pages/CvManager.jsx'

function Protected({ children }) {
  const [state, setState] = useState({ loading: true, allowed: false })

  useEffect(() => {
    let alive = true

    async function check() {
      if (!alive) return
      const { data } = await getDatabase().auth.getSession()
      setState({ loading: false, allowed: Boolean(data?.session) })
    }

    check()
    return () => {
      alive = false
    }
  }, [])

  if (state.loading) return <div className="min-h-screen grid place-items-center bg-[#07130C] text-white">Loading secure session...</div>
  if (!state.allowed) return <Navigate to="/admin1212" replace />
  return children
}

export default function AdminApp() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<Protected><AdminLayout /></Protected>}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<GenericManager table="profile" singleton title="Profile" fields={[
          ['name','Full name'],['title','Professional title'],['email','Email'],['location','Location'],
          ['profile_picture','Profile picture URL'],['introduction','Introduction'],['biography','Biography'],
          ['career_goals','Career goals'],['professional_description','Professional description']
        ]} />} />
        <Route path="hero" element={<GenericManager table="hero_settings" singleton title="Hero section" fields={[
          ['main_heading','Main heading'],['subtitle','Subtitle'],['professional_title','Professional title'],
          ['typing_texts','Animated typing text (JSON array)'],['introduction','Introduction'],['profile_picture','Profile picture'],
          ['availability_status','Availability status'],['primary_button_text','Primary button text'],['primary_button_url','Primary button URL'],
          ['secondary_button_text','Secondary button text'],['secondary_button_url','Secondary button URL'],['background','Background']
        ]} />} />
        <Route path="about" element={<GenericManager table="about_settings" singleton title="About section" fields={[
          ['section_title','Section title'],['subtitle','Subtitle'],['paragraphs','Paragraphs (JSON array)'],['background','Background'],
          ['interests','Interests (JSON array)'],['journey','Professional journey'],['career_goals','Career goals'],
          ['images','Images (JSON array)'],['cards','Cards (JSON array)']
        ]} />} />
        <Route path="sections" element={<GenericManager table="website_sections" title="Website sections" fields={[
          ['title','Section title'],['key','Section key'],['subtitle','Subtitle'],['description','Description'],['section_type','Section type'],
          ['layout','Layout'],['background','Background'],['image','Section image'],['published','Published'],['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="skills" element={<GenericManager table="skills" title="Skills" fields={[
          ['name','Skill name'],['category_id','Category ID'],['description','Description'],['icon','Icon name'],
          ['proficiency_label','Proficiency label'],['proficiency_percent','Proficiency percent'],['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="skill-categories" element={<GenericManager table="skill_categories" title="Skill categories" fields={[
          ['title','Category title'],['description','Description'],['icon','Icon name'],['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="experience" element={<GenericManager table="experience" title="Experience" fields={[
          ['title','Job title'],['organization','Organization'],['duration','Duration'],['start_date','Start date'],['end_date','End date'],
          ['descriptions','Descriptions (JSON array)'],['responsibilities','Responsibilities (JSON array)'],['technologies','Technologies (JSON array)'],
          ['logo','Organization logo'],['published','Published'],['display_order','Display order']
        ]} />} />
        <Route path="projects" element={<GenericManager table="projects" title="Projects" fields={[
          ['title','Project title'],['short_description','Short description'],['full_description','Full description'],['category','Category'],
          ['thumbnail','Thumbnail URL'],['screenshots','Screenshots (JSON array)'],['technologies','Technologies (JSON array)'],
          ['github_url','GitHub URL'],['live_url','Live demo URL'],['start_date','Start date'],['status','Status'],
          ['featured','Featured'],['published','Published'],['display_order','Display order']
        ]} />} />
        <Route path="certificates" element={<GenericManager table="certificates" title="Certificates" fields={[
          ['name','Certificate name'],['issuer','Issuing organization'],['issue_date','Issue date'],['expiration_date','Expiration date'],
          ['credential_id','Credential ID'],['credential_url','Credential URL'],['image','Certificate image'],['pdf','Certificate PDF'],
          ['description','Description'],['category','Category'],['published','Published'],['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="education" element={<GenericManager table="education" title="Education" fields={[
          ['institution','Institution'],['qualification','Qualification'],['degree','Degree'],['semester','Semester'],['cgpa','CGPA'],
          ['start_date','Start date'],['end_date','End date'],['description','Description'],['logo','Institution logo'],
          ['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="achievements" element={<GenericManager table="achievements" title="Achievements" fields={[
          ['title','Title'],['number','Number'],['description','Description'],['icon','Icon'],['image','Image'],
          ['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="goals" element={<GenericManager table="career_goals" title="Career goals" fields={[
          ['title','Goal title'],['description','Description'],['target_date','Target date'],['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="contact" element={<InboxManager />} />
        <Route path="media" element={<MediaManager />} />
        <Route path="navigation" element={<GenericManager table="navigation_items" title="Navigation" fields={[
          ['label','Label'],['destination','Destination'],['section_id','Section ID'],['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="theme" element={<ThemeManager />} />
        <Route path="social-links" element={<GenericManager table="social_links" title="Social links" fields={[
          ['platform','Platform'],['url','URL'],['icon','Icon'],['label','Label'],['visible','Visible'],['display_order','Display order']
        ]} />} />
        <Route path="cv" element={<CvManager />} />
        <Route path="seo" element={<GenericManager table="seo_settings" singleton title="SEO settings" fields={[
          ['title','Website title'],['description','Meta description'],['keywords','Keywords'],['og_title','Open Graph title'],
          ['og_description','Open Graph description'],['og_image','Social preview image'],['favicon','Favicon'],['canonical_url','Canonical URL']
        ]} />} />
        <Route path="settings" element={<GenericManager table="website_settings" singleton title="Website settings" fields={[
          ['website_name','Website name'],['logo','Logo URL'],['footer_text','Footer text'],['contact_email','Contact email'],
          ['location','Location'],['copyright','Copyright'],['maintenance_mode','Maintenance mode'],['visible','Website visible']
        ]} />} />
        <Route path="account" element={<div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"><h1 className="text-xl font-bold">Admin account</h1><p className="mt-2 text-sm text-white/60">Admin credentials are stored as environment configuration on the server. Update `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` in the server environment, then restart the API.</p></div>} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  )
}
