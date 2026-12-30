import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { BrowserConnection } from '../src/browser-connection.mjs'

function fixture(statuses = ['PENDING', 'APPROVED']) {
  let started, opened, time = 0
  const calls = [], progress = []
  const connection = new BrowserConnection({
    now: () => time, sleep: async ms => { time += ms },
    openBrowser: async url => { opened = url }, onProgress: text => progress.push(text),
    fetchImpl: async (url, input) => {
      calls.push({ url, input })
      if (input.method === 'POST') {
        started = JSON.parse(input.body)
        return Response.json({ approvalPath: `/archive/connect?request=${started.id}`, expiresAt: new Date(10000).toISOString() }, {status:201})
      }
      const next = statuses.shift()
      if (next instanceof Error) throw next
      if (typeof next === 'number') return Response.json({error:'Connection expired'}, {status:next})
      return Response.json({status:next || 'PENDING'})
    },
  })
  return {connection, calls, progress, get started(){return started}, get opened(){return opened}}
}
test('browser confirmation returns only to the initiating desktop without putting credentials in browser URL', async () => {
  const f = fixture()
  const result = await f.connection.connect({deviceName:'Studio Mac',agentVersion:'0.1.3'})
  assert.equal(f.opened, `https://photoview.io/archive/connect?request=${f.started.id}`)
  assert.equal(createHash('sha256').update(result.token).digest('hex'), f.started.credentialHash)
  assert.equal(f.calls[1].input.headers.Authorization, `Bearer ${result.token}`)
  assert.ok(!f.opened.includes(result.token))
  assert.ok(!JSON.stringify(f.progress).includes(result.token))
  assert.equal(f.calls.length, 3)
})
test('transient network and server failures retry without creating another connection', async () => {
  const f=fixture([new Error('offline'),503,'APPROVED'])
  const result=await f.connection.connect({deviceName:'PC',agentVersion:'0.1.3'})
  assert.ok(result.token)
  assert.equal(f.calls.filter(x=>x.input.method==='POST').length,1)
})
test('expired requests permit a new attempt and never return a credential', async () => {
  const f=fixture([410])
  await assert.rejects(f.connection.connect({deviceName:'Mac',agentVersion:'0.1.3'}),/expired/)
  assert.equal(f.connection.running,false)
})
test('pending approval times out rather than falsely reporting connected', async () => {
  const f=fixture([])
  await assert.rejects(f.connection.connect({deviceName:'Mac',agentVersion:'0.1.3'}),/timed out/)
})
test('duplicate connect clicks cannot create competing browser requests', async () => {
  const f=fixture()
  f.connection.running=true
  await assert.rejects(f.connection.connect({deviceName:'Mac',agentVersion:'0.1.3'}),/already open/)
  assert.equal(f.calls.length,0)
})
test('cancellation stops pending connection without returning a credential', async () => {
  const f=fixture()
  f.connection.openBrowser=async()=>f.connection.cancel()
  await assert.rejects(f.connection.connect({deviceName:'Mac',agentVersion:'0.1.3'}),/cancelled/)
  assert.equal(f.calls.length,1)
})
test('unexpected approval destination is rejected before opening browser', async () => {
  let opened=false
  const c=new BrowserConnection({openBrowser:async()=>{opened=true},fetchImpl:async()=>Response.json({approvalPath:'https://other.example/',expiresAt:new Date(Date.now()+60000).toISOString()})})
  await assert.rejects(c.connect({deviceName:'Mac',agentVersion:'0.1.3'}),/unexpected/)
  assert.equal(opened,false)
})

test('desktop IPC validates before storing and connects with uploads paused', async () => {
  const { readFile } = await import('node:fs/promises')
  const vm = await import('node:vm')
  const main = await readFile(new URL('../src/main.mjs',import.meta.url),'utf8')
  const handlers = new Map(), events=[]
  const state={paused:false,roots:[]}
  const context={
    ipcMain:{handle:(name,fn)=>handlers.set(name,fn)},token:null,browserConnection:null,accountConnectionBusy:false,
    BrowserConnection:class {async connect(){return {api:'https://photoview.io',token:'test-only'}}},
    PhotoViewArchiveClient:class {async validate(){events.push('validate')}},
    hostname:()=> 'Studio Mac',APP_VERSION:'0.1.3',shell:{openExternal(){}},send(){},
    store:{async saveToken(){events.push('store')}},settings:state,
    saveSettings:async()=>events.push('settings'),bootEngine:async()=>events.push('engine'),
    publicState:()=>({connected:true,settings:state}),window:{show(){},focus(){}},
  }
  vm.runInNewContext(main.slice(main.indexOf('function registerIpc()'),main.indexOf('app.whenReady()')),context)
  context.registerIpc()
  const result=await handlers.get('archive:connect-browser')()
  assert.deepEqual(events,['validate','settings','store','engine'])
  assert.equal(result.settings.paused,true)
  assert.deepEqual(result.settings.roots,[])
})


test('failed local settings save cannot store a connection or start uploads', async () => {
  const { readFile } = await import('node:fs/promises')
  const vm = await import('node:vm')
  const main = await readFile(new URL('../src/main.mjs',import.meta.url),'utf8')
  const handlers = new Map(), events=[]
  const context={
    ipcMain:{handle:(name,fn)=>handlers.set(name,fn)},token:null,browserConnection:null,accountConnectionBusy:false,
    BrowserConnection:class {async connect(){return {api:'https://photoview.io',token:'test-only'}}},
    PhotoViewArchiveClient:class {async validate(){events.push('validate')}},
    hostname:()=> 'Studio Mac',APP_VERSION:'0.1.3',shell:{openExternal(){}},send(){},
    store:{async saveToken(){events.push('store')}},settings:{paused:false,roots:[]},
    saveSettings:async()=>{throw new Error('Disk unavailable')},bootEngine:async()=>events.push('engine'),
    publicState:()=>({connected:true}),window:{show(){},focus(){}},
  }
  vm.runInNewContext(main.slice(main.indexOf('function registerIpc()'),main.indexOf('app.whenReady()')),context)
  context.registerIpc()
  await assert.rejects(handlers.get('archive:connect-browser')(), /Disk unavailable/)
  assert.deepEqual(events,['validate'])
  assert.equal(context.token,null)
  assert.equal(context.accountConnectionBusy,false)
})
