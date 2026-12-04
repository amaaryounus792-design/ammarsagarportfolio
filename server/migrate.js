import 'dotenv/config'
import pg from 'pg'
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const migration=await readFile(path.join(root,'server','migrations','001_initial.sql'),'utf8')

if(process.env.DATABASE_URL){
  const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.PGSSL==='true'?{rejectUnauthorized:true}:undefined})
  try{await pool.query(migration);console.log('PostgreSQL schema migration applied.')}
  catch(error){console.error(`Migration failed: ${error.message}`);process.exitCode=1}
  finally{await pool.end()}
}else{
  const database=new PGlite(path.join(root,'.data','postgres'))
  try{await database.waitReady;await database.exec(migration);console.log('Embedded PostgreSQL migration applied.')}
  catch(error){console.error(`Migration failed: ${error.message}`);process.exitCode=1}
  finally{await database.close()}
}
