'use client'
import React, {useEffect,useMemo,useRef,useState} from 'react'
import {WebsiteDraftPreview} from '@/components/site/website-draft-preview'
import {templates,cases,galleries,settingsFor,coverageKeys} from './matrix'
import {supplementalCases} from './supplemental'
import {roomCases} from './room-cases'
const selectedCases=(only:string)=>only==='custom-blocks'?cases.filter(c=>/^customBlocks-[0-9]+$/.test(c.id)):only==='room-final'?[...cases,...supplementalCases,...roomCases]:only==='room'?roomCases:only==='baseline'?[cases[0]]:only==='supplemental'?supplementalCases:cases
type Finding={kind:string;text:string;tag:string;detail:string}
type Measurement={template:string;case:string;width:number;findings:Finding[]}
class RenderBoundary extends React.Component<{children:React.ReactNode},{error:string|null}>{
 state:{error:string|null}={error:null}
 static getDerivedStateFromError(error:unknown){return {error:String(error)}}
 render(){return this.state.error?<p data-qa-render-error>{this.state.error}</p>:this.props.children}
}
function measure(root:HTMLElement):Finding[]{
 const findings:Finding[]=[]
 const renderError=root.querySelector('[data-qa-render-error]');if(renderError)findings.push({kind:'render-error',tag:'REACT',text:renderError.textContent||'',detail:'Template failed to render'})
 const add=(kind:string,e:Element,detail:string)=>{if(findings.length<30)findings.push({kind,tag:e.tagName,text:(e.textContent||e.getAttribute('alt')||'').trim().slice(0,100),detail})}
 if(document.documentElement.scrollWidth>innerWidth+2)add('page-overflow',root,`${document.documentElement.scrollWidth} > ${innerWidth}`)
 for(const e of root.querySelectorAll<HTMLElement>('h1,h2,h3,p,a,button,label,figcaption')){
  const r=e.getBoundingClientRect(),s=getComputedStyle(e)
  if(r.width<=1||r.height<=1||s.visibility==='hidden'||s.display==='none'||s.clipPath==='inset(50%)')continue
  if(e.scrollWidth>e.clientWidth+3 && e.clientWidth>0 && !['auto','scroll'].includes(s.overflowX) && s.textOverflow!=='ellipsis' && !s.webkitLineClamp.match(/^[1-9]/))add('text-overflow',e,`${e.scrollWidth} > ${e.clientWidth}; ${s.overflowX}`)
 }
 // Sibling controls must not overlap each other (ancestor/child overlays are intentional).
 for(const group of root.querySelectorAll<HTMLElement>('nav,header,[aria-label="Website pages"]')){
  const controls=Array.from(group.querySelectorAll<HTMLElement>('button,a')).filter(e=>e.getBoundingClientRect().width>1)
  for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){
   const a=controls[i],b=controls[j];if(a.contains(b)||b.contains(a))continue
   const x=a.getBoundingClientRect(),y=b.getBoundingClientRect()
   if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2)add('navigation-overlap',a,`overlaps ${b.textContent?.slice(0,50)}`)
  }
 }
 for(const room of root.querySelectorAll<HTMLElement>('[data-gallery-room-scene]')){
  const img=room.querySelector<HTMLImageElement>('button img');if(!img||!img.naturalWidth)continue
  const r=img.getBoundingClientRect()
  if(Math.abs(r.width/r.height-img.naturalWidth/img.naturalHeight)>.03)add('room-artwork-proportions',img,'Artwork box adds empty bands around photograph')
  if(room.dataset.galleryRoomScene==='quiet-bedroom'){
   const wall=room.getBoundingClientRect();if((r.left-wall.left)/wall.width<.709)add('room-doorway-overlap',img,'Artwork extends into the doorway')
  }
  if(room.dataset.galleryRoomScene==='warm-modern'){
   const wall=room.getBoundingClientRect();if((r.bottom-wall.top)/wall.height>.301)add('room-window-overlap',img,'Artwork extends into the window')
  }
 }
 for(const media of root.querySelectorAll<HTMLElement>('[data-scroll-stack-card-media]')){
  const img=media.querySelector('img');if(!img)continue
  const a=media.getBoundingClientRect(),b=img.getBoundingClientRect()
  if(Math.abs((a.left+a.right-b.left-b.right)/2)>2)add('off-center-card-image',img,`horizontal center differs by ${Math.abs((a.left+a.right-b.left-b.right)/2).toFixed(1)}px`)
 }
 for(const e of root.querySelectorAll<HTMLImageElement>('img')){
  const r=e.getBoundingClientRect(),s=getComputedStyle(e)
  if(!r.width||!r.height)continue
  if(e.complete&&!e.naturalWidth)add('broken-image',e,e.getAttribute('src')?.slice(0,100)||'')
  if(e.naturalWidth && s.objectFit==='fill' && Math.abs(r.width/r.height-e.naturalWidth/e.naturalHeight)>.03)add('distorted-image',e,`render ${r.width.toFixed(1)}x${r.height.toFixed(1)} natural ${e.naturalWidth}x${e.naturalHeight}`)
 }
 return findings
}
function Worker({width,from,to,only}:{width:number;from:number;to:number;only:string}){
 const selected=useMemo(()=>selectedCases(only),[only])
 const total=(to-from)*selected.length
 const storageKey=`template-qa-v5-${from}-${to}-${only}-${width}`
 const [index,setIndex]=useState(0),[started,setStarted]=useState(false)
 const root=useRef<HTMLDivElement>(null), records=useRef<Measurement[]>([]), initialized=useRef(false)
 const t=templates[from+Math.floor(index/selected.length)], c=selected[index%selected.length]
 const input=useMemo(()=>t&&c?(c.id==='native-defaults'?{template:t,siteName:'QA Photography'}:settingsFor(t,c)):{},[t,c])
 const inputGalleries=useMemo(()=>c?.id.startsWith('gallery-count-')?galleries.slice(0,Number(c.id.split('-').at(-1))):c?.id.startsWith('gallery-photo-count-')?galleries.map(g=>({...g,photos:g.photos.slice(0,Number(c.id.split('-').at(-1)))})):galleries,[c])
 useEffect(()=>{if(!started||!root.current||index>=total)return;let cancelled=false
  const inspect=async()=>{
   await document.fonts.ready
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
   const imgs=Array.from(root.current!.querySelectorAll('img')); imgs.forEach(img=>{img.loading='eager'}); await Promise.race([Promise.all(imgs.map(e=>e.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,3000))])
   await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
   if(cancelled||!root.current)return
   const findings=measure(root.current)
   const record={template:t,case:c.id,width,findings};records.current.push(record)
   if((index+1)%25===0||index+1===total)sessionStorage.setItem(storageKey,JSON.stringify(records.current.map(r=>r.findings)))
   window.parent.postMessage({kind:'qa-result',record,index:index+1,total},location.origin)
   if(index+1===total){window.parent.postMessage({kind:'qa-done',width,total},location.origin);return}
   setIndex(index+1)
  };inspect().catch(error=>{
   if(cancelled)return
   const record={template:t,case:c.id,width,findings:[{kind:'measurement-error',tag:'QA',text:String(error),detail:'Inspection failed; this case is not a pass'}]}
   records.current.push(record)
   sessionStorage.setItem(storageKey,JSON.stringify(records.current.map(r=>r.findings)))
   window.parent.postMessage({kind:'qa-result',record,index:index+1,total},location.origin)
   if(index+1===total)window.parent.postMessage({kind:'qa-done',width,total},location.origin)
   setIndex(index+1)
  })
  return ()=>{cancelled=true}
 },[index,started,total,t,c,width,storageKey,selected])
 useEffect(()=>{
  if(initialized.current)return
  initialized.current=true
  const saved=JSON.parse(sessionStorage.getItem(storageKey)||'[]') as Finding[][]
  records.current=saved.map((findings,i)=>({template:templates[from+Math.floor(i/selected.length)],case:selected[i%selected.length].id,width,findings}))
  queueMicrotask(()=>{setIndex(saved.length);setStarted(saved.length<total)})
  window.parent.postMessage({kind:'qa-resume',records:records.current,width,index:saved.length},location.origin)
  if(saved.length>=total)window.parent.postMessage({kind:'qa-done',width,total},location.origin)
 },[from,selected,storageKey,total,width])
 if(index>=total)return <p>Finished {total} configurations at {width}px.</p>
 return <><div style={{position:'fixed',bottom:0,right:0,zIndex:999999,background:'#fff',color:'#000',font:'10px monospace'}}>{index+1}/{total} {t} {c?.id}</div><div ref={root}>{t&&c&&<RenderBoundary key={`${t}-${c.id}`}><WebsiteDraftPreview mode="published" initialGalleries={inputGalleries as never} initialSettings={input}/></RenderBoundary>}</div></>
}
export default function Runner(){
 const [query,setQuery]=useState<URLSearchParams|null>(null),[running,setRunning]=useState(false),[counts,setCounts]=useState<Record<string,number>>({}),[findings,setFindings]=useState<Measurement[]>([]),[done,setDone]=useState<number[]>([])
 const records=useRef<Measurement[]>([])
 useEffect(()=>{queueMicrotask(()=>{setQuery(new URLSearchParams(location.search));setRunning(sessionStorage.getItem('qa-running')==='true')})},[])
 useEffect(()=>{const receive=(e:MessageEvent)=>{if(e.origin!==location.origin)return; const d=e.data;if(d.kind==='qa-resume'){records.current.push(...d.records);setCounts(v=>({...v,[d.width]:d.index}));setFindings(v=>[...v,...d.records.filter((r:Measurement)=>r.findings.length)])}if(d.kind==='qa-result'){records.current.push(d.record);setCounts(v=>({...v,[d.record.width]:d.index}));if(d.record.findings.length)setFindings(v=>[...v,d.record])}if(d.kind==='qa-error')setFindings(v=>[...v,d]);if(d.kind==='qa-done')setDone(v=>[...v,d.width])};window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive)},[])
 if(!query)return <p>Loading test suite</p>
 const from=Number(query.get('from')||0),to=Number(query.get('to')||templates.length),only=query.get('only')||'all'
 if(query.has('worker'))return <Worker width={Number(query.get('worker'))} from={from} to={to} only={only}/>
 if(query.has('template'))return <WebsiteDraftPreview mode="published" initialGalleries={galleries as never} initialSettings={settingsFor(query.get('template')!,[...cases,...supplementalCases,...roomCases].find(c=>c.id===query.get('case'))||cases[0])}/>
 const widths=[390,768,1440]
 const exportReport=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({templates:templates.slice(from,to),cases:selectedCases(only).length,coverageKeys,records:records.current},null,2)],{type:'application/json'}));a.download=`template-qa-${from}-${to}-${only}.json`;a.click();URL.revokeObjectURL(a.href)}
 return <main style={{font:'14px system-ui',padding:20,background:'#fff',color:'#111'}}><h1>PhotoView template configuration test suite</h1><p>Isolated sample content. No subscriber data is saved or published.</p><p>{to-from} templates × {selectedCases(only).length} configurations × 3 widths. {coverageKeys.length} setting fields represented.</p><button onClick={()=>{sessionStorage.setItem('qa-running','true');setRunning(true)}} disabled={running}>Run browser measurements</button> <button onClick={exportReport}>Download evidence JSON</button><p role="status">{widths.map(w=>`${w}px: ${counts[w]||0}${done.includes(w)?' DONE':''}`).join(' | ')}</p><p>{findings.length} configurations flagged for review. Flags are candidates, not automatically confirmed defects.</p><details><summary>Coverage manifest</summary><pre>{coverageKeys.join('\n')}</pre></details><details><summary>Findings</summary><pre id="qa-findings">{JSON.stringify(findings,null,2)}</pre></details><div style={{display:'flex',gap:16,alignItems:'start'}}>{running&&widths.map(w=><div key={w} style={{width:w*.3,height:300,overflow:'hidden'}}><iframe title={`QA ${w}`} src={`?worker=${w}&from=${from}&to=${to}&only=${only}`} style={{width:w,height:900,border:0,transform:'scale(.3)',transformOrigin:'top left'}}/></div>)}</div></main>
}
