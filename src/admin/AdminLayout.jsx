import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, UserRound, Home, PanelTop, Info, Wrench, Briefcase, FolderKanban, Award, GraduationCap, Trophy, Target, Mail, Images, Navigation, Palette, Share2, FileText, Search, Settings, ShieldCheck, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { getDatabase } from '../lib/database.js'

const items = [
  ['Dashboard','dashboard',LayoutDashboard],['Profile','profile',UserRound],['Hero Section','hero',Home],['Website Sections','sections',PanelTop],
  ['About Me','about',Info],['Skills','skills',Wrench],['Skill Categories','skill-categories',Wrench],['Experience','experience',Briefcase],['Projects','projects',FolderKanban],
  ['Certificates','certificates',Award],['Education','education',GraduationCap],['Achievements','achievements',Trophy],['Career Goals','goals',Target],
  ['Contact Messages','contact',Mail],['Media Library','media',Images],['Navigation','navigation',Navigation],['Theme','theme',Palette],
  ['Social Links','social-links',Share2],['CV Manager','cv',FileText],['SEO Settings','seo',Search],['Website Settings','settings',Settings],
  ['Admin Account','account',ShieldCheck]
]

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  async function logout() {
    await getDatabase().auth.signOut()
    navigate('/admin1212')
  }
  return (
    <div className="min-h-screen bg-[#07130C] text-[#F7FFF9]">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/[0.07] bg-[#09170F] transition-transform lg:translate-x-0 ${open?'translate-x-0':'-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/[0.07]">
          <div><div className="font-bold tracking-tight">AMMAR SAGAR</div><div className="text-[10px] text-emerald-300/70 tracking-[0.22em]">ADMIN CONTROL PANEL</div></div>
          <button className="lg:hidden" onClick={()=>setOpen(false)}><X size={18}/></button>
        </div>
        <nav className="h-[calc(100vh-64px)] overflow-y-auto px-3 py-4">
          {items.map(([label,path,Icon])=>(
            <NavLink key={path} to={`/admin1212/${path}`} onClick={()=>setOpen(false)}
              className={({isActive})=>`mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive?'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20':'text-white/60 hover:bg-white/5 hover:text-white'}`}>
              <Icon size={17}/><span>{label}</span>
            </NavLink>
          ))}
          <button onClick={logout} className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-300 hover:bg-red-500/10"><LogOut size={17}/>Logout</button>
        </nav>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.07] bg-[#07130C]/90 backdrop-blur-xl px-5 flex items-center">
          <button className="lg:hidden mr-3" onClick={()=>setOpen(true)}><Menu size={20}/></button>
          <span className="text-sm text-white/50">Admin workspace</span>
        </header>
        <main className="p-5 sm:p-8"><Outlet/></main>
      </div>
    </div>
  )
}
