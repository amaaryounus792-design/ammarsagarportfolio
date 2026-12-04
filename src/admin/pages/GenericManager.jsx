import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Save, Copy, Search, GripVertical } from 'lucide-react'
import { getDatabase } from '../../lib/database.js'

export default function GenericManager({table,title,fields,singleton=false}) {
  const [rows,setRows]=useState([])
  const [editing,setEditing]=useState(null)
  const [search,setSearch]=useState('')
  const [busy,setBusy]=useState(false)
  const database=getDatabase()

  async function load(){
    let query=database.from(table).select('*')
    if(!singleton)query=query.order('display_order',{ascending:true}).order('created_at',{ascending:false})
    const {data,error}=await query
    if(!error)setRows(data||[])
  }
  useEffect(()=>{load()},[table])
  useEffect(()=>{
    if(singleton && rows.length===1 && !editing) setEditing(rows[0])
  },[singleton,rows,editing])

  function empty(){const obj={};fields.forEach(([key])=>{obj[key]=key==='published'||key==='featured'||key==='maintenance_mode'?false:['visible','enabled','active'].includes(key)?true:key==='status'?'draft':''});return obj}
  async function save(e){
    e.preventDefault()
    setBusy(true)
    const payload={...editing}
    fields.forEach(([key])=>{
      if(typeof payload[key]=='string'){
          if(/_texts$/.test(key)||/(paragraphs|interests|images|cards|screenshots|technologies|descriptions|responsibilities|arrays)$/i.test(key)){
          try{payload[key]=payload[key]?JSON.parse(payload[key]):[]}catch{payload[key]=payload[key].split('\n').filter(Boolean)}
        }
      }
        if(['proficiency_percent','display_order'].includes(key)&&payload[key]!==''){payload[key]=Number(payload[key])}
        if((key.includes('date')||key.endsWith('_id'))&&payload[key]==='')payload[key]=null
    })
    delete payload.id
    delete payload.created_at
    delete payload.updated_at
    let result
    if(editing.id) result=await database.from(table).update(payload).eq('id',editing.id)
    else if(singleton) result=await database.from(table).upsert({id:1,...payload})
    else result=await database.from(table).insert(payload)
    setBusy(false)
    if(!result.error){
      await database.from('admin_activity_logs').insert({action:editing.id?'Content updated':'Content created',affected_content:`${title}: ${payload.title||payload.name||payload.email||payload.website_name||''}`,details:{table}})
      setEditing(null);load()
    }else alert(result.error.message)
  }
  async function remove(row){
    if(!window.confirm(`Delete ${title.toLowerCase()} item? This action cannot be undone.`))return
    const {error}=await database.from(table).delete().eq('id',row.id)
    if(!error){
      await database.from('admin_activity_logs').insert({action:'Content deleted',affected_content:`${title}: ${row.title||row.name||row.email||''}`,details:{table}})
      load()
    }else alert(error.message)
  }
  async function duplicate(row){
    if(!window.confirm('Duplicate this item?'))return
    const copy={...row};delete copy.id;delete copy.created_at;delete copy.updated_at
    if(copy.title)copy.title=`${copy.title} (Copy)`
    if(copy.name)copy.name=`${copy.name} (Copy)`
    const {error}=await database.from(table).insert(copy)
    if(!error)load();else alert(error.message)
  }

  const list=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase()))
  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><div className="text-2xl font-bold">{title}</div><div className="mt-1 text-sm text-white/50">Create, publish, reorder and update live website content.</div></div>{!singleton&&<button onClick={()=>setEditing(empty())} className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-[#07130C]"><Plus size={16}/>Add new</button>}</div>
    {!editing ? <>
      {!singleton&&<div className="mb-4 flex h-11 max-w-sm items-center rounded-xl border border-white/10 bg-white/[0.03] px-3"><Search size={16} className="text-white/40"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} className="h-full w-full bg-transparent px-3 text-sm outline-none"/></div>}
      {singleton&&rows.length===0&&<button onClick={()=>setEditing(empty())} className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3">Configure {title}</button>}
      <div className="grid gap-3">{list.map(row=><article key={row.id||'single'} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
        <GripVertical size={16} className="text-white/20"/>
        <div className="min-w-0 flex-1"><div className="truncate font-semibold">{row.title||row.name||row.website_name||row.email||row.platform||row.label||row.main_heading||'Untitled'}</div><div className="mt-1 text-xs text-white/40">{row.category||row.organization||row.institution||row.issuer||row.description||row.url||''}</div></div>
        {typeof row.visible==='boolean'&&<span className={`rounded-full px-2 py-1 text-xs ${row.visible?'bg-emerald-400/10 text-emerald-300':'bg-white/5 text-white/40'}`}>{row.visible?'Visible':'Hidden'}</span>}
        {typeof row.published==='boolean'&&<span className={`rounded-full px-2 py-1 text-xs ${row.published?'bg-emerald-400/10 text-emerald-300':'bg-white/5 text-white/40'}`}>{row.published?'Published':'Draft'}</span>}
        <button onClick={()=>setEditing(row)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 hover:bg-white/5" title="Edit"><Pencil size={15}/></button>
        {!singleton&&<button onClick={()=>duplicate(row)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 hover:bg-white/5" title="Duplicate"><Copy size={15}/></button>}
        {!singleton&&<button onClick={()=>remove(row)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-400/10 text-red-300 hover:bg-red-400/10" title="Delete"><Trash2 size={15}/></button>}
      </article>)}</div>
    </>:<form onSubmit={save} className="max-w-4xl rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
      <div className="grid gap-5 md:grid-cols-2">{fields.map(([key,label])=>{
        const value=editing[key]??''
        const display=typeof value==='object'&&value!==null?JSON.stringify(value,null,2):value
        const bool=['published','visible','featured','enabled','active','maintenance_mode'].includes(key)
        if(bool)return <label key={key} className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3"><input type="checkbox" checked={Boolean(editing[key])} onChange={e=>setEditing({...editing,[key]:e.target.checked})} className="accent-emerald-500"/><span className="text-sm">{label}</span></label>
        const long=['description','full_description','short_description','introduction','biography','professional_description','career_goals','journey','paragraphs','cards','images','screenshots','technologies','descriptions','responsibilities','og_description','footer_text'].includes(key)
        if(long)return <label key={key} className="md:col-span-2 text-sm text-white/60">{label}<textarea rows={key.includes('description')||key==='journey'||key==='biography'?5:4} value={display} onChange={e=>setEditing({...editing,[key]:e.target.value})} className="mt-2 w-full rounded-xl border border-white/10 bg-[#07130C] px-3 py-3 outline-none focus:border-emerald-400/50"/></label>
        return <label key={key} className="text-sm text-white/60">{label}<input type={key.includes('date')?'date':'text'} value={display} onChange={e=>setEditing({...editing,[key]:e.target.value})} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#07130C] px-3 outline-none focus:border-emerald-400/50"/></label>
      })}</div>
      <div className="mt-6 flex gap-3"><button disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-[#07130C]"><Save size={16}/>{busy?'Saving...':'Save changes'}</button><button type="button" onClick={()=>setEditing(null)} className="h-11 rounded-xl border border-white/10 px-5 text-sm">Cancel</button></div>
    </form>}
  </div>
}
