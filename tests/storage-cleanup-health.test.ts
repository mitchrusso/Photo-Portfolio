import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import ts from "typescript"

const lock = "The object is locked by the bucket policy."
// The fixture runs the actual route and monitoring module against isolated provider/database boundaries.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
function harness(errors: Array<string | null>) {
  const events: Row[] = []
  let sends = 0
  const prisma: Row = {
    storageDeletionJob: {
      count: async () => errors.length,
      groupBy: async () => [...new Set(errors)].map(lastError => ({lastError, _count:{_all:errors.filter(e=>e===lastError).length}})),
    },
    operationalEvent: {
      upsert: async ({create,update,where}:Row) => {let event=events.find(e=>e.fingerprint===where.fingerprint);if(event) Object.assign(event,update);else {event={...create,id:'event',status:'OPEN',lastAlertedAt:null,workspace:null,resolvedAt:null,occurrenceCount:1};events.push(event!)}return event},
      updateMany: async ({where,data}:Row) => {events.filter(e=>!where.fingerprint || e.fingerprint===where.fingerprint).forEach(e=>Object.assign(e,data));return {count:1}},
      findMany: async () => events,
    },
  }
  for(const name of ['emailAutomationDelivery','supportEmailOutbox','stripeWebhookEvent','emailDeliveryAttempt','website','subscription','crmGoogleConnection','supportGoogleConnection']) prisma[name]={count:async()=>0,findMany:async()=>[],findFirst:async()=>null,findUnique:async()=>null,groupBy:async()=>[]}
  prisma.supportGoogleConnection.findUnique=async()=>({email:'support@example.test',scopes:'fixture'})
  const cache:Row={}
  function load(path:string):Row {
    if(cache[path])return cache[path]
    const exports:Row={};cache[path]=exports
    const code=ts.transpileModule(readFileSync(new URL(`../src/${path}.ts`,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
    runInNewContext(code,{exports,Date,Map,Set,Promise,Request,process:{env:{DATABASE_URL:'fixture',VERCEL_ENV:'production',RESEND_API_KEY:'fixture',EMAIL_FROM:'support@example.test',RESEND_WEBHOOK_SECRET:'fixture'}},console:{error:()=>{}},require:(name:string)=>{
      if(name==='next/server')return {NextResponse:{json:(body:unknown,options?:Row)=>({body,status:options?.status??200})}}
      if(name==='stripe')return class {}
      if(name==='node:crypto')return {createHash:()=>{throw Error('Unexpected hash')}}
      if(name.endsWith('/db'))return {getPrismaClient:()=>prisma}
      if(name.endsWith('/bearer-auth'))return {hasAuthorizedBearerSecret:(r:Request)=>r.headers.get('Authorization')==='Bearer fixture'}
      if(name.endsWith('/photo-storage'))return {assertPhotoStorageConfigured:()=>{},getPhotoStorageProvider:()=>'r2'}
      if(name.endsWith('/stripe-config'))return {getStripeConfigSummary:()=>({isLiveReady:true,missingRequired:[]})}
      if(name.endsWith('/support-brands'))return {getSupportBrand:()=>({supportEmail:'support@example.test'})}
      if(name.endsWith('/partnership-crm/google'))return {hasRequiredGmailScopes:()=>true}
      if(name.endsWith('/support-gmail'))return {supportGmailAddress:()=> 'support@example.test',supportGmailIsConfigured:()=>true,sendSupportGmail:async()=>{sends++;return {state:'sent',messageId:'fixture'}}}
      if(name.endsWith('/email-delivery-policy'))return {getEmailQuotaLimits:()=>({daily:50000,monthly:1000000}),getEmailQuotaWindowStarts:(now:Date)=>({day:now,month:now}),getEmailQuotaLevel:()=>'healthy'}
      if(name.startsWith('@/'))return load(name.slice(2))
      throw Error(`Unexpected import ${name}`)
    }})
    return exports
  }
  const route=load('app/api/health/check/route')
  return {events,get sends(){return sends},run:()=>route.GET(new Request('https://example.test/api/health/check',{headers:{Authorization:'Bearer fixture'}})),summary:()=>load('lib/operational-monitoring').getOperationalHealthSummary()}
}
test('33 retention waits remain visible without sending a critical health email',async()=>{
  const h=harness(Array(33).fill(lock));const r=await h.run();await h.run()
  const e=h.events.find(e=>e.fingerprint==='health:storage-cleanup')!
  assert.equal(e.severity,'INFO');assert.match(e.message,/33.*retention/i);assert.equal(e.metadata.deferredDeletionJobs,33)
  assert.equal(r.body.checks.storageCleanup,'healthy');assert.equal(e.status,'OPEN');assert.equal(h.sends,0)
})
test('dashboard separates deferred retention from genuine failed cleanup',async()=>{
  const h=harness([lock,`[primary] ${lock}`,`[backup] ${lock}`]);await h.run();const summary=await h.summary()
  const storage=summary.services.find((s:Row)=>s.key==='storage')
  assert.match(storage.detail,/0 failed cleanup jobs/);assert.match(storage.detail,/3.*retention/);assert.equal(storage.status,'HEALTHY');assert.equal(summary.criticalCount,0);assert.equal(summary.warningCount,0);assert.equal(summary.status,'HEALTHY')
})
test('unknown and null errors still count toward critical failures alongside retention',async()=>{
  const h=harness([lock,'Access denied',null,'Bucket unavailable']);await h.run()
  const e=h.events.find(e=>e.fingerprint==='health:storage-cleanup')!
  assert.equal(e.severity,'CRITICAL');assert.equal(e.metadata.failedDeletionJobs,3);assert.equal(e.metadata.deferredDeletionJobs,1);assert.equal(h.sends,1)
})
test('a retention-like message is not silently classified as a provider retention lock',async()=>{
  const h=harness(['Unknown bucket policy error','Access denied',null]);await h.run()
  assert.equal(h.events.find(e=>e.fingerprint==='health:storage-cleanup')!.severity,'CRITICAL')
})
test('empty cleanup queue is healthy and resolves prior aggregate incident',async()=>{
  const h=harness([]);h.events.push({fingerprint:'health:storage-cleanup',status:'OPEN'});const r=await h.run()
  assert.equal(r.body.checks.storageCleanup,'healthy');assert.equal(h.events[0].status,'RESOLVED');assert.equal(h.sends,0)
})
test('a previously critical cleanup incident becomes informational without a new email',async()=>{
  const errors:Array<string|null>=['Access denied','Network error',null]
  const h=harness(errors);await h.run();assert.equal(h.sends,1)
  errors.splice(0,errors.length,...Array(33).fill(lock));await h.run()
  const event=h.events.find(e=>e.fingerprint==='health:storage-cleanup')!
  assert.equal(event.severity,'INFO');assert.equal(event.status,'OPEN');assert.equal(h.sends,1)
})
test('retention release followed by completed cleanup resolves the informational event',async()=>{
  const errors:Array<string|null>=[lock]
  const h=harness(errors);await h.run();errors.splice(0);await h.run()
  assert.equal(h.events.find(e=>e.fingerprint==='health:storage-cleanup')!.status,'RESOLVED');assert.equal(h.sends,0)
})

test('one real failure still degrades storage alongside informational retention waits',async()=>{
  const h=harness([lock,'Access denied']);const response=await h.run();const summary=await h.summary()
  assert.equal(response.body.checks.storageCleanup,'degraded')
  assert.equal(summary.services.find((s:Row)=>s.key==='storage').status,'DEGRADED')
  assert.equal(h.events.find(e=>e.fingerprint==='health:storage-cleanup')!.severity,'WARNING')
})
