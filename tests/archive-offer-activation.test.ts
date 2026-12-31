import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
function load(path:string, imports:Record<string,unknown>) {
 const source=ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 const exports:Record<string,any>={}
 vm.runInNewContext(source,{exports,require:(id:string)=>{if(!(id in imports))throw Error(id);return imports[id]},Date,process:{env:{}},Request,Response,console})
 return exports
}
test('eligible activation persists waiver, survives retry, and never starts a charge; paid access stays paid',async()=>{
 let record:any=null, writes=0, charges=0
 const prisma={archiveProvisioning:{findUnique:async()=>record,upsert:async({create,update}:any)=>{writes++;record=record?{...record,...update}:create;return record}},subscription:{findUnique:async()=>({status:'ACTIVE'})}}
 const source=fs.readFileSync('src/lib/archive-provisioning.ts','utf8')
 // Execute the actual waiver function with isolated persistence and no live provider.
 const start=source.indexOf('export async function waiveArchiveProvisioningFee(')
 const compiled=ts.transpileModule(source.slice(start),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 const exports:any={}
 vm.runInNewContext(compiled,{exports,getPrismaClient:()=>prisma,ARCHIVE_PROVISIONING_FEE_CENTS:1997,Date,stripeClient:()=>{charges++;throw Error('Unexpected Stripe access')}})
 const route=load('src/app/api/archive/provisioning/checkout/route.ts',{
 'next/server':{NextResponse:{json:(data:any,init:any)=>Response.json(data,init)}},
 '@/lib/archive-returning-offer':{getReturningArchiveOffer:async()=>null},
 '@/lib/db':{getPrismaClient:()=>prisma},'@/lib/archive-launch-offer':{archiveLaunchOfferEligible:()=>true,ARCHIVE_LAUNCH_OFFER_END:'2027-01-30T15:00:00Z'},
 '@/auth':{auth:async()=>({user:{workspaceId:'test-workspace',id:'test-user'}})},
 '@/lib/archive-provisioning':{...exports,ArchiveProvisioningError:class extends Error{},createArchiveProvisioningCheckout:()=>{charges++;throw Error('Unexpected checkout')}},
 '@/lib/app-url':{getAppUrl:()=>''},'@/lib/request-origin':{isSameOriginRequest:()=>true},'@/lib/subscription-api':{getSubscriptionWriteBlock:async()=>null},
 })
 for(let i=0;i<2;i++){const response=await route.POST(new Request('https://example.test/api/archive/provisioning/checkout',{method:'POST'}));assert.equal(response.status,200);assert.deepEqual(await response.json(),{alreadyActive:true,checkoutUrl:null})}
 assert.equal(record.status,'WAIVED');assert.equal(record.workspaceId,'test-workspace');assert.equal(writes,1);assert.equal(charges,0)
 record={status:'ACTIVE'};await route.POST(new Request('https://example.test'));assert.equal(record.status,'ACTIVE');assert.equal(writes,1);assert.equal(charges,0)
})
