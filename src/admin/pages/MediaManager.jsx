import { useEffect, useRef, useState } from 'react'
import { Upload, Search, Trash2, Copy, Image as ImageIcon, FileText } from 'lucide-react'
import { getDatabase } from '../../lib/database.js'

export default function MediaManager(){
 const database=getDatabase(),input=useRef(null)
 const [rows,setRows]=useState([]),[search,setSearch]=useState(''),[busy,setBusy]=useState(false)
 async function load(){const {data}=await database.from('media_assets').select('*').order('created_at',{ascending:false});setRows(data||[])}
 useEffect(()=>{load()},[])
 async function upload(e){
  const files=Array.from(e.target.files||[]);if(!files.length)return
  setBusy(true)
  for(const file of files){
   const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'-')
   const path=`${crypto.randomUUID()}-${safe}`
   const {error}=await database.storage.from('portfolio-media').upload(path,file,{cacheControl:'3600',upsert:false})
   if(error){alert(error.message);continue}
   const {data}=database.storage.from('portfolio-media').getPublicUrl(path)
   await database.from('media_assets').insert({name:file.name,bucket:'portfolio-media',path,public_url:data.publicUrl,mime_type:file.type,size_bytes:file.size})
  }
  await database.from('admin_activity_logs').insert({action:'Media uploaded',affected_content:`${files.length} file(s)`,details:{}})
  setBusy(false);e.target.value='';load()
 }
 async function remove(row){
  if(!window.confirm(`Delete "${row.name}"? This may break content that references it.`))return
  await database.storage.from(row.bucket).remove([row.path])
  await database.from('media_assets').delete().eq('id',row.id)
  await database.from('admin_activity_logs').insert({action:'Media deleted',affected_content:row.name,details:{}})
  load()
 }
 const list=rows.filter(r=>`${r.name} ${r.mime_type}`.toLowerCase().includes(search.toLowerCase()))
 return <div> <div className="mb-6 flex items-end justify-between"><div><div className="text-2xl font-bold">Media library</div><div className="mt-1 text-sm text-white/50">Files are stored on the PostgreSQL API server.</div></div><input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf" onChange={upload} className="hidden"/><button disabled={busy} onClick={()=>input.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-[#07130C]"><Upload size={16}/>{busy?'Uploading...':'Upload files'}</button></div>
 <div className="mb-4 flex h-11 max-w-md items-center rounded-xl border border-white/10 bg-white/[0.03] px-3"><Search size={16} className="text-white/40"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search files..." className="h-full w-full bg-transparent px-3 text-sm outline-none"/></div>
 <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map(r=><article key={r.id} className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="grid h-40 place-items-center bg-black/20">{r.mime_type?.startsWith('image/')?<img src={r.public_url} alt="" className="h-full w-full object-cover"/>:r.mime_type==='application/pdf'?<FileText size={44} className="text-red-300"/>:<ImageIcon size={44} className="text-white/30"/>}</div><div className="p-4"><div className="truncate font-semibold">{r.name}</div><div className="mt-1 text-xs text-white/40">{r.mime_type||'Unknown'} · {r.size_bytes?`${Math.max(1,Math.round(r.size_bytes/1024))} KB`:''} · {new Date(r.created_at).toLocaleDateString()}</div><div className="mt-4 flex gap-2"><button onClick={()=>navigator.clipboard?.writeText(r.public_url)} className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 text-xs"><Copy size={14}/>Copy URL</button><button onClick={()=>remove(r)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-400/20 text-red-300"><Trash2 size={14}/></button></div></div></article>)}</div></div>
}
