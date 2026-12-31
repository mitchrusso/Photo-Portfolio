import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { createHash } from 'node:crypto'
import { archiveLaunchOfferEligible, ARCHIVE_LAUNCH_OFFER_START, ARCHIVE_LAUNCH_OFFER_END } from '../src/lib/archive-launch-offer.ts'
function load(path:string, imports:Record<string,unknown>) {
 const source=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 const exports:Record<string,any>={}
 vm.runInNewContext(source,{exports,require:(id:string)=>{if(!(id in imports))throw Error(id);return imports[id]},Date,process:{env:{}},Request,Response,console})
 return exports
}
test('returning offers use authenticated owner identity; no offer leaks to another workspace or expired/deleted account', async()=>{
 const now=new Date('2027-01-05'), end=new Date(ARCHIVE_LAUNCH_OFFER_END)
 const hash=createHash('sha256').update('returner@example.test').digest('hex')
 let disabled=false,lookups=0
 const prisma={workspace:{findUnique:async({where}:any)=>where.id==='returning'?{accessDisabledAt:disabled?now:null,deletionScheduledAt:null,members:[{user:{email:' Returner@Example.Test '}}]}:{accessDisabledAt:null,deletionScheduledAt:null,members:[{user:{email:'different@example.test'}}]}},archiveSetupOffer:{findFirst:async({where}:any)=>{lookups++; assert.equal(where.campaign,'photoview-returning-trials-2027');return where.emailHash.in.includes(hash)?{expiresAt:end}:null}}}
 const helper=load('src/lib/archive-returning-offer.ts',{'node:crypto':{createHash},'@/lib/db':{getPrismaClient:()=>prisma},'@/lib/archive-launch-offer':{ARCHIVE_LAUNCH_OFFER_START,ARCHIVE_LAUNCH_OFFER_END}})
 assert.equal((await helper.getReturningArchiveOffer('returning',now)).expiresAt,end)
 assert.equal(await helper.getReturningArchiveOffer('other',now),null)
 disabled=true;assert.equal(await helper.getReturningArchiveOffer('returning',now),null)
 assert.equal(await helper.getReturningArchiveOffer('returning',end),null)
 assert.equal(lookups,2)
})
test('returning trial activation: blocked while expired, free after reactivation, durable on retry, no Stripe charge',async()=>{
 let status='CANCELED',record:any=null,writes=0,charges=0,disabled=false
 const prisma={subscription:{findUnique:async()=>({createdAt:new Date('2027-01-04'),status,workspace:{accessDisabledAt:disabled?new Date():null}})},archiveProvisioning:{findUnique:async()=>record,upsert:async({create,update}:any)=>{writes++;record=record?{...record,...update}:create;return record}}}
 const source=fs.readFileSync('src/lib/archive-provisioning.ts','utf8')
 const compiled=ts.transpileModule(source.slice(source.indexOf('export async function waiveArchiveProvisioningFee(')),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 const exports:any={};vm.runInNewContext(compiled,{exports,getPrismaClient:()=>prisma,ARCHIVE_PROVISIONING_FEE_CENTS:1997,Date,stripeClient:()=>{charges++;throw Error('No charge permitted')}})
 const when=new Date('2027-01-05')
 const route=load('src/app/api/archive/provisioning/checkout/route.ts',{
 'next/server':{NextResponse:{json:(data:any,init:any)=>Response.json(data,init)}},'@/lib/db':{getPrismaClient:()=>prisma},
 '@/lib/archive-launch-offer':{archiveLaunchOfferEligible:(sub:any,_now:any,end:any)=>archiveLaunchOfferEligible(sub,when,end),ARCHIVE_LAUNCH_OFFER_END},
 '@/lib/archive-returning-offer':{getReturningArchiveOffer:async()=>({expiresAt:new Date(ARCHIVE_LAUNCH_OFFER_END)})},
 '@/auth':{auth:async()=>({user:{workspaceId:'returning',id:'owner'}})},
 '@/lib/archive-provisioning':{...exports,ArchiveProvisioningError:class extends Error{},createArchiveProvisioningCheckout:()=>{charges++;throw Error('No checkout permitted')}},
 '@/lib/app-url':{getAppUrl:()=>''},'@/lib/request-origin':{isSameOriginRequest:()=>true},
 '@/lib/subscription-api':{getSubscriptionWriteBlock:async()=>status==='CANCELED'?Response.json({error:'Reactivate your plan'},{status:402}):null},
 })
 const req=()=>new Request('https://example.test/api/archive/provisioning/checkout',{method:'POST'})
 assert.equal((await route.POST(req())).status,402);assert.equal(writes,0)
 status='ACTIVE'
 for(let i=0;i<2;i++){const res=await route.POST(req());assert.equal(res.status,200);assert.deepEqual(await res.json(),{alreadyActive:true,checkoutUrl:null})}
 assert.equal(record.status,'WAIVED');assert.equal(writes,1);assert.equal(charges,0)
 record={status:'ACTIVE'};await route.POST(req());assert.equal(record.status,'ACTIVE');assert.equal(writes,1)
 disabled=true;assert.equal((await route.POST(req())).status,503);assert.equal(writes,1)
})
