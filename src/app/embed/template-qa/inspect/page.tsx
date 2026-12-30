import { notFound } from 'next/navigation'
export default async function Inspect({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}) {
 if(process.env.NODE_ENV==='production')notFound()
 const query=await searchParams
 const width=Math.max(320,Math.min(1600,Number(query.width)||390))
 const params=new URLSearchParams({template:query.template||'blank-canvas',case:query.case||'baseline'})
 return <main><h1>Isolated template inspection — {width}px</h1><iframe title="Template under test" src={`/embed/template-qa?${params}`} style={{width,height:950,border:'1px solid #777',display:'block'}} /></main>
}
