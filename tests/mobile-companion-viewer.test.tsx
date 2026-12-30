import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {runInNewContext} from 'node:vm'
import * as React from 'react'
import ts from 'typescript'
import {galleries} from '../scripts/template-qa/matrix'
const require=createRequire(import.meta.url)
const code=ts.transpileModule(readFileSync(new URL('../src/components/portfolio/public-gallery-view.tsx',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText
function harness(extra:Record<string,unknown>={}){
 const state:unknown[]=[];let cursor=0
 const slot=(initial:unknown)=>{const i=cursor++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return [state[i],(v:unknown)=>{state[i]=typeof v==='function'?v(state[i]):v}]}
 const exports:{PublicGalleryView?:(p:unknown)=>React.ReactNode}={}
 runInNewContext(code,{exports,require:(name:string)=>name==='react'?{...React,useState:slot,useRef:(v:unknown)=>slot({current:v})[0],useMemo:(f:()=>unknown)=>f(),useCallback:(f:unknown)=>f,useEffect:()=>{}}:require(name)})
 const render=()=>{cursor=0;return exports.PublicGalleryView!({gallery:galleries[0],demoMode:true,mobileCompanion:true,hidePhotoNavigationButtons:true,galleryGridHref:'/mobile/test?galleries=one',...extra})}
 return render
}
function nodes(n:React.ReactNode):React.ReactElement<Record<string,unknown>>[]{if(Array.isArray(n))return n.flatMap(nodes);if(!React.isValidElement(n))return [];const e=n as React.ReactElement<Record<string,unknown>>;return [e,...nodes(e.props.children as React.ReactNode)]}
const find=(tree:React.ReactNode,label:string)=>nodes(tree).find(e=>e.props['aria-label']===label)!
const dialog=(tree:React.ReactNode)=>nodes(tree).find(e=>e.props.role==='dialog')!
const picture=(tree:React.ReactNode)=>nodes(dialog(tree)).find(e=>e.props.alt)?.props.alt

test('companion enters full screen immediately, keeps arrows and returns to its filtered list',()=>{
 const render=harness();let tree=render();assert.ok(dialog(tree));assert.equal(picture(tree),'Photograph 1')
 assert.equal(find(tree,'Back to all portfolios').props.href,'/mobile/test?galleries=one')
 ;(find(tree,'Next lightbox photo').props.onClick as ()=>void)();tree=render();assert.equal(picture(tree),'Photograph 2')
 ;(find(tree,'Previous lightbox photo').props.onClick as ()=>void)();tree=render();assert.equal(picture(tree),'Photograph 1')
})
test('swipe advances while a pinch gesture does not change photographs',()=>{
 const render=harness();let tree=render()
 ;(dialog(tree).props.onTouchStart as (e:unknown)=>void)({touches:[{clientX:300}]});tree=render()
 ;(dialog(tree).props.onTouchEnd as (e:unknown)=>void)({touches:[],changedTouches:[{clientX:100}]});tree=render();assert.equal(picture(tree),'Photograph 2')
 ;(dialog(tree).props.onTouchStart as (e:unknown)=>void)({touches:[{clientX:300},{clientX:100}]});tree=render()
 ;(dialog(tree).props.onTouchEnd as (e:unknown)=>void)({touches:[],changedTouches:[{clientX:20}]});tree=render();assert.equal(picture(tree),'Photograph 2')
})
test('ordinary links, protected galleries and empty portfolios do not auto-open the dialog',()=>{
 assert.equal(dialog(harness({mobileCompanion:false})()),undefined)
 assert.equal(dialog(harness({initialAccess:{galleryUnlocked:true,portfolioUnlocked:false}})()),undefined)
 assert.equal(dialog(harness({gallery:{...galleries[0],cover:'',photos:[]}})()),undefined)
})
