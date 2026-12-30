import Link from 'next/link'
import {notFound} from 'next/navigation'
import {PublicGalleryView} from '@/components/portfolio/public-gallery-view'
import {galleries} from '../../../../scripts/template-qa/matrix'
export default async function Page({searchParams}:{searchParams:Promise<{view?:string;locked?:string;empty?:string;ordinary?:string}>}){
 if(process.env.NODE_ENV==='production')notFound()
 const q=await searchParams
 if(!q.view)return <main><h1>Mobile Companion test portfolios</h1><Link href="?view=photo">Open landscape portfolio</Link></main>
 const gallery={...galleries[0],photos:q.empty?[]:galleries[0].photos,cover:q.empty?'':galleries[0].cover,privacy:q.locked?'Password':'Public'}
 return <PublicGalleryView demoMode gallery={gallery as never} mobileCompanion={!q.ordinary} galleryGridHref="/embed/mobile-companion-qa" hidePhotoNavigationButtons initialAccess={{galleryUnlocked:true,portfolioUnlocked:!q.locked}}/>
}
