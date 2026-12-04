import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, CheckCircle2, FileEdit, Wrench, Award, PanelTop, Briefcase, GraduationCap, Trophy, Mail, Images, Plus, Search } from 'lucide-react'
import { getDatabase } from '../../lib/database.js'

export default function Dashboard(){
  const [counts,setCounts]=useState({})
  const [logs,setLogs]=useState([])
  const [messages,setMessages]=useState([])
  useEffect(()=>{
    const database=getDatabase()
    const tables=['projects','skills','certificates','website_sections','experience','education','achievements','media_assets','contact_messages']
    Promise.all(tables.map(async table=>{
      const {count}=await database.from(table).select('*',{count:'exact',head:true})
      return [table,count||0]
    })).then(async entries=>{
      const c=Object.fromEntries(entries)
      const {count:published}=await database.from('projects').select('*',{count:'exact',head:true}).eq('published',true)
      const {count:draft}=await database.from('projects').select('*',{count:'exact',head:true}).eq('published',false)
      const {count:unread}=await database.from('contact_messages').select('*',{count:'exact',head:true}).eq('read',false)
      setCounts({...c,publishedProjects:published||0,draftProjects:draft||0,unreadMessages:unread||0})
      const [l,m]=await Promise.all([
        database.from('admin_activity_logs').select('*').order('created_at',{ascending:false}).limit(6),
        database.from('contact_messages').select('*').order('created_at',{ascending:false}).limit(5)
      ])
      setLogs(l.data||[]);setMessages(m.data||[])
    })
  },[])
  const cards=[
    ['Total Projects',counts.projects,FolderKanban],['Published',counts.publishedProjects,CheckCircle2],['Draft Projects',counts.draftProjects,FileEdit],
    ['Skills',counts.skills,Wrench],['Certificates',counts.certificates,Award],['Sections',counts.website_sections,PanelTop],
    ['Experience',counts.experience,Briefcase],['Education',counts.education,GraduationCap],['Achievements',counts.achievements,Trophy],
    ['Unread Messages',counts.unreadMessages,Mail],['Media Files',counts.media_assets,Images]
  ]
  return <div>
    <div className="mb-7 flex items-end justify-between"><div><div className="text-2xl font-bold">Dashboard overview</div><div className="mt-1 text-sm text-white/50">Live database statistics and recent activity.</div></div><div className="hidden sm:flex gap-2"><Link to="/admin1212/projects" className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-[#07130C]"><Plus size={16}/>New project</Link><Link to="/admin1212/media" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10"><Search size={16}/></Link></div></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label,value,Icon])=>{const I=Icon;return <div key={label} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex justify-between"><div className="text-sm text-white/50">{label}</div><I size={18} className="text-emerald-300"/></div><div className="mt-4 text-3xl font-bold">{value??'—'}</div></div>})}</div>
    <div className="mt-6 grid gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><h2 className="font-semibold">Recent activity</h2><div className="mt-4 grid gap-3">{logs.length?logs.map(l=><div key={l.id} className="border-b border-white/5 pb-3 last:border-0"><div className="text-sm">{l.action}</div><div className="mt-1 text-xs text-white/40">{l.affected_content||'Portfolio content'} · {new Date(l.created_at).toLocaleString()}</div></div>):<div className="text-sm text-white/40">No admin activity yet.</div>}</div></section>
      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><h2 className="font-semibold">Recent contact messages</h2><div className="mt-4 grid gap-3">{messages.length?messages.map(m=><div key={m.id} className="border-b border-white/5 pb-3 last:border-0"><div className="flex justify-between gap-3"><div className="truncate text-sm">{m.subject||'No subject'} · {m.sender_name||m.sender_email||'Visitor'}</div>{!m.read&&<span className="rounded-full bg-emerald-400/10 px-2 text-xs text-emerald-300">Unread</span>}</div><div className="mt-1 truncate text-xs text-white/40">{m.message}</div></div>):<div className="text-sm text-white/40">No contact messages yet.</div>}</div></section>
    </div>
  </div>
}
