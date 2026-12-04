import Reveal from './ui/Reveal.jsx'
import SectionHeading from './SectionHeading.jsx'
import { useState } from 'react'
import { getDatabase } from '../lib/database.js'
import emailjs from '@emailjs/browser'

const EMAILJS_SERVICE_ID = 'service_tpj99kj'
const EMAILJS_TEMPLATE_ID = 'template_d7enab4'
const EMAILJS_PUBLIC_KEY = 'Qg_fP6ksG2eyetANv'

function Grid({title,items,render}) {
  if (!items?.length) return null
  return <section className="py-24 sm:py-32"><div className="mx-auto max-w-7xl px-5 sm:px-8"><Reveal><SectionHeading eyebrow={title} title={title} subtitle="Updated live from the admin control panel."/></Reveal><div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(render)}</div></div></section>
}

export default function DynamicPublicSections({data}) {
  const [sent,setSent]=useState(false)
  const [sending,setSending]=useState(false)
  const [sendResult,setSendResult]=useState(null)
  async function submitContact(e){
    e.preventDefault()
    const formElement=e.currentTarget
    const form=new FormData(formElement)
    const senderName=String(form.get('name')||'').trim()
    const senderEmail=String(form.get('email')||'').trim()
    const subject=String(form.get('subject')||'').trim()
    const message=String(form.get('message')||'').trim()
    if(!senderName||!senderEmail||!message){
      setSendResult({type:'error',message:'Please enter your name, email, and message.'})
      return
    }
    setSending(true)
    setSendResult(null)
    const [emailResult,inboxResult]=await Promise.allSettled([
      Promise.resolve().then(()=>emailjs.send(EMAILJS_SERVICE_ID,EMAILJS_TEMPLATE_ID,{
        from_name:senderName,
        from_email:senderEmail,
        reply_to:senderEmail,
        subject:subject||'Portfolio contact message',
        message
      },{publicKey:EMAILJS_PUBLIC_KEY})),
      Promise.resolve().then(()=>getDatabase().from('contact_messages').insert({
        sender_name:senderName,sender_email:senderEmail,subject,message
      }))
    ])
    const emailSent=emailResult.status==='fulfilled'
    const inboxSaved=inboxResult.status==='fulfilled'&&!inboxResult.value.error
    if(!emailSent)console.error('EmailJS contact notification failed:',emailResult.reason)
    if(inboxResult.status==='rejected')console.error('Could not save contact message:',inboxResult.reason)
    else if(inboxResult.value.error)console.error('Could not save contact message:',inboxResult.value.error.message)
    setSending(false)
    if(emailSent||inboxSaved){
      setSent(true)
      formElement.reset()
      if(emailSent&&inboxSaved)setSendResult({type:'success',message:'Thank you. Your message was emailed and saved to the portfolio inbox.'})
      else if(emailSent)setSendResult({type:'warning',message:'Your message was emailed, but could not be saved to the portfolio inbox.'})
      else setSendResult({type:'warning',message:'Your message was saved to the portfolio inbox, but the email notification could not be sent.'})
    }else{
      setSendResult({type:'error',message:'We could not send or save your message. Please try again later.'})
    }
  }
  const projects=(data.projects||[]).filter(p=>p.published).sort((a,b)=>(a.display_order||0)-(b.display_order||0))
  const certificates=(data.certificates||[]).filter(c=>c.visible&&c.published).sort((a,b)=>(a.display_order||0)-(b.display_order||0))
  const experience=(data.experience||[]).filter(e=>e.published).sort((a,b)=>(a.display_order||0)-(b.display_order||0))
  const education=(data.education||[]).filter(e=>e.visible).sort((a,b)=>(a.display_order||0)-(b.display_order||0))
  const achievements=(data.achievements||[]).filter(a=>a.visible).sort((a,b)=>(a.display_order||0)-(b.display_order||0))
  const goals=(data.career_goals||[]).filter(g=>g.visible).sort((a,b)=>(a.display_order||0)-(b.display_order||0))
  const custom=(data.website_sections||[]).filter(s=>s.visible&&s.published&&s.section_type==='custom').sort((a,b)=>(a.display_order||0)-(b.display_order||0))

  return <>
    <Grid title="Experience" items={experience} render={(item)=><article key={item.id} className="glass h-full rounded-2xl p-6"><div className="text-xs uppercase tracking-wider text-accent">{item.duration||''}</div><h3 className="mt-3 font-display text-lg font-semibold">{item.title}</h3><div className="mt-1 text-sm text-muted">{item.organization}</div>{item.technologies?.length>0&&<div className="mt-4 flex flex-wrap gap-2">{item.technologies.map(t=><span key={t} className="rounded-lg bg-white/5 px-2 py-1 text-xs">{t}</span>)}</div>}</article>}/>
    <Grid title="Projects" items={projects} render={(item)=><article key={item.id} className="glass group overflow-hidden rounded-2xl"><div className="h-44 bg-gradient-to-br from-primary/20 to-accent/10">{item.thumbnail&&<img src={item.thumbnail} alt="" className="h-full w-full object-cover"/>}</div><div className="p-6"><div className="text-xs text-accent">{item.category}</div><h3 className="mt-2 font-display text-lg font-semibold">{item.title}</h3><p className="mt-3 text-sm leading-6 text-muted">{item.short_description}</p><div className="mt-5 flex gap-3">{item.github_url&&<a href={item.github_url} target="_blank" rel="noreferrer" className="text-sm underline">GitHub</a>}{item.live_url&&<a href={item.live_url} target="_blank" rel="noreferrer" className="text-sm underline">Live demo</a>}</div></div></article>}/>
    <Grid title="Certificates" items={certificates} render={(item)=><article key={item.id} className="glass overflow-hidden rounded-2xl">{item.image&&<img src={item.image} alt={item.name} className="h-44 w-full object-cover"/>}<div className="p-6"><div className="text-xs text-accent">{item.issuer}</div><h3 className="mt-2 font-display text-lg font-semibold">{item.name}</h3>{item.description&&<p className="mt-3 text-sm text-muted">{item.description}</p>}<div className="mt-5 flex gap-3">{item.credential_url&&<a href={item.credential_url} target="_blank" rel="noreferrer" className="text-sm underline">Verify credential</a>}{item.pdf&&<a href={item.pdf} target="_blank" rel="noreferrer" className="text-sm underline">View PDF</a>}</div></div></article>}/>
    <Grid title="Education" items={education} render={(item)=><article key={item.id} className="glass h-full rounded-2xl p-6"><h3 className="font-display text-lg font-semibold">{item.degree||item.qualification}</h3><div className="mt-2 text-sm text-accent">{item.institution}</div><div className="mt-3 text-xs text-muted">{item.semester} {item.cgpa&&`· CGPA ${item.cgpa}`}</div>{item.description&&<p className="mt-4 text-sm leading-6 text-muted">{item.description}</p>}</article>}/>
    <Grid title="Achievements" items={achievements} render={(item)=><article key={item.id} className="glass h-full rounded-2xl p-6 text-center">{item.number&&<div className="text-4xl font-bold gradient-text">{item.number}</div>}<h3 className="mt-3 font-display text-lg font-semibold">{item.title}</h3>{item.description&&<p className="mt-3 text-sm text-muted">{item.description}</p>}</article>}/>
    <Grid title="Career Goals" items={goals} render={(item)=><article key={item.id} className="glass h-full rounded-2xl p-6"><h3 className="font-display text-lg font-semibold">{item.title}</h3>{item.description&&<p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>}</article>}/>
    <section id="contact" className="py-24 sm:py-32"><div className="mx-auto max-w-3xl px-5 sm:px-8"><Reveal><SectionHeading eyebrow="Contact" title="Get In Touch" subtitle="Send a message directly to the portfolio inbox."/></Reveal>{sent?<div role="status" className={`mt-10 rounded-2xl border p-6 text-center ${sendResult?.type==='success'?'border-emerald-400/20 bg-emerald-400/10 text-emerald-300':'border-amber-400/20 bg-amber-400/10 text-amber-200'}`}>{sendResult?.message}</div>:<form onSubmit={submitContact} className="mt-10 grid gap-4 rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8"><div className="grid gap-4 sm:grid-cols-2"><input name="name" required placeholder="Your name" className="h-12 rounded-xl border border-white/10 bg-bg px-4 outline-none"/><input name="email" required type="email" placeholder="Your email" className="h-12 rounded-xl border border-white/10 bg-bg px-4 outline-none"/></div><input name="subject" placeholder="Subject" className="h-12 rounded-xl border border-white/10 bg-bg px-4 outline-none"/><textarea name="message" required minLength={1} maxLength={5000} rows={6} placeholder="Your message" className="rounded-xl border border-white/10 bg-bg px-4 py-3 outline-none"/>{sendResult?.type==='error'&&<p role="alert" className="text-sm text-red-300">{sendResult.message}</p>}<button disabled={sending} className="h-12 rounded-xl bg-gradient-to-r from-primary to-accent font-semibold text-[#07130C] disabled:cursor-not-allowed disabled:opacity-60">{sending?'Sending...':'Send message'}</button></form>}</div></section>
    {custom.map(section=><section id={section.key||section.id} key={section.id} className="py-24 sm:py-32"><div className="mx-auto max-w-7xl px-5 sm:px-8"><Reveal><SectionHeading eyebrow={section.subtitle||''} title={section.title} subtitle={section.description}/></Reveal>{section.image&&<img src={section.image} alt="" className="mt-10 max-h-[500px] w-full rounded-3xl object-cover"/>}</div></section>)}
  </>
}
