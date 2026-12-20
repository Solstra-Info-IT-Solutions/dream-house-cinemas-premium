import {notFound} from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {db} from "@/lib/db";
export const dynamic="force-dynamic";

function getYouTubeId(value:string|null){
 if(!value)return null;
 try{
  const url=new URL(value);
  const host=url.hostname.replace(/^www\\./,"").toLowerCase();
  if(host==="youtu.be")return url.pathname.split("/").filter(Boolean)[0]||null;
  if(host==="youtube.com"||host==="m.youtube.com"||host==="youtube-nocookie.com"){
   if(url.pathname==="/watch")return url.searchParams.get("v");
   const parts=url.pathname.split("/").filter(Boolean);
   if(["shorts","embed","live"].includes(parts[0]||""))return parts[1]||null;
  }
 }catch{}
 return null;
}

export default async function WorkCategoryPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const category=await db.workCategory.findFirst({where:{slug,active:true},include:{projects:{where:{published:true},orderBy:{sortOrder:"asc"}}}});
 if(!category)notFound();
 return <main className="site-shell dhc-site" style={{minHeight:"100vh",color:"#f4f0e9"}}><header style={{padding:"28px 5vw",borderBottom:"1px solid #4a4134"}}><Link href="/works" className="button-line">Back to Our Work</Link></header><section className="wrap source-works"><div className="source-works-intro"><div className="eyebrow">Our Work / {category.name}</div><h1 className="serif">{category.name} <em>Films</em></h1><p>Explore the films and productions in this category. Select a thumbnail to watch on YouTube.</p></div><div className="source-work-grid">{category.projects.map(p=>{
 const youtubeId=getYouTubeId(p.mediaUrl);
 const thumbnail=youtubeId?"https://img.youtube.com/vi/"+youtubeId+"/hqdefault.jpg":p.coverImage;
 const href=youtubeId?p.mediaUrl!:("/works/"+p.slug);
 return <a key={p.id} href={href} className="source-work-card source-video-card" target={youtubeId?"_blank":undefined} rel={youtubeId?"noopener noreferrer":undefined} aria-label={youtubeId?"Watch "+p.title+" on YouTube":"View "+p.title}>
  {thumbnail?<img src={thumbnail} alt={p.title+" video thumbnail"} loading="lazy"/>:<Image src="/images/dhc-logo.webp" alt={p.title} fill sizes="(max-width: 640px) 100vw, 33vw"/>}
  <span className="source-video-play" aria-hidden="true">▶</span>
  <div className="source-work-overlay"><span>{p.title}</span></div><i aria-hidden="true"/>
 </a>;
 })}</div>{category.projects.length===0&&<p className="source-disclaimer">No films have been published in this category yet.</p>}</section></main>;
}
