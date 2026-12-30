import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { posix } from 'node:path'
import { createRequire } from 'node:module'
import ts from 'typescript'

// Isolated database/provider boundary; execute actual intake and delivery code.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
const nativeRequire = createRequire(import.meta.url)
function load(name: string, mocks: Row): Row {
  if (name in mocks) return mocks[name]
  if (!name.startsWith('@/')) return nativeRequire(name)
  const path = name.replace('@/','src/').replace(/\.ts$/, '') + '.ts'
  const exports: Row = {}
  const code=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
  runInNewContext(code,{exports,require:(n:string)=>load(n.startsWith('.') ? posix.join(posix.dirname(name),n) : n,mocks),process:{env:{}},Buffer,Date,console})
  return exports
}
function harness(verified=false) {
  const reports:Row[]=[];const outbox:Row[]=[];const alerts:Row[]=[];let sends=0
  const db:Row={
    subscriberFeedbackReport:{findUnique:async({where}:Row)=>reports.find(r=>where.id ? r.id===where.id : where.intakeKey && r.intakeKey===where.intakeKey),create:async({data}:Row)=>{if(reports.some(r=>r.intakeKey===data.intakeKey))throw {code:'P2002'};const r={...data,id:`case-${reports.length}`};reports.push(r);return r}},
    supportCaseAttachment:{createMany:async()=>{}},supportCaseMessage:{create:async()=>{}},
    supportEmailOutbox:{create:async({data}:Row)=>{outbox.push(data);return data},findMany:async()=>outbox,updateMany:async({where,data}:Row)=>{const r=outbox.find(r=>r.id===where.id);if(!r||r.status!==where.status||r.updatedAt!==where.updatedAt)return {count:0};Object.assign(r,data);return {count:1}}},
    supportAlert:{create:async({data}:Row)=>alerts.push(data)},
  };db.$transaction=async(fn:(tx:Row)=>unknown)=>fn(db)
  const mocks:Row={
    '@/lib/db':{getPrismaClient:()=>db},
    '@/lib/ai-help-recipes':{rankAiHelpRecipes:()=>verified?[{score:150,recipe:{id:'fixture',topic:'upload images',steps:['Open Library.']}}]:[]},
    '@/lib/feedback-workflow':{feedbackInitialStatus:{bug:'RECEIVED',question:'RECEIVED',feedback:'RECEIVED',improvement:'AWAITING_APPROVAL'}},
    '@/lib/support-gmail':{sendSupportGmail:async()=>{sends++;throw Error('Unexpected provider send')}},
    '@/lib/email-automation':{},'@/lib/email-unsubscribe':{},'@/lib/operational-monitoring':{},
  }
  const engine=load('@/lib/support-engine',mocks)
  return {engine,mocks,db,reports,outbox,alerts,get sends(){return sends}}
}
const input={intakeKey:'one',reporterEmail:'customer@example.com',reporterName:'Customer',source:'GMAIL',type:'question',subject:'PhotoView question',message:'Could you explain the arrangement of my collections?'}
test('intake saves unanswered questions and alerts owner without a holding email, including replay/concurrency',async()=>{
  const h=harness();await Promise.all([h.engine.createSupportCase(input),h.engine.createSupportCase(input)]);await h.engine.createSupportCase(input)
  assert.equal(h.reports.length,1);assert.equal(h.alerts.length,1);assert.equal(h.outbox.length,0);assert.equal(h.reports[0].lifecycleState,'ESCALATED')
})
test('all unverified intake types and sources stay durable without automatic holding mail',async()=>{
  for(const source of ['GMAIL','IN_APP'])for(const type of ['bug','question','feedback','improvement']){const h=harness();await h.engine.createSupportCase({...input,source,type,message:type==='bug'?'My upload is broken with an error.':type==='improvement'?'Please add a new optional color setting.':input.message});assert.equal(h.reports.length,1);assert.equal(h.alerts.length,1);assert.equal(h.outbox.length,0,`${source}/${type}`)}
})
const lynnea = "Thank you for the information. I tried the Studio Split and think I will stick with the Studio split. Here is what happened, though. When I returned back to Studio spilt, the information 01 Architecture… is now showing under the Hero image. I can’t figure out how to fix t his. I seem to recall that this happened when I first started, and support had to do something. Can you remind me about the fix, please? Thanks, Lynnea"
test('even strong recipe matches never send unattended advice from new intake',async()=>{
  for (const message of ['How do I upload images?', lynnea, "Where is the Hero setting? Also, why did my old caption reappear?"]) {
    const h=harness(true);await h.engine.createSupportCase({...input,message})
    assert.equal(h.outbox.length,0);assert.equal(h.alerts.length,1)
    assert.equal(h.reports[0].status,'RECEIVED');assert.equal(h.reports[0].lifecycleState,'ESCALATED')
  }
})
test('Lynnea recurrence and high-score follow-ups reopen a case, alert its owner and deduplicate without advice',async()=>{
  for (const body of [lynnea, 'How do I upload images?']) {
    const h=harness(true);const messages:Row[]=[]
    const report={id:'case',message:'Previous question',type:'question',status:'ANSWERED',resolvedAt:new Date()};h.reports.push(report)
    h.db.subscriberFeedbackReport.findFirst=async()=>report
    h.db.subscriberFeedbackReport.update=async({data}:Row)=>Object.assign(report,data)
    h.db.supportEmailOutbox.findFirst=async()=>null
    h.db.supportCaseMessage.findUnique=async({where}:Row)=>messages.find(m=>m.providerMessageId===where.providerMessageId)
    h.db.supportCaseMessage.create=async({data}:Row)=>messages.push(data)
    h.db.supportMailboxReceipt={findUnique:async()=>null}
    h.db.supportAlertDelivery={findFirst:async()=>null}
    Object.assign(h.mocks['@/lib/support-gmail'],{
      listSupportInboxMessageIds:async()=>({configured:true,messages:[{id:'reply',threadId:'thread'}]}),
      listSupportOwnerReplyMessageIds:async()=>({configured:true,messages:[]}),
      getSupportInboundMessage:async()=>({messageId:'reply',threadId:'thread',fromEmail:'customer@example.com',subject:'Re: Website',body,receivedAt:new Date(),attachments:[]}),
    })
    const engine=load('@/lib/support-engine',h.mocks)
    assert.equal((await engine.syncSupportMailbox()).replies,1)
    await engine.syncSupportMailbox()
    assert.equal(messages.length,1);assert.equal(h.alerts.length,1);assert.equal(h.outbox.length,0)
    assert.equal(report.resolvedAt,null)
    assert.equal(report.status,body===lynnea?'PENDING_REPAIR':'RECEIVED')
  }
})

const pitch = `From: CrowdGTM team <team@crowdgtm.com>
Subject: Founder community invite

I created a founder-helping-founder platform: https://crowdgtm.com.
If you would like to join, use https://app.crowdgtm.com/signup?rc=growth6free,
it will upgrade you for free to the growth plan for 6 months.`
test('promotional intake is receipted and deduplicated without a case or reply',async()=>{
  const h=harness();const receipts:Row[]=[]
  h.db.supportEmailOutbox.findFirst=async()=>null
  h.db.subscriberFeedbackReport.findFirst=async()=>null
  h.db.subscriberFeedbackReport.findUnique=async()=>null
  h.db.supportCaseMessage.findUnique=async()=>null
  h.db.supportAlertDelivery={findFirst:async()=>null}
  h.db.supportMailboxReceipt={findUnique:async({where}:Row)=>receipts.find(r=>r.messageId===where.messageId),upsert:async({create}:Row)=>receipts.push(create)}
  Object.assign(h.mocks['@/lib/support-gmail'],{
    listSupportInboxMessageIds:async()=>({configured:true,messages:[{id:'marketing',threadId:'thread'}]}),
    listSupportOwnerReplyMessageIds:async()=>({configured:true,messages:[]}),
    getSupportInboundMessage:async()=>({messageId:'marketing',threadId:'thread',fromEmail:'mitch@photoview.io',subject:'[PhotoView.io contact] Founder community invite',body:pitch,receivedAt:new Date(),attachments:[]}),
  })
  const engine=load('@/lib/support-engine',h.mocks)
  assert.equal((await engine.syncSupportMailbox()).ignored,1)
  await engine.syncSupportMailbox()
  assert.equal(receipts.length,1);assert.equal(h.reports.length,0);assert.equal(h.alerts.length,0);assert.equal(h.outbox.length,0)
})
test('marketing filter retains mixed requests, existing conversations, and business replies',()=>{
  const {ignoreSupportMailboxMessage:ignore}=load('@/lib/support-mail-filter',{})
  const base={fromEmail:'person@example.com',subject:'Question',body:pitch}
  assert.equal(ignore(base),true)
  assert.equal(ignore({...base,body:'My portfolio is broken. '+pitch}),false)
  assert.equal(ignore({...base,existingCase:true}),false)
  assert.equal(ignore({...base,body:'Following up on our discussion, would you like a Reddit trial?'}),false)
})
test('pending, retry and expired holding replies and their recoveries never reach provider',async()=>{
  for(const status of ['PENDING','RETRY','PROCESSING'])for(const source of ['support_case_acknowledgment','support_delivery_recovery_plain_text']){
    const h=harness();h.mocks['@/lib/email-unsubscribe-token']={}
    h.outbox.push({id:'old',status,source,deliveryKey:'support-ack:case:plain-text-recovery',targetReportStatus:null,updatedAt:new Date()})
    const worker=load('@/lib/support-email-outbox',h.mocks)
    const result=await worker.deliverSupportEmailOutbox({deliveryKey:h.outbox[0].deliveryKey})
    assert.equal(h.sends,0);assert.equal(h.outbox[0].status,'SUPERSEDED');assert.equal(result[0].state,'superseded_holding_reply')
  }
})
test('verified final answers and their recovery still reach the provider boundary',async()=>{
  for(const source of ['support_verified_answer','support_delivery_recovery_plain_text']){
    const h=harness();let delivered=0
    h.mocks['@/lib/email-unsubscribe-token']={}
    h.mocks['@/lib/support-gmail'].sendSupportGmail=async()=>{delivered++;return {state:'sent',messageId:'fixture'}}
    h.mocks['@/lib/operational-monitoring'].resolveOperationalEventByFingerprint=async()=>{}
    h.db.supportEmailOutbox.update=async({data}:Row)=>Object.assign(h.outbox[0],data)
    h.outbox.push({id:'answer',status:'PENDING',source,deliveryKey:'support-answer:case',targetReportStatus:'ANSWERED',updatedAt:new Date(),attemptCount:0,body:'Here is the verified answer.',toEmail:'test@example.com',reportId:null})
    const result=await load('@/lib/support-email-outbox',h.mocks).deliverSupportEmailOutbox({deliveryKey:'support-answer:case'})
    assert.equal(delivered,1);assert.equal(result[0].state,'sent');assert.equal(h.outbox[0].status,'SENT')
  }
})
test('contact identity requires trusted sender, Gmail authentication and matching reply address',()=>{
  const {supportContactSender:unwrap}=load('@/lib/support-contact-envelope',{})
  const fixture={fromEmail:'mitch@photoview.io',configuredSenderEmail:'mitch@photoview.io',replyToEmail:'customer@example.com',subject:'[PhotoView.io contact] Question',body:'From: Customer <customer@example.com>\nSubject: Question\n\nHow do I upload?',authenticationResults:'mx.google.com; dkim=pass header.d=photoview.io header.s=resend; spf=pass'}
  assert.equal(unwrap(fixture)?.email,'customer@example.com')
  for(const change of [{fromEmail:'attacker@example.com'},{configuredSenderEmail:''},{replyToEmail:'other@example.com'},{subject:'Forwarded question'},{authenticationResults:'mx.google.com; dkim=fail header.d=photoview.io'},{authenticationResults:'fake.example; dkim=pass header.d=photoview.io'}])assert.equal(unwrap({...fixture,...change}),null)
})

test('legacy recipe queues and bounce recoveries are superseded without provider sends or losing the case',async()=>{
  for(const status of ['PENDING','RETRY','PROCESSING'])for(const [source,deliveryKey] of [
    ['support_verified_answer','support-ack:case'],
    ['support_verified_followup_answer','support-followup-answer:message'],
    ['support_verified_escalation_recovery','support-escalated-answer:case:message'],
    ...['support-ack:case','support-followup-answer:message','support-escalated-answer:case:message'].map(key=>['support_delivery_recovery_plain_text',key+':plain-text-recovery']),
  ]){
    const h=harness();h.mocks['@/lib/email-unsubscribe-token']={}
    const report:Row={id:'case',resolvedAt:null,lifecycleState:'RESPONSE_QUEUED'}
    h.db.subscriberFeedbackReport.updateMany=async({where,data}:Row)=>{assert.equal(where.resolvedAt,null);assert.equal(where.lifecycleState,'RESPONSE_QUEUED');Object.assign(report,data);return {count:1}}
    h.outbox.push({id:'old',status,source,deliveryKey,targetReportStatus:'ANSWERED',reportId:'case',updatedAt:new Date()})
    const result=await load('@/lib/support-email-outbox',h.mocks).deliverSupportEmailOutbox({deliveryKey})
    assert.equal(h.sends,0);assert.equal(h.outbox[0].status,'SUPERSEDED');assert.equal(h.outbox[0].targetReportStatus,null)
    assert.equal(result[0].state,'superseded_unreviewed_recipe');assert.equal(report.lifecycleState,'ESCALATED');assert.match(report.escalationReason,/Owner: PhotoView support monitor/)
  }
})

test('delivery confirmation of old recipe advice preserves receipt but cannot resolve the case',async()=>{
  const h=harness();h.mocks['@/lib/email-unsubscribe-token']={}
  const now=new Date();const sentAt=new Date(now.getTime()-3600000)
  const report:Row={id:'case',status:'RECEIVED',responseAcceptedAt:sentAt,resolvedAt:null}
  h.outbox.push({id:'old',status:'SENT',source:'support_verified_followup_answer',deliveryKey:'support-followup-answer:reply',targetReportStatus:'ANSWERED',reportId:'case',providerStatus:'gmail_sent:fixture',sentAt,createdAt:sentAt,updatedAt:sentAt})
  h.db.supportEmailOutbox.findMany=async({where}:Row)=>where.providerStatus?.startsWith==='gmail_' ? h.outbox : []
  h.db.supportEmailOutbox.findFirst=async()=>null
  h.db.supportEmailOutbox.updateMany=async({where,data}:Row)=>{if(where.id==='old'){Object.assign(h.outbox[0],data);return {count:1}}return {count:0}}
  h.db.subscriberFeedbackReport.findUnique=async()=>report
  h.db.subscriberFeedbackReport.update=async({data}:Row)=>Object.assign(report,data)
  h.mocks['@/lib/support-gmail'].verifySupportGmailSentMessage=async()=>({state:'sent',messageId:'fixture',threadId:'thread'})
  h.mocks['@/lib/operational-monitoring'].resolveOperationalEventByFingerprint=async()=>{}
  await load('@/lib/support-email-outbox',h.mocks).reconcileSupportEmailDelivery({now})
  assert.equal(h.outbox[0].status,'DELIVERED');assert.equal(report.status,'RECEIVED');assert.equal(report.resolvedAt,null)
})

test('recurrence classification does not reopen resolved history or quoted prior problems',()=>{
  const {classifySupportMessage:classify}=load('@/lib/support-case-state',{})
  assert.equal(classify('Website',lynnea),'bug')
  assert.equal(classify('Website',"Support had to fix this before. It is working now; please add an optional caption style."),'improvement')
  assert.equal(classify('Website',"Where is the Home setting?\nOn Tuesday, support wrote:\n"+lynnea),'question')
})
