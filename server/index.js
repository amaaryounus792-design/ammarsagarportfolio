import 'dotenv/config'
import express from 'express'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import pg from 'pg'
import { PGlite } from '@electric-sql/pglite'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile, unlink, readFile } from 'node:fs/promises'
import { randomUUID, timingSafeEqual } from 'node:crypto'

const { Pool } = pg
const app = express()
const port = Number(process.env.API_PORT || 3001)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const uploadsDir = path.resolve(process.env.UPLOADS_DIR || path.join(root, 'uploads'))
const embeddedDatabase = !process.env.DATABASE_URL
const localDevelopment = embeddedDatabase && process.env.NODE_ENV !== 'production'
const adminUsername = process.env.ADMIN_USERNAME || (localDevelopment ? 'admin' : '')
const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH || (localDevelopment ? bcrypt.hashSync('admin', 12) : '')
const sessionSecret = process.env.SESSION_SECRET || (localDevelopment ? 'local-development-session-secret-change-for-production' : '')
const allowedTables = new Set([
  'profile','hero_settings','about_settings','website_sections','content_blocks','skill_categories','skills',
  'experience','projects','certificates','education','achievements','career_goals','contact_messages',
  'media_assets','social_links','navigation_items','theme_settings','cvs','seo_settings','website_settings',
  'admin_activity_logs'
])
const singletonTables = new Set(['profile','hero_settings','about_settings','theme_settings','seo_settings','website_settings'])
const updatedAtTables = new Set([
  'profile','hero_settings','about_settings','website_sections','content_blocks','skill_categories','skills',
  'experience','projects','certificates','education','achievements','career_goals','social_links',
  'navigation_items','theme_settings','seo_settings','website_settings'
])
const publicFilters = {
  website_sections: { visible: true, published: true },
  skill_categories: { visible: true }, skills: { visible: true },
  experience: { published: true }, projects: { published: true },
  certificates: { visible: true, published: true }, education: { visible: true },
  achievements: { visible: true }, career_goals: { visible: true },
  social_links: { visible: true }, navigation_items: { visible: true },
  cvs: { active: true, enabled: true }, theme_settings: { published: true }
}
const pool = embeddedDatabase ? null : new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: true } : undefined })
if (embeddedDatabase) await mkdir(path.join(root, '.data'), { recursive: true })
const embedded = embeddedDatabase ? new PGlite(path.join(root, '.data', 'postgres')) : null
if (embedded) await embedded.waitReady
async function query(sql, values) {
  return embedded ? embedded.query(sql, values) : pool.query(sql, values)
}
async function withTransaction(callback) {
  if (embedded) return embedded.transaction((tx) => callback({ query: (sql, values) => tx.query(sql, values) }))
  const client = await pool.connect()
  try {
    await client.query('begin')
    const result = await callback(client)
    await client.query('commit')
    return result
  } catch (error) {
    await client.query('rollback')
    throw error
  } finally {
    client.release()
  }
}
const PgSession = connectPgSimple(session)
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } })
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false })

app.disable('x-powered-by')
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(express.json({ limit: '1mb' }))
app.use(session({
  ...(pool ? { store: new PgSession({ pool, createTableIfMissing: true, tableName: 'admin_sessions' }) } : {}),
  name: 'portfolio_admin',
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 1000 * 60 * 60 * 8 }
}))
app.use('/uploads', express.static(uploadsDir, { dotfiles: 'deny', index: false, maxAge: '1d' }))

function requireConfig(_req, res, next) {
  if (!localDevelopment && (!process.env.DATABASE_URL || !sessionSecret || !adminUsername || !adminPasswordHash)) {
    return res.status(503).json({ error: 'Server configuration is incomplete. Configure PostgreSQL and server-side admin secrets.' })
  }
  next()
}
function requireAdmin(req, res, next) {
  if (req.session?.admin === true) return next()
  return res.status(401).json({ error: 'Authentication required.' })
}
function validIdentifier(value) { return /^[a-z_][a-z0-9_]*$/i.test(value) }
function parseValue(value) {
  if (typeof value !== 'string') return value
  if (value === 'true') return true
  if (value === 'false') return false
  return value
}
function addWhere(query, filters, values) {
  const clauses = []
  for (const [key, raw] of Object.entries(filters || {})) {
    if (!validIdentifier(key)) throw new Error('Invalid filter field.')
    const operator = raw && typeof raw === 'object' && raw.operator === 'neq' ? '<>' : '='
    values.push(parseValue(raw && typeof raw === 'object' && 'value' in raw ? raw.value : raw))
    clauses.push(`"${key}" ${operator} $${values.length}`)
  }
  return clauses.length ? ` where ${clauses.join(' and ')}` : ''
}

app.get('/api/health', async (_req, res) => {
  try { await query('select 1'); res.json({ ok: true, database: embedded ? 'embedded-postgresql' : 'postgresql' }) }
  catch { res.status(503).json({ ok: false, database: 'unavailable' }) }
})

app.post('/api/auth/login', requireConfig, loginLimiter, async (req, res) => {
  const username = String(req.body?.username || '')
  const password = String(req.body?.password || '')
  const expectedUsername = Buffer.from(adminUsername)
  const providedUsername = Buffer.from(username)
  const usernameMatch = expectedUsername.length === providedUsername.length && timingSafeEqual(expectedUsername, providedUsername)
  const passwordMatch = await bcrypt.compare(password, adminPasswordHash)
  if (!usernameMatch || !passwordMatch) return res.status(401).json({ error: 'Invalid username or password.' })
  req.session.admin = true
  req.session.cookie.maxAge = req.body?.remember ? 1000 * 60 * 60 * 8 : null
  req.session.save((err) => err ? res.status(500).json({ error: 'Could not create secure session.' }) : res.json({ authenticated: true }))
})
app.get('/api/auth/me', requireConfig, (req, res) => res.json({ authenticated: req.session?.admin === true }))
app.post('/api/auth/logout', (req, res) => req.session.destroy((err) => {
  res.clearCookie('portfolio_admin', { httpOnly: true, sameSite: 'strict' })
  if (err) return res.status(500).json({ error: 'Could not end session.' })
  res.json({ authenticated: false })
}))

app.get('/api/data/:table', requireConfig, async (req, res) => {
  const { table } = req.params
  if (!allowedTables.has(table)) return res.status(404).json({ error: 'Unknown table.' })
  const admin = req.session?.admin === true
  if ((table === 'contact_messages' || table === 'media_assets' || table === 'admin_activity_logs' || table === 'content_blocks') && !admin) return res.status(401).json({ error: 'Authentication required.' })
  try {
    const filters = {}
    if (req.query.filters) Object.assign(filters, JSON.parse(req.query.filters))
    if (!admin) Object.assign(filters, publicFilters[table] || {})
    const values = []
    let sql = `select * from "${table}"${addWhere('', filters, values)}`
    if (req.query.order) {
      const orders=Array.isArray(req.query.order)?req.query.order:[req.query.order]
      const parsed=orders.map(order=>String(order).split(':'))
      if(parsed.some(([column,direction])=>!validIdentifier(column)||!['asc','desc'].includes(direction)))return res.status(400).json({error:'Invalid order.'})
      sql += ` order by ${parsed.map(([column,direction])=>`"${column}" ${direction}`).join(',')}`
    } else if (table !== 'profile' && table !== 'hero_settings' && table !== 'about_settings') sql += ' order by created_at desc'
    if (req.query.limit) {
      const limit = Number(req.query.limit)
      if (!Number.isInteger(limit) || limit < 1 || limit > 1000) return res.status(400).json({ error: 'Invalid limit.' })
      sql += ` limit ${limit}`
    }
    const result = await query(sql, values)
    if (req.query.count === 'true') {
      const countValues = []
      const count = await query(`select count(*)::int as count from "${table}"${addWhere('', filters, countValues)}`, countValues)
      return res.json({ rows: result.rows, count: count.rows[0].count })
    }
    res.json({ rows: result.rows })
  } catch (error) {
    res.status(400).json({ error: error.message || 'Database query failed.' })
  }
})

app.post('/api/data/:table', requireConfig, async (req, res) => {
  const { table } = req.params
  if (!allowedTables.has(table)) return res.status(404).json({ error: 'Unknown table.' })
  const admin = req.session?.admin === true
  if (!admin && table !== 'contact_messages') return res.status(401).json({ error: 'Authentication required.' })
  const records = Array.isArray(req.body) ? req.body : [req.body]
  if (table === 'contact_messages') {
    for (const row of records) {
      if (Object.keys(row).some(key=>!['sender_name','sender_email','subject','message'].includes(key))) return res.status(400).json({ error: 'Invalid contact message fields.' })
      if (typeof row.message !== 'string' || row.message.length < 1 || row.message.length > 5000) return res.status(400).json({ error: 'Message must be 1–5000 characters.' })
      if (row.sender_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.sender_email)) return res.status(400).json({ error: 'Invalid sender email.' })
    }
  }
  try {
    const rows = await withTransaction(async (client) => {
      const inserted = []
      for (const row of records) {
        if (!row || typeof row !== 'object' || Array.isArray(row)) throw new Error('Invalid record.')
        const keys = Object.keys(row)
        if (keys.some(k => !validIdentifier(k) || ['id','created_at','updated_at'].includes(k))) throw new Error('Invalid field name.')
        if (!keys.length) throw new Error('No fields supplied.')
        const values = keys.map(k => typeof row[k] === 'object' && row[k] !== null ? JSON.stringify(row[k]) : row[k])
        const sql = `insert into "${table}" (${keys.map(k=>`"${k}"`).join(',')}) values (${keys.map((_,i)=>`$${i+1}`).join(',')}) returning *`
        inserted.push((await client.query(sql, values)).rows[0])
      }
      return inserted
    })
    res.status(201).json({ rows })
  } catch (error) {
    res.status(400).json({ error: error.message || 'Could not save record.' })
  }
})

app.put('/api/data/:table/upsert', requireConfig, requireAdmin, async (req,res)=>{
  const {table}=req.params
  if(!allowedTables.has(table)||table==='admin_activity_logs')return res.status(404).json({error:'Unknown table.'})
  const rows=Array.isArray(req.body)?req.body:[req.body]
  try{
    const saved=await withTransaction(async(client)=>{
      const items=[]
      for(const row of rows){
        if(!row||typeof row!=='object'||Array.isArray(row))throw new Error('Invalid record.')
        const keys=Object.keys(row)
        if(!keys.length||keys.some(k=>!validIdentifier(k)||['created_at'].includes(k)))throw new Error('Invalid fields.')
        const values=keys.map(k=>typeof row[k]==='object'&&row[k]!==null?JSON.stringify(row[k]):row[k])
        const conflict='id'
        const updates=keys.filter(k=>k!==conflict).map(k=>`"${k}"=excluded."${k}"`)
        const conflictAction=updates.length?`do update set ${updates.join(',')}`:'do nothing'
        const sql=`insert into "${table}" (${keys.map(k=>`"${k}"`).join(',')}) values (${keys.map((_,i)=>`$${i+1}`).join(',')}) on conflict ("${conflict}") ${conflictAction} returning *`
        const result=await client.query(sql,values)
        items.push(result.rows[0]||row)
      }
      return items
    })
    res.json({rows:saved})
  }catch(error){res.status(400).json({error:error.message||'Upsert failed.'})}
})

app.patch('/api/data/:table', requireConfig, requireAdmin, async (req, res) => {
  const { table } = req.params
  if (!allowedTables.has(table) || table === 'admin_activity_logs') return res.status(404).json({ error: 'Unknown table.' })
  try {
    const record = req.body?.values
    const filters = req.body?.filters || {}
    if (!record || typeof record !== 'object' || Array.isArray(record)) return res.status(400).json({ error: 'Invalid record.' })
    const keys = Object.keys(record)
    if (!keys.length || keys.some(k => !validIdentifier(k) || ['id','created_at'].includes(k))) return res.status(400).json({ error: 'Invalid fields.' })
    const values = keys.map(k => typeof record[k] === 'object' && record[k] !== null ? JSON.stringify(record[k]) : record[k])
    const set = keys.map((k,i)=>`"${k}"=$${i+1}`).join(',')
    const whereValues = []
    const where = addWhere('', filters, whereValues)
    if (!where) return res.status(400).json({ error: 'Update requires a filter.' })
    const params = [...values,...whereValues]
    const clause = where.replace(/\$(\d+)/g,(_,n)=>`$${Number(n)+values.length}`)
    const touch=updatedAtTables.has(table)&&!keys.includes('updated_at')?', updated_at=now()':''
    const result=await query(`update "${table}" set ${set}${touch}${clause} returning *`,params)
    res.json({ rows: result.rows })
  } catch (error) { res.status(400).json({ error: error.message || 'Update failed.' }) }
})
app.delete('/api/data/:table', requireConfig, requireAdmin, async (req, res) => {
  const { table }=req.params
  if(!allowedTables.has(table)||table==='admin_activity_logs')return res.status(404).json({error:'Unknown table.'})
  try{
    const filters=req.body?.filters||{}
    const values=[]
    const where=addWhere('',filters,values)
    if(!where)return res.status(400).json({error:'Delete requires a filter.'})
    const result=await query(`delete from "${table}"${where} returning *`,values)
    res.json({rows:result.rows})
  }catch(error){res.status(400).json({error:error.message||'Delete failed.'})}
})

app.post('/api/media/:bucket', requireConfig, requireAdmin, upload.single('file'), async (req, res) => {
  if(req.params.bucket!=='portfolio-media')return res.status(404).json({error:'Unknown media collection.'})
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' })
  const allowed = new Set(['image/jpeg','image/png','image/webp','image/svg+xml','application/pdf'])
  if (!allowed.has(req.file.mimetype)) return res.status(415).json({ error: 'Unsupported file type.' })
  const bytes=req.file.buffer
  const signatures={
    'image/jpeg':bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff,
    'image/png':bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),
    'image/webp':bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP',
    'application/pdf':bytes.toString('ascii',0,5)==='%PDF-'
  }
  if(req.file.mimetype!=='image/svg+xml'&&!signatures[req.file.mimetype])return res.status(415).json({error:'File contents do not match the selected type.'})
  const name = path.basename(String(req.body.name || req.file.originalname)).replace(/[^a-zA-Z0-9._-]/g,'-')
  if (req.file.mimetype === 'image/svg+xml') {
    const svg=req.file.buffer.toString('utf8')
    if (!/<svg(?:\s|>)/i.test(svg)||/<script|on\w+\s*=|javascript:|<foreignObject|<!ENTITY|<!DOCTYPE|url\s*\(|@import|href\s*=\s*["']\s*(?!#)/i.test(svg)) return res.status(400).json({error:'SVG contains unsafe content.'})
  }
  const key=`${Date.now()}-${randomUUID()}-${name}`
  const requested=String(req.body.path||'').replace(/\\/g,'/').split('/').filter(p=>p&&p!=='.'&&p!=='..').map(p=>p.replace(/[^a-zA-Z0-9._-]/g,'-')).slice(0,4)
  const relative=requested.length?requested.join('/'):key
  const target=path.resolve(uploadsDir,relative)
  if(!target.startsWith(`${uploadsDir}${path.sep}`))return res.status(400).json({error:'Invalid upload path.'})
  await mkdir(path.dirname(target),{recursive:true})
  await writeFile(target,req.file.buffer,{flag:'wx'})
  res.status(201).json({path:relative,url:`/uploads/${relative}`,name:req.file.originalname,mime_type:req.file.mimetype,size_bytes:req.file.size})
})
app.delete('/api/media/:bucket', requireConfig, requireAdmin, async(req,res)=>{
  if(req.params.bucket!=='portfolio-media')return res.status(404).json({error:'Unknown media collection.'})
  const item=String(req.body?.path||'').replace(/\\/g,'/')
  const target=path.resolve(uploadsDir,item)
  if(!target.startsWith(`${uploadsDir}${path.sep}`))return res.status(400).json({error:'Invalid media path.'})
  try{await unlink(target);res.json({deleted:true})}catch(error){res.status(404).json({error:error.message})}
})

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(root,'dist')))
  app.get('*',(req,res)=>res.sendFile(path.join(root,'dist','index.html')))
}

await mkdir(uploadsDir,{recursive:true})
const migration=await readFile(path.join(root,'server','migrations','001_initial.sql'),'utf8')
if(embedded) await embedded.exec(migration)
else {
  await pool.query(migration)
  await pool.query('select 1')
}
const server=app.listen(port,'127.0.0.1',()=>console.log(`Portfolio API (${embedded?'embedded PostgreSQL':'PostgreSQL'}) listening on http://localhost:${port}${localDevelopment?'; local development admin login enabled':''}`))
server.on('error',(error)=>{
  if(error.code==='EADDRINUSE')console.error(`Port ${port} is already in use. Stop the other API process or choose another API_PORT.`)
  else console.error('Could not start the portfolio API:',error.message)
  process.exitCode=1
})
