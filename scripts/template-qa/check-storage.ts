import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {templates,cases,coverageKeys,settingsFor} from './matrix'
import {supplementalCases} from './supplemental'
import {websiteSettingsPayloadSchema} from '../../src/lib/website-publication'
import {stripPrivateWebsiteSettings} from '../../src/lib/website-settings-security'
assert.equal(new Set([...cases,...supplementalCases].map(c=>c.id)).size,cases.length+supplementalCases.length,'Every scenario needs a unique evidence identifier')
let checked=0,largest=0
for(const template of templates)for(const scenario of [...cases,...supplementalCases]){
 const input=scenario.id==='native-defaults'?{template,siteName:'QA Photography'}:settingsFor(template,scenario)
 const parsed=websiteSettingsPayloadSchema.safeParse({settings:input})
 assert.ok(parsed.success,`${template}/${scenario.id}: draft schema rejected fixture`)
 const cleaned=stripPrivateWebsiteSettings(parsed.data.settings)
 const serialized=JSON.stringify(cleaned)
 assert.ok(serialized.length<=1_000_000,`${template}/${scenario.id}: exceeds draft size limit`)
 const restored=JSON.parse(serialized)
 for(const key of Object.keys(input))assert.ok(key in restored,`${template}/${scenario.id}: lost ${key}`)
 assert.equal(JSON.stringify(stripPrivateWebsiteSettings(restored)),serialized,`${template}/${scenario.id}: sanitizer is not stable across save/read`)
 checked++;largest=Math.max(largest,serialized.length)
}
const path='docs/verification/template-qa-coverage-manifest.json'
const previous=JSON.parse(readFileSync(path,'utf8'))
const manifest={...previous,configurationCount:cases.length,supplementalConfigurationCount:supplementalCases.length,expectedMeasurements:templates.length*(cases.length+supplementalCases.length)*3,coverageKeys,storageShapeChecks:checked,largestSerializedCharacters:largest,storageVerification:'Draft schema, sanitation idempotence and JSON round trip only; not authenticated API/database/UI save verification.'}
writeFileSync(path,JSON.stringify(manifest,null,2)+'\n')
console.log(JSON.stringify({checked,largestSerializedCharacters:largest,templates:templates.length,baseCases:cases.length,supplementalCases:supplementalCases.length}))
