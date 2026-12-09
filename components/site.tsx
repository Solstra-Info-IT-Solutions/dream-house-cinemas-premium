"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Clapperboard, Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { calculateEquipmentEstimate, equipmentGroups, isKnownEquipmentItem, money } from "@/lib/equipment";

const V = {
  hero: "https://videos.pexels.com/video-files/36604690/15520309_1920_1080_25fps.mp4",
  setup: "https://videos.pexels.com/video-files/36604686/15520317_1920_1080_25fps.mp4",
  crew: "https://videos.pexels.com/video-files/36604692/15520323_1920_1080_25fps.mp4",
  lens: "https://videos.pexels.com/video-files/10253357/10253357-uhd_4096_2160_25fps.mp4",
};
const P = {
  dolly: "https://images.pexels.com/photos/28532580/pexels-photo-28532580/free-photo-of-professional-camera-setup-on-a-dolly-track.jpeg?auto=compress&cs=tinysrgb&w=1800",
  rig: "https://images.pexels.com/photos/32439173/pexels-photo-32439173/free-photo-of-behind-the-scenes-on-a-film-set-with-camera-equipment.jpeg?auto=compress&cs=tinysrgb&w=1400",
  crew: "https://images.pexels.com/photos/34597919/pexels-photo-34597919/free-photo-of-professional-film-crew-operating-camera-rig.jpeg?auto=compress&cs=tinysrgb&w=1400",
  monitor: "https://images.pexels.com/photos/37893943/pexels-photo-37893943/free-photo-of-professional-film-production-on-set-with-monitor.jpeg?auto=compress&cs=tinysrgb&w=1400",
  camera: "https://images.pexels.com/photos/37593303/pexels-photo-37593303/free-photo-of-professional-film-camera-setup-in-studio-environment.jpeg?auto=compress&cs=tinysrgb&w=1400",
};
const services = [
  ["Ad film production","Creative commercial films built around your brand and audience."],
  ["Documentary production","Documentary storytelling from research and planning to final delivery."],
  ["Corporate films","Professional films for businesses, teams and organisations."],
  ["Brand films","Distinctive visual stories that communicate brand identity."],
  ["Promotional videos","Promotional content for launches, campaigns and marketing."],
  ["Digital & social media","Video content designed for digital and social platforms."],
  ["Production support","Production assistance and support for shoots of every scale."],
];
function FilmVideo({src,className="",poster}:{src:string;className?:string;poster?:string}) {
  return <video className={className} autoPlay muted loop playsInline preload="metadata" poster={poster} aria-hidden="true"><source src={src} type="video/mp4"/></video>;
}
function Header(){
  const [open,setOpen]=useState(false);
  return <header className="nav dhc-nav"><Link href="/" className="brand"><span className="brand-mark dhc-logo-wrap"><Image src="/images/dhc-logo.webp" alt="Dream House Cinemas logo" width={46} height={46} priority /></span><span className="brand-name">DREAM HOUSE CINEMAS<small>FILM PRODUCTION · EQUIPMENT RENTAL</small></span></Link>
    <nav className="nav-links"><Link href="/">Home</Link><Link href="/about">About</Link><Link href="/production">Production</Link><Link href="/rental">Equipment</Link><Link href="/works">Our Work</Link><Link href="/contact">Contact</Link><Link className="nav-cta" href="/book">Book Now</Link></nav>
    <button className="nav-cta mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open} aria-controls="dhc-mobile-navigation">{open?<X size={18}/>:<Menu size={18}/>}</button>
    {open&&<nav id="dhc-mobile-navigation" className="mobile-panel"><Link onClick={()=>setOpen(false)} href="/">Home</Link><Link onClick={()=>setOpen(false)} href="/about">About Us</Link><Link onClick={()=>setOpen(false)} href="/production">Production</Link><Link onClick={()=>setOpen(false)} href="/rental">Rental Equipment</Link><Link onClick={()=>setOpen(false)} href="/works">Our Works</Link><Link onClick={()=>setOpen(false)} href="/book">Book Now</Link><Link onClick={()=>setOpen(false)} href="/contact">Contact</Link></nav>}
  </header>;
}
function Footer(){return <footer className="footer"><div className="wrap footer-row"><Link className="brand" href="/"><span className="brand-mark dhc-logo-wrap"><Image src="/images/dhc-logo.webp" alt="Dream House Cinemas logo" width={64} height={64} /></span><span className="brand-name">DREAM HOUSE CINEMAS<small>FILM PRODUCTION · EQUIPMENT RENTAL</small></span></Link><span className="footer-note">© {new Date().getFullYear()} Dream House Cinemas. All Rights Reserved.</span><a className="footer-contact" href="/contact">Contact & enquiries</a></div></footer>}
const reveal={initial:{opacity:0},whileInView:{opacity:1},viewport:{once:true,amount:.12},transition:{duration:.65,ease:[.22,1,.36,1]} as const};
function Enquiry({label="Discuss your production"}:{label?:string}){return <a className="button-gold" href={`mailto:Josedeepam@gmail.com?subject=${encodeURIComponent(label)}`}>{label}</a>}
export function HomePage(){
 const heroRef=useRef<HTMLElement>(null);
 const {scrollYProgress}=useScroll({target:heroRef,offset:["start start","end start"]});
 const y=useTransform(scrollYProgress,[0,1],["0%","18%"]);
 return <main className="site-shell dhc-site"><Header/>
  <section ref={heroRef} className="hero dhc-hero">
   <motion.div className="dhc-hero-media" style={{y}}><FilmVideo src={V.hero} poster={P.dolly}/></motion.div>
   <div className="dhc-hero-shade"/><div className="dhc-corner dhc-tl"/><div className="dhc-corner dhc-br"/>
   <div className="wrap dhc-hero-content"><motion.span className="eyebrow" {...reveal}>A film production house & cinema equipment rental</motion.span>
    <motion.h1 className="serif" initial={{opacity:0,y:55,filter:"blur(9px)"}} animate={{opacity:1,y:0,filter:"blur(0px)"}} transition={{duration:1.1,ease:[.22,1,.36,1],delay:.15}}>Bringing stories to life.<br/><em>Frame by frame.</em></motion.h1>
    <motion.p initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:.65}} className="dhc-hero-lede">Film Production · Equipment Rental · Commercials · Documentaries. Dream House Cinemas is a Kerala based film production and professional shooting equipment rental company, serving Kerala & South India.</motion.p>
    <motion.div className="hero-bottom" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:.85}}><a className="button-gold" href="#rental">Explore equipment rental</a><a className="button-line" href="#production"><Clapperboard size={14}/> Explore production</a></motion.div>
   </div>
   <div className="dhc-hero-foot"><span>CAMERA / LIGHT / GRIP / MOTION</span><a href="#production">SCROLL TO EXPLORE <ArrowDown size={13}/></a><span>DHC — PRODUCTION DIVISION</span></div>
  </section>
  <section className="dhc-intro wrap" id="production"><div className="dhc-intro-head"><span className="eyebrow">One creative partner. Two production essentials.</span><h2 className="serif">We shape the story.<br/><em>We equip the set.</em></h2></div><div className="dhc-intro-copy"><p className="large">Dream House Cinemas is a Kerala based film production and equipment rental company dedicated to turning ideas into powerful visual stories.</p><p>With a passion for storytelling and a commitment to excellence, we create content that connects, inspires and leaves a lasting impact. From concept development to final delivery, we handle every aspect of production with creativity, precision and professionalism.</p><Link href="/about" className="button-line">Inside Dream House</Link></div></section>
  <section className="dhc-home-marquee" aria-label="Production and equipment services"><div className="dhc-marquee-track"><div className="dhc-marquee-group"><span>FILM PRODUCTION</span><i>✳</i><span>CAMERA RENTAL</span><i>✳</i><span>LIGHTING & GRIP</span><i>✳</i><span>AD FILMS</span><i>✳</i><span>DOCUMENTARIES</span><i>✳</i><span>CORPORATE FILMS</span><i>✳</i><span>PRODUCTION SUPPORT</span><i>✳</i></div><div className="dhc-marquee-group" aria-hidden="true"><span>FILM PRODUCTION</span><i>✳</i><span>CAMERA RENTAL</span><i>✳</i><span>LIGHTING & GRIP</span><i>✳</i><span>AD FILMS</span><i>✳</i><span>DOCUMENTARIES</span><i>✳</i><span>CORPORATE FILMS</span><i>✳</i><span>PRODUCTION SUPPORT</span><i>✳</i></div></div></section>
  <section className="dhc-production-band"><FilmVideo src={V.setup} poster={P.crew}/><div className="dhc-band-shade"/><div className="dhc-band-copy"><span className="dhc-band-index">DHC / 01 — PRODUCTION</span><span className="eyebrow">Production services</span><p className="serif">Make every<br/><em>frame count.</em></p><span className="dhc-band-phases"><i/> PRE-PRODUCTION <b>·</b> PRODUCTION <b>·</b> POST <i/></span></div><span className="dhc-band-corner dhc-band-corner-top" aria-hidden="true"/><span className="dhc-band-corner dhc-band-corner-bottom" aria-hidden="true"/></section>
  <section className="dhc-services wrap"><div className="section-head dhc-capabilities-head"><div><span className="eyebrow">Production capabilities</span><h2 className="serif">From brief to<br/><em>final frame.</em></h2></div><p className="dhc-capabilities-note">A considered process.<br/>A clear vision. A finished film.</p></div><div className="dhc-service-grid">{services.map(([t,d],i)=><motion.article className="dhc-service" key={t} {...reveal}><span className="dhc-service-index">{String(i+1).padStart(2,"0")} <i>/ 07</i></span><h3 className="serif">{t}</h3><p>{d}</p><a href="mailto:Josedeepam@gmail.com?subject=Production%20Enquiry" aria-label="Enquire about this production service"><span>Discuss this service</span><b aria-hidden="true">↗</b></a></motion.article>)}</div></section>
  <section id="rental" className="dhc-rental"><div className="wrap"><div className="section-head"><div><span className="eyebrow">Equipment rental</span><h2 className="serif">The right tools<br/>for <em>your vision.</em></h2></div><p className="dhc-rental-lede">Build your kit around the shoot. Tell us your dates, production requirements and preferred setup — our team can help with a rental enquiry.</p></div>
   <EquipmentCatalogue compact/>
   <div className="dhc-rental-note"><span>NEED A COMPLETE CAMERA PACKAGE?</span><Enquiry label="Request a rental quote"/></div>
  </div></section>
  <section className="dhc-reel"><FilmVideo src={V.lens} poster={P.camera}/><div className="dhc-reel-shade"/><div className="dhc-reel-caption"><span className="dhc-reel-index">DREAM HOUSE CINEMAS <i>—</i> THE CRAFT</span><span className="eyebrow">Built around the craft</span><p className="serif">Every setup<br/>starts with <em>the details.</em></p><span className="dhc-reel-foot"><i/> CAMERA · LIGHT · MOVEMENT · PRECISION</span></div><span className="dhc-reel-frame" aria-hidden="true"/></section>
  <section className="dhc-process wrap"><div className="dhc-process-image"><Image src={P.crew} alt="Film crew working with a cinema camera rig" width={1400} height={900} sizes="(max-width: 900px) 100vw, 50vw" loading="lazy"/></div><div className="dhc-process-copy"><span className="eyebrow">A crew-first approach</span><h2 className="serif">Production thinking.<br/><em>Practical support.</em></h2><p>We know a shoot is more than a camera body. It is the lens choice, the movement, the light, the monitoring and the crew working together. Our production and rental conversations start with what the project actually needs.</p><Enquiry label="Talk to our team"/></div></section>
  <section className="dhc-contact"><FilmVideo src={V.crew} poster={P.crew}/><div className="dhc-contact-shade"/><div className="wrap dhc-contact-copy"><span className="eyebrow">Your next production starts here</span><h2 className="serif">Have a shoot<br/>in mind? <em>Let’s talk.</em></h2><p>Share your production brief or equipment list. We’ll take it from there.</p><Enquiry label="Start a production or rental enquiry"/></div></section>
  <Footer/></main>;
}

const SOURCE_ASSET = "https://raw.githubusercontent.com/Solstra-Info-IT-Solutions/dhc-website/main/assets/";
const sourceServices = [
  ["AD FILM PRODUCTION","Creative commercial films built around your brand and audience."],
  ["DOCUMENTARY PRODUCTION","Documentary storytelling from research and planning to final delivery."],
  ["CORPORATE FILMS","Professional films for businesses, teams and organisations."],
  ["BRAND FILMS","Distinctive visual stories that communicate brand identity."],
  ["PROMOTIONAL VIDEOS","Promotional content for launches, campaigns and marketing."],
  ["DIGITAL & SOCIAL MEDIA","Video content designed for digital and social platforms."],
  ["PRODUCTION SUPPORT","Production assistance and support for shoots of every scale."],
];

function EquipmentCatalogue({compact=false}:{compact?:boolean}){
 const [expanded,setExpanded]=useState<Record<string,boolean>>({});
 return <div className={compact?"dhc-catalogue dhc-catalogue-compact":"dhc-catalogue"}>
  {equipmentGroups.map(group=>{
   const visible=expanded[group.title]?group.items:group.items.slice(0,6);
   return <section className="dhc-catalogue-category" key={group.title}>
    <div className="dhc-catalogue-heading"><div><span className="eyebrow">Equipment category</span><h3>{group.title}</h3></div><span className="dhc-catalogue-count">{group.items.length} items</span></div>
    <div className="dhc-catalogue-grid" id={`catalogue-${group.title.toLowerCase()}`}>{visible.map((item)=><article className="dhc-catalogue-card" key={item.name}><h4>{item.name}</h4><div className="dhc-catalogue-card-bottom"><strong>{money(item.price)}</strong><Link href={"/book?type=rental&item="+encodeURIComponent(item.name)}>Add to enquiry</Link></div></article>)}</div>
    {group.items.length>6&&<button className="dhc-catalogue-toggle" type="button" aria-expanded={!!expanded[group.title]} aria-controls={`catalogue-${group.title.toLowerCase()}`} onClick={()=>setExpanded(v=>({...v,[group.title]:!v[group.title]}))}>{expanded[group.title]?"View less":"View more"}</button>}
   </section>;
  })}
 </div>;
}

function SourcePageHero({eyebrow,title,accent,copy,image}:{eyebrow?:string;title:string;accent?:string;copy:string;image:string}){
 return <section className="source-page-hero wrap"><div className="source-page-hero-copy"><span className="eyebrow">{eyebrow||"Dream House Cinemas"}</span><h1 className="serif">{title} {accent&&<em>{accent}</em>}</h1><p>{copy}</p><div className="source-hero-actions"><Link className="button-gold" href="/book">Discuss your requirements</Link><Link className="button-line" href="/contact">Talk to our team</Link></div></div><div className="source-page-visual"><FilmVideo src={title==="Equipment"?V.lens:V.setup} poster={SOURCE_ASSET+image}/><Image src={SOURCE_ASSET+image} alt={title} fill sizes="(max-width: 900px) 100vw, 50vw" priority/><span className="source-visual-caption">DREAM HOUSE CINEMAS · {title.toUpperCase()}</span></div></section>;
}
export function ProductionPage(){
 return <main className="site-shell dhc-site"><Header/><SourcePageHero title="Production" accent="Services" copy="From Concept to Screen. We Bring Your Vision to Life. Dream House Cinemas provides end-to-end production services for brands, agencies, businesses, filmmakers and organizations. From creative development to final delivery, we handle every step with passion, precision and professional excellence." image="production-sunset.jpg"/>
 <section className="wrap source-content"><div className="eyebrow">— What We Produce —</div><div className="source-service-grid">{sourceServices.map(([t,d])=><article key={t}><h2 className="serif">{t}</h2><p>{d}</p></article>)}</div><div className="source-bottom-cta"><p>Big or small, every story deserves great production.<br/><em>Let’s create something amazing together.</em></p><Link className="button-gold" href="/book">Start a project with us</Link></div><p className="source-trust">♡ Creative Excellence　 ·　 On-Time Delivery　 ·　 Professional Team　 ·　 End-to-End Support</p></section><Footer/></main>;
}
export function RentalPage(){
 return <main className="site-shell dhc-site"><Header/><SourcePageHero title="Equipment" accent="Rental" copy="Professional Gear. For Every Vision. High quality camera, lighting and grip equipment for films, commercials, documentaries, corporate videos and digital content. Reliable gear. Expert support. On time, every time." image="rental-flatlay.jpg"/>
 <section className="wrap source-content"><div className="eyebrow">— What We Rent —</div><EquipmentCatalogue/><div className="source-trust-strip"><span>🚚 Flexible Rental Periods</span><span>♡ Well Maintained Gear</span><span>🕒 Timely Delivery</span><span>🎧 Expert Support</span><span>✓ Trusted by Professionals</span></div><div className="source-bottom-cta"><p>Need equipment for your next shoot?</p><Link className="button-gold" href="/book?type=rental">Check availability</Link></div></section><Footer/></main>;
}
const workItems=[
 ["ad","AD FILM","https://images.pexels.com/photos/32439172/pexels-photo-32439172.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["doc","DOCUMENTARY","https://images.pexels.com/photos/8088381/pexels-photo-8088381.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["corp","CORPORATE FILM","https://images.pexels.com/photos/8088397/pexels-photo-8088397.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["brand","BRAND FILM","https://images.pexels.com/photos/8089657/pexels-photo-8089657.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["promo","PROMOTIONAL VIDEO","https://images.pexels.com/photos/4098170/pexels-photo-4098170.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["ad","JEWELLERY AD","https://images.pexels.com/photos/4154176/pexels-photo-4154176.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["corp","INDUSTRIAL FILM","https://images.pexels.com/photos/8088383/pexels-photo-8088383.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["doc","HEALTHCARE FILM","https://images.pexels.com/photos/8088384/pexels-photo-8088384.jpeg?auto=compress&cs=tinysrgb&w=1400"],
 ["promo","EVENT FILM","https://images.pexels.com/photos/8089652/pexels-photo-8089652.jpeg?auto=compress&cs=tinysrgb&w=1400"]
];
export function WorksPage(){
 const [filter,setFilter]=useState("all");
 return <main className="site-shell dhc-site"><Header/><section className="wrap source-works"><div className="source-works-intro"><div className="eyebrow">Our Work —</div><h1 className="serif">Featured <em>Work</em></h1><p>Every production starts with a point of view. Explore the kinds of stories and visual projects Dream House Cinemas creates.</p></div><div className="source-filter" role="group" aria-label="Filter portfolio work">{[["all","ALL"],["ad","AD FILMS"],["doc","DOCUMENTARIES"],["corp","CORPORATE FILMS"],["brand","BRAND FILMS"],["promo","PROMOTIONAL"]].map(([v,t])=><button key={v} type="button" aria-pressed={filter===v} onClick={()=>setFilter(v)} className={filter===v?"active":""}>{t}</button>)}</div><div className="source-work-grid">{workItems.filter(([cat])=>filter==="all"||filter===cat).map(([,label,img])=><article key={img}><Image src={img} alt={label} fill sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw" loading="lazy"/><div className="source-work-overlay"><span>{label}</span></div><i aria-hidden="true"></i></article>)}</div><p className="source-disclaimer">Project imagery shown as portfolio category previews. Actual project films can be added when the client’s final reel links are supplied.</p></section><Footer/></main>;
}
export function BookPage(){
 const [kind,setKind]=useState("production");
 const [selectedItems,setSelectedItems]=useState<string[]>([]);
 useEffect(()=>{const params=new URLSearchParams(window.location.search);if(params.get("type")==="rental")setKind("rental");const item=params.get("item");if(item&&isKnownEquipmentItem(item))setSelectedItems([item]);},[]);
 const toggleItem=(name:string)=>setSelectedItems(items=>items.includes(name)?items.filter(item=>item!==name):[...items,name]);
 const estimate=calculateEquipmentEstimate(selectedItems);
 return <main className="site-shell dhc-site"><Header/><section className="source-form-wrap"><div className="eyebrow">— Let’s Create Together —</div><h1 className="serif">Tell us about <em>your project</em></h1><p>We’re here to bring your vision to life.</p><div className="source-tabs" role="group" aria-label="Enquiry type"><button type="button" aria-pressed={kind==="production"} className={kind==="production"?"active":""} onClick={()=>setKind("production")}>Production Enquiry</button><button type="button" aria-pressed={kind==="rental"} className={kind==="rental"?"active":""} onClick={()=>setKind("rental")}>Equipment Rental Request</button></div><form action="mailto:Josedeepam@gmail.com" method="post" encType="text/plain" className="source-form"><input name="Enquiry type" type="hidden" value={kind}/><input name="Selected equipment" type="hidden" value={selectedItems.join(", ")}/><input name="Indicative equipment total" type="hidden" value={money(estimate)}/><input name="Name" placeholder="Your Name *" aria-label="Your name" autoComplete="name" required/><input name="Phone" type="tel" placeholder="Phone / WhatsApp *" aria-label="Phone or WhatsApp number" autoComplete="tel" required/><input name="Email" type="email" placeholder="Email Address *" aria-label="Email address" autoComplete="email" required/><input name="Project type" placeholder="Project Type *" aria-label="Project type" required/><input name="Shoot location" placeholder="Shoot Location *" aria-label="Shoot location" required/><input name="Shoot date" type="date" aria-label="Expected Shoot Date"/><input name="Budget" placeholder="Budget Range (Optional)" aria-label="Budget range (optional)"/>{kind==="rental"&&<div className="dhc-booking-picker"><h2>Select equipment</h2><p>Select the items you want to enquire about. Final availability and quotation will be confirmed by our team.</p>{equipmentGroups.map(group=><fieldset key={group.title}><legend>{group.title}</legend>{group.items.map(item=><label key={item.name}><input type="checkbox" checked={selectedItems.includes(item.name)} onChange={()=>toggleItem(item.name)}/><span>{item.name}</span><strong>{money(item.price)}</strong></label>)}</fieldset>)}<div className="dhc-booking-estimate"><span>{selectedItems.length} item(s) selected · indicative total</span><strong>{money(estimate)}</strong></div></div>}<textarea name="Brief" placeholder="Tell us about your project * (Brief about your project, script, requirements, number of shoot days, etc.)" aria-label="Project brief" required/><button className="button-gold" type="submit">Submit Enquiry</button><small>Listed prices are indicative; availability, rental duration and final quotation will be confirmed by Dream House Cinemas.</small></form></section><Footer/></main>;
}
export function ContactPage(){
 return <main className="site-shell dhc-site"><Header/><section className="source-contact wrap"><div className="source-contact-visual"><FilmVideo src={V.setup} poster={P.crew}/><span/></div><div className="eyebrow">— Get In Touch —</div><h1 className="serif">Let’s create something <em>amazing together</em></h1><p className="source-contact-intro">Have a project in mind or need equipment for your next shoot? We’re here to help.</p><div className="source-contact-grid"><form className="source-form" action="mailto:Josedeepam@gmail.com" method="post" encType="text/plain"><h2>SEND US A MESSAGE</h2><input name="Name" placeholder="Your Name *" aria-label="Your name" required/><input name="Phone" type="tel" placeholder="Phone / WhatsApp *" aria-label="Phone or WhatsApp number" required/><input name="Email" type="email" placeholder="Email Address *" aria-label="Email address" required/><input name="Enquiry Type" placeholder="Enquiry Type *" aria-label="Enquiry type" required/><input name="Project Type" placeholder="Project Type *" aria-label="Project type" required/><textarea name="Message" placeholder="Tell us about your project * (Brief about your project, requirements, shoot days, etc.)" aria-label="Message" required/><button className="button-gold" type="submit">Submit Enquiry</button><small>🔒 We respect your privacy. Your information is safe with us.</small></form><div className="source-contact-info"><h2>CONTACT INFORMATION</h2><article><b>DEEPAM</b><p>House No. D9A, PNRA,<br/>Sreekrishnaline,<br/>Kowdiar PO, 695003</p><a href="https://maps.app.goo.gl/QeDBEjJWG6xQqs556?g_st=ac" target="_blank" rel="noreferrer">View location on Google Maps ↗</a></article><article><b>CALL / WHATSAPP</b><p><a href="tel:+919496154864">+91 94961 54864</a><br/><a href="tel:+917012697994">+91 70126 97994</a></p><a href="https://wa.me/919496154864" target="_blank" rel="noreferrer">Chat on WhatsApp ↗</a></article><article><b>EMAIL</b><p><a href="mailto:Josedeepam@gmail.com">Josedeepam@gmail.com</a></p></article><article><b>WORKING HOURS</b><p>Mon – Sat : 9:00 AM – 7:00 PM<br/>Sunday : By Appointment</p></article><a href="https://maps.app.goo.gl/QeDBEjJWG6xQqs556?g_st=ac" target="_blank" rel="noreferrer" aria-label="Open Deepam location in Google Maps"><Image src={P.crew} alt="Film production crew working on set" width={1200} height={750} loading="lazy"/></a></div></div></section><Footer/></main>;
}

export function AboutPage(){
 return <main className="site-shell dhc-site"><Header/>
  <section className="dhc-about-hero"><FilmVideo src={V.crew} poster={P.crew}/><div className="dhc-about-shade"/><div className="wrap"><span className="eyebrow">About Us —</span><h1 className="serif">Who we <em>are.</em></h1><p>Dream House Cinemas is a Kerala based film production and equipment rental company dedicated to turning ideas into powerful visual stories.</p></div></section>
  <section className="dhc-about-story wrap"><div><span className="eyebrow">About Dream House Cinemas</span><h2 className="serif">Your story is<br/><em>our passion.</em></h2></div><div><p className="large">Dream House Cinemas is a Kerala based film production and equipment rental company dedicated to turning ideas into powerful visual stories.</p><p>With a passion for storytelling and a commitment to excellence, we create content that connects, inspires and leaves a lasting impact.</p><p>From concept development to final delivery, we handle every aspect of production with creativity, precision and professionalism. Our state-of-the-art equipment and skilled team ensure world-class quality for films, commercials, documentaries, corporate videos, and digital content.</p><p>We believe in building strong relationships with our clients by understanding their vision and delivering beyond expectations. Whether it’s a small shoot or a large-scale production, we bring the same level of dedication and quality to every project.</p><p><strong>At Dream House Cinemas, your story is our passion.</strong></p><Enquiry label="Work with Dream House Cinemas"/></div></section>
  <section className="source-about-stats wrap"><article><b>500+</b><span>Happy Clients</span></article><article><b>1200+</b><span>Projects Completed</span></article><article><b>2500+</b><span>Equipment Rentals</span></article><article><b>KERALA & SOUTH INDIA</b><span>Serving Across</span></article></section>
  <section className="dhc-about-image"><Image src={SOURCE_ASSET+"about-camera.jpg"} alt="Cinema camera and director's chair on set" width={1800} height={1100} loading="lazy"/><div><span className="eyebrow">The craft is in the details</span><p className="serif">At Dream House<br/><em>Cinemas.</em></p></div></section>
  <section className="dhc-about-cta"><div className="wrap"><span className="eyebrow">Production or equipment rental</span><h2 className="serif">Let’s get your<br/><em>next shoot ready.</em></h2><Enquiry label="Contact Dream House Cinemas"/></div></section><Footer/></main>;
}
