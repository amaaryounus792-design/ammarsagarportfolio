const API_BASE = '/api'

async function request(path, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      credentials: 'same-origin',
      ...options,
      headers: { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options.headers },
    })
    const body = response.status === 204 ? {} : await response.json()
    if (!response.ok) return { data: null, error: { message: body.error || `Request failed (${response.status})` }, count: null }
    return { data: body, error: null, count: body.count ?? null }
  } catch (error) {
    return { data: null, error: { message: error.message || 'The PostgreSQL API is unavailable.' }, count: null }
  }
}

class TableQuery {
  constructor(table) {
    this.table = table
    this.action = 'select'
    this.filters = {}
    this.orders = []
    this.limitValue = null
    this.values = null
    this.countRequested = false
    this.head = false
    this.single = false
  }

  select(_columns = '*', options = {}) {
    this.countRequested = options.count === 'exact'
    this.head = options.head === true
    return this
  }
  eq(column, value) { this.filters[column] = value; return this }
  neq(column, value) { this.filters[column] = { operator: 'neq', value }; return this }
  order(column, { ascending = true } = {}) { this.orders.push(`${column}:${ascending ? 'asc' : 'desc'}`); return this }
  limit(value) { this.limitValue = value; return this }
  maybeSingle() { this.single = true; return this }
  insert(values) { this.action = 'insert'; this.values = values; return this }
  update(values) { this.action = 'update'; this.values = values; return this }
  upsert(values) { this.action = 'upsert'; this.values = values; return this }
  delete() { this.action = 'delete'; return this }

  async execute() {
    const filters = Object.fromEntries(Object.entries(this.filters).filter(([,v])=>v!==undefined))
    let response
    if (this.action === 'select') {
      const params = new URLSearchParams()
      if (Object.keys(filters).length) params.set('filters', JSON.stringify(filters))
      this.orders.forEach(order=>params.append('order',order))
      if (this.limitValue) params.set('limit',String(this.limitValue))
      if (this.countRequested) params.set('count','true')
      if (this.head) params.set('head','true')
      response=await request(`/data/${encodeURIComponent(this.table)}?${params}`)
      if(response.error) return { data:null,error:response.error,count:response.count }
      const rows=response.data.rows||[]
      return { data:this.single?(rows[0]||null):rows,error:null,count:response.count }
    }
    if(this.action==='insert') response=await request(`/data/${encodeURIComponent(this.table)}`,{method:'POST',body:JSON.stringify(this.values)})
    else if(this.action==='upsert') response=await request(`/data/${encodeURIComponent(this.table)}/upsert`,{method:'PUT',body:JSON.stringify(this.values)})
    else if(this.action==='update') response=await request(`/data/${encodeURIComponent(this.table)}`,{method:'PATCH',body:JSON.stringify({values:this.values,filters})})
    else response=await request(`/data/${encodeURIComponent(this.table)}`,{method:'DELETE',body:JSON.stringify({filters})})
    return { data:response.data?.rows||null,error:response.error,count:null }
  }
  then(resolve,reject) { return this.execute().then(resolve,reject) }
}

const auth = {
  async getSession() {
    const result=await request('/auth/me')
    return { data:{session:result.data?.authenticated?{user:{id:'admin'}}:null},error:result.error }
  },
  async signInWithPassword({email,password,remember=true}) {
    const username=String(email||'').replace(/@admin\.local$/i,'')
    const result=await request('/auth/login',{method:'POST',body:JSON.stringify({username,password,remember})})
    return {data:result.data?.authenticated?{user:{id:'admin'}}:null,error:result.error}
  },
  async signOut() { return request('/auth/logout',{method:'POST',body:JSON.stringify({})}) },
}

const storage = {
  from(bucket) {
    return {
      async upload(path,file) {
        const form=new FormData()
        form.append('file',file)
        form.append('name',file.name||path.split('/').pop())
        form.append('path',path)
        const result=await request(`/media/${encodeURIComponent(bucket)}`,{method:'POST',body:form})
        return {data:result.data?{path:result.data.path}:null,error:result.error}
      },
      getPublicUrl(path) { return {data:{publicUrl:`/uploads/${String(path).split('/').map(encodeURIComponent).join('/')}`}} },
      async remove(paths) {
        const results=await Promise.all(paths.map(path=>request(`/media/${encodeURIComponent(bucket)}`,{method:'DELETE',body:JSON.stringify({path})})))
        return {data:results.map(r=>r.data),error:results.find(r=>r.error)?.error||null}
      }
    }
  }
}

export function getDatabase() {
  return {
    from(table) { return new TableQuery(table) },
    auth,
    storage,
    channel() { return { on(){return this},subscribe(){return this} } },
    removeChannel() {},
  }
}
