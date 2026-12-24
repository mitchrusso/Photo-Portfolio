export const OWNER={workspace:'melbendium-press',domain:'mitchrussophotos.com',website:'mitch-owner-pilot-v1',origin:'https://photoview.io'};
const slugs='sloss-furnaces maine-and-ma tupper-lake egypt alabama-hills-and-trona-pinnacles brazil myanmar moab-night-sky lofoten-norway greenland iceland slovenia new-zealand jordan bhutan chicago joshua-tree-national-park terlingua-tx night-photos-eastern-sierras death-valley-at-night nevada-ghost-towns morocco vinalhaven-me albany prague ireland-bandw bodie-ghost-town peru italy italy-bandw iceland-screensavers'.split(' ');
export const routes=new Set(['/',...slugs.map(s=>`/g/${OWNER.workspace}/${s}`)]);
const validDate=x=>typeof x==='string'&&Number.isFinite(Date.parse(x));
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const tokenKey=/^(?:password|passwordHash|apiKey|accessToken|refreshToken|shareToken|tripSecureShareUrls|authorization|secret|clientSecret|signedUrl|privateKey)$/i;
const hasValue=x=>x!==null&&x!==undefined&&x!==''&&x!==false&&!(Array.isArray(x)&&x.length===0)&&!(plain(x)&&Object.keys(x).length===0);
function safeTree(value,depth=0){
 if(depth>32)return false;
 if(typeof value==='string')return value.length<=100000&&!/(?:r2:\/\/|\.private\.blob\.vercel-storage\.com|\.r2\.cloudflarestorage\.com|[?&](?:share|X-Amz-Signature|X-Amz-Credential)=|\/s\/[A-Za-z0-9_-]{10,})/i.test(value);
 if(Array.isArray(value))return value.length<=2000&&value.every(v=>safeTree(v,depth+1));
 if(plain(value))return Object.entries(value).length<=500&&Object.entries(value).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&(!tokenKey.test(k)||!hasValue(v))&&safeTree(v,depth+1));
 return value===null||typeof value==='boolean'||(typeof value==='number'&&Number.isFinite(value));
}
function validGallery(g){
 if(!plain(g)||g.privacy!=='Public'||g.workspaceSlug!==OWNER.workspace||g.parentGalleryProtection||!Array.isArray(g.photos)||typeof g.name!=='string'||!g.name||typeof g.id!=='string'||!g.id)return false;
 return g.photos.every(p=>plain(p)&&p.hidden!==true&&typeof p.id==='string'&&typeof p.deliveryUrl==='string'&&/^\/api\/media\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+$/.test(p.deliveryUrl));
}
export function validPublication(data,route){
 if(!plain(data)||!routes.has(route)||data.schema!==1||data.workspace!==OWNER.workspace||data.domain!==OWNER.domain||data.website!==OWNER.website||data.route!==route||!validDate(data.publishedAt)||!safeTree(data))return false;
 if(route==='/')return data.kind==='home'&&data.publicUrl===`https://${OWNER.domain}`&&plain(data.settings)&&Array.isArray(data.galleries)&&data.galleries.length<=31&&data.galleries.every(validGallery);
 return data.kind==='gallery'&&validGallery(data.gallery)&&data.gallery.id===route.split('/').at(-1)&&data.gridHref===`/portfolio/${OWNER.workspace}`&&['hidePhotoNavigationButtons','hidePhotoFileNames','preventImageRightClick'].every(k=>typeof data[k]==='boolean');
}
