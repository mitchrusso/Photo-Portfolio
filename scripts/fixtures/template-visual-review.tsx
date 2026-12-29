"use client"
import { useEffect, useState } from "react"
import { WebsiteDraftPreview } from "@/components/site/website-draft-preview"
import { SELECTABLE_WEBSITE_TEMPLATE_IDS } from "@/lib/website-builder-rules"
const specs = [
 ["Egypt landscape", "egypt-sphinx.webp",823,502],
 ["Portrait", "portrait-scarf.webp",381,515],
 ["Square diagnostic", "square",600,600],
 ["Sunset panorama", "sunset-panorama.webp",1000,450],
] as const
const square='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#174f55"/><circle cx="300" cy="300" r="190" fill="#e4b558"/><text x="300" y="315" text-anchor="middle" font-size="40" fill="#163333">SQUARE TEST</text></svg>')
const galleries=specs.map(([name,file,width,height],i)=>({id:`visual-${i}`,name,client:'Visual review',cover:file==='square'?square:`/marketing-preview/${file}`,description:'Photography layout verification',privacy:'Public',status:'Delivered',images:4,favorites:0,revenue:'$0',workspaceSlug:'visual-only',photos:[...specs.slice(i),...specs.slice(0,i)].map(([title,f,w,h],j)=>({id:`photo-${i}-${j}`,title,displayUrl:f==='square'?square:`/marketing-preview/${f}`,thumbnailUrl:f==='square'?square:`/marketing-preview/${f}`,fileName:`test-${j}.webp`,width:w,height:h,hidden:false}))}))
export default function Review(){
 const [query,setQuery]=useState<URLSearchParams|null>(null)
 useEffect(()=>setQuery(new URLSearchParams(location.search)),[])
 if(!query)return <p>Loading visual review</p>
 const template=query.get('t')
 if(template)return <WebsiteDraftPreview mode="published" initialGalleries={galleries as never} initialSettings={{template,siteName:'PhotoView visual review',heroHeadline:'Photographs, naturally.',heroSubhead:'Landscape, portrait, square, and panoramic files.',heroMediaSource:galleries[0].cover,heroImageFit:'contain',imageFrame:'none',imageShape:'square',selectedGalleryId:galleries[0].id,featuredGalleryIds:galleries.map(g=>g.id),workSourceMode:'all',enabledBlocks:{hero:true,textBlock:true,featuredPortfolio:true,portfolioGrid:true,filmStrip:true,articles:false,gear:false,callToAction:false},pageCopy:{introHeadline:'Selected photographs',introBody:'Image proportions and transparent backgrounds under review.'}}}/>
 const batch=Number(query.get('batch')||0)
 return <main style={{padding:12,background:'#ddd',color:'#111',width:960}}><h1>Visual review batch {batch+1}: desktop 1280px / mobile 390px</h1>{SELECTABLE_WEBSITE_TEMPLATE_IDS.slice(batch*3,batch*3+3).map(t=><section key={t}><h2 style={{fontSize:20,fontWeight:700,padding:8}}>{t}</h2><div style={{display:'flex',gap:16,height:600}}><div style={{width:640,height:600,overflow:'hidden'}}><iframe title={`${t} desktop`} src={`?t=${t}`} style={{border:0,width:1280,height:1200,transform:'scale(.5)',transformOrigin:'top left'}}/></div><div style={{width:273,height:600,overflow:'hidden'}}><iframe title={`${t} mobile`} src={`?t=${t}`} style={{border:0,width:390,height:857,transform:'scale(.7)',transformOrigin:'top left'}}/></div></div></section>)}<nav>{Array.from({length:12},(_,i)=><a key={i} style={{padding:12}} href={`?batch=${i}`}>Batch {i+1}</a>)}</nav></main>
}
