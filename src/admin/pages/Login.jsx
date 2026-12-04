import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react'
import { getDatabase } from '../../lib/database.js'

export default function Login() {
  const navigate = useNavigate()
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [show,setShow]=useState(false)
  const [remember,setRemember]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')

  useEffect(()=>{
    getDatabase().auth.getSession().then(({data})=>{if(data.session) navigate('/admin1212/dashboard',{replace:true})})
  },[navigate])

  async function submit(e){
    e?.preventDefault()
    setError('')
    setBusy(true)
    try{
      const loginName=email.trim().toLowerCase()
      const loginUsername=loginName.replace(/@admin\.local$/,'')
      const {data,error:authError}=await getDatabase().auth.signInWithPassword({email:`${loginUsername}@admin.local`,password,remember})
      if(authError) throw authError
      if(!data?.user) throw new Error('Invalid username or password.')
      navigate('/admin1212/dashboard',{replace:true})
    }catch(err){setError(err.message||'Invalid login credentials.')}
    finally{setBusy(false)}
  }

  return <div className="min-h-screen grid place-items-center bg-[radial-gradient(circle_at_top,#12331f,transparent_38%),#07130C] px-5 text-[#F7FFF9]">
    <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0B1D12]/90 p-7 shadow-2xl backdrop-blur-xl">
      <div className="mb-7 text-center"><div className="text-xl font-bold">AMMAR SAGAR</div><div className="mt-1 text-xs tracking-[0.28em] text-emerald-300">ADMIN CONTROL PANEL</div></div>
      {error && <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-200">{error}</div>}
      <label className="block text-sm text-white/70">Username</label>
      <div className="mt-2 flex items-center rounded-xl border border-white/10 bg-white/5 px-3 focus-within:border-emerald-400/50"><UserRound size={17} className="text-white/40"/><input required type="text" value={email} onChange={e=>setEmail(e.target.value)} className="h-12 w-full bg-transparent px-3 outline-none"/></div>
      <label className="mt-5 block text-sm text-white/70">Password</label>
      <div className="mt-2 flex items-center rounded-xl border border-white/10 bg-white/5 px-3 focus-within:border-emerald-400/50"><LockKeyhole size={17} className="text-white/40"/><input required type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} className="h-12 w-full bg-transparent px-3 outline-none"/><button type="button" onClick={()=>setShow(v=>!v)} className="text-white/40">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
      <label className="mt-4 flex items-center gap-2 text-sm text-white/60"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} className="accent-emerald-500"/>Remember this session</label>
      <button disabled={busy} className="mt-6 h-12 w-full rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-400 font-semibold text-[#07130C] disabled:opacity-60">{busy?'Signing in...':'Sign in securely'}</button>
    </form>
  </div>
}
