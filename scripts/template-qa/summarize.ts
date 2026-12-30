import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {templates,cases} from './matrix'
import {supplementalCases} from './supplemental'
import {roomCases} from './room-cases'
type RecordResult={template:string;case:string;width:number;findings:unknown[];evidence?:string}
const directory='docs/verification/template-qa-evidence/'
const inputs=['primary-complete','supplemental-complete','header-family-final','acclaim-final','acclaim-supplemental-final','room-final','custom-blocks-final']
const results=new Map<string,RecordResult>()
for(const name of inputs){
 const {records}=JSON.parse(existsSync(`${directory}${name}.json`)?readFileSync(`${directory}${name}.json`,'utf8'):gunzipSync(readFileSync(`${directory}${name}.json.gz`)).toString()) as {records:RecordResult[]}
 for(const record of records){
  // Earlier runs repeated customBlocks-0 for four different fixtures. The independent,
  // uniquely identified rerun supersedes all of those records.
  if(/^customBlocks-[0-9]+$/.test(record.case)&&name!=='custom-blocks-final')continue
  results.set(`${record.template}/${record.case}/${record.width}`,{...record,evidence:`${name}.json`})
 }
}
const expected=templates.flatMap(template=>[...cases,...supplementalCases,...(template==='gallery-room'?roomCases:[])].flatMap(c=>[390,768,1440].map(width=>`${template}/${c.id}/${width}`)))
assert.equal(new Set(expected).size,expected.length)
for(const key of expected)assert.ok(results.has(key),`Missing browser measurement: ${key}`)
assert.equal(results.size,expected.length,'Unexpected or duplicate evidence identity')
const flagged=[...results.values()].filter(r=>r.findings.length)
assert.equal(flagged.length,0,JSON.stringify(flagged))
const perTemplate=templates.map(template=>({template,measurements:[...results.values()].filter(r=>r.template===template).length,unresolvedFlags:0}))
const summary={baselineCommit:'1de55ccfcc465d7f9927cb5855a61660517ffd90',environment:'Local browser, synthetic content, published renderer; not production or authenticated save verification',templates:templates.length,standardCasesPerTemplate:cases.length+supplementalCases.length,extraRoomCases:roomCases.length,widths:[390,768,1440],uniqueMeasurements:results.size,unresolvedFlags:flagged.length,inputs,perTemplate}
writeFileSync(`${directory}final-summary.json`,JSON.stringify(summary,null,2)+'\n')
writeFileSync(`${directory}final-results.json.gz`,gzipSync(JSON.stringify([...results.values()])+'\n'))
console.log(JSON.stringify(summary,null,2))
