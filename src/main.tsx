import {Component,lazy,Suspense,useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {createClient} from '@supabase/supabase-js'
import './style.css'
const Scene=lazy(()=>import('./Scene'))
gsap.registerPlugin(ScrollTrigger)
const E=import.meta.env,url=E.VITE_SUPABASE_URL,key=E.VITE_SUPABASE_PUBLISHABLE_KEY
// Preview databases only. Production donor data is never connected from this preview.
const db=E.VITE_SUPABASE_STAGE==='staging'&&url&&key&&!url.includes('fpibnalcztfghugtpjex')?createClient(url,key):null
const LIVE='https://brtbloodnetwork.pages.dev',GROUPS=['A+','A-','B+','B-','AB+','AB-','O+','O-']
type Donor={id:string,name:string,phone:string,blood_group:string,location:string,last_donation_date:string|null}
class Safe extends Component<{children:ReactNode},{bad:boolean}>{state={bad:false};static getDerivedStateFromError(){return{bad:true}}render(){return this.state.bad?null:this.props.children}}
const Offline=()=><p className="note">This preview is not connected to a donor database. For real donor information, use <a href={LIVE} target="_blank" rel="noreferrer">the live website</a>.</p>
const Groups=({all}:{all?:boolean})=><label>Blood group<select name="group" required={!all} defaultValue=""><option value="">{all?'All blood groups':'Choose'}</option>{GROUPS.map(g=><option key={g}>{g}</option>)}</select></label>
function Find(){
 const [rows,setRows]=useState<Donor[]|null>(null),[state,setState]=useState('')
 async function go(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!db)return;const f=new FormData(e.currentTarget),g=String(f.get('group')),l=String(f.get('area')).trim();setState('loading');setRows(null)
  let q=db.from('donors').select('id,name,phone,blood_group,location,last_donation_date,is_available,created_at').eq('is_available',true).eq('public_listing',true).eq('is_approved',true).order('created_at',{ascending:false})
  if(g)q=q.eq('blood_group',g);if(l)q=q.ilike('location',`%${l}%`)
  const {data,error}=await q;setState(error?'error':'');setRows(error?null:data as Donor[])}
 return <section id="find" className="paper"><h2>Find a donor</h2><p>Search consenting volunteers by blood group and area. A listing does not confirm that someone is free or fit to donate today.</p>
  {!db&&<Offline/>}
  <form onSubmit={go} className="row"><Groups all/><label>Area<input name="area" placeholder="Ward or neighbourhood"/></label><button disabled={!db||state==='loading'}>{state==='loading'?'Searching…':'Search donors'}</button></form>
  <div aria-live="polite">{state==='error'&&<p className="note">The search could not be completed. Check your connection and try again.</p>}
  {rows&&!rows.length&&<p className="note">No listed donors match. Try all areas, and ask your hospital’s blood bank.</p>}
  <ul>{rows?.map(d=><li key={d.id}><b>{d.blood_group}</b><span><strong>{d.name}</strong><small>{d.location}{d.last_donation_date&&`, last donated ${d.last_donation_date}`}</small></span><a href={`tel:${d.phone}`}>Call {d.phone}</a></li>)}</ul></div></section>}
function Register(){
 const [state,setState]=useState(''),[msg,setMsg]=useState('')
 async function go(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!db)return;const form=e.currentTarget,f=new FormData(form),date=String(f.get('date'));setState('loading')
  const {error}=await db.from('donors').insert({name:String(f.get('name')).trim().replace(/\s+/g,' '),phone:String(f.get('phone')).trim(),blood_group:f.get('group'),location:String(f.get('area')).trim(),over_18:true,has_donated:!!date||f.has('donated'),last_donation_date:date||null,public_listing:true,is_available:false,is_approved:false})
  if(error){setState('');setMsg('Registration could not be submitted. Please try again.')}else{form.reset();setState('');setMsg('Registration submitted for review. Your details will not appear publicly until approved.')}}
 return <section id="donate" className="paper alt"><h2>Become a donor</h2><p>Join the local donor community. Your name and phone number are only shown publicly after your registration is reviewed and approved.</p>{!db&&<Offline/>}
  <form onSubmit={go} className="stack"><label>Full name<input name="name" required minLength={2} maxLength={90} autoComplete="name"/></label><label>Phone number<input name="phone" type="tel" required pattern="[+0-9 \-]{7,20}" autoComplete="tel"/></label><Groups/><label>Area / neighbourhood<input name="area" required maxLength={100} placeholder="e.g. Biratnagar-4, Morang"/></label><label className="check"><input type="checkbox" name="donated"/>I have donated blood before.</label><label>Last donation date, if you remember it<input name="date" type="date" max={new Date().toISOString().slice(0,10)}/></label>
  <label className="check"><input type="checkbox" required/>I confirm I am 18 or older.</label><label className="check"><input type="checkbox" required/>I agree that my name, phone number and blood group may be publicly listed if my registration is approved.</label>
  <button disabled={!db||state==='loading'}>{state==='loading'?'Registering…':'Register as a donor'}</button><p role="status">{msg}</p></form></section>}
const STEPS=[['A person registers','Voluntarily, with consent to be contacted.'],['A registration is reviewed','Details are checked before a public listing is approved.'],['Someone searches','By blood group and area.'],['They connect','A hospital or blood bank confirms suitability and availability.']]
function App(){
 const p=useRef(0),[paused,setPaused]=useState(false),[menu,setMenu]=useState(false),still=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 useEffect(()=>{const c=gsap.context(()=>{
   ScrollTrigger.create({start:0,end:'max',onUpdate:s=>{p.current=s.progress}})
   gsap.utils.toArray<HTMLElement>('.paper').forEach(el=>ScrollTrigger.create({trigger:el,start:'top top',end:'bottom bottom',onToggle:s=>setPaused(s.isActive)}))
   const m=gsap.matchMedia()
   m.add('(prefers-reduced-motion: no-preference)',()=>{gsap.from('h1 span span',{yPercent:115,rotate:4,stagger:.12,duration:1.2,ease:'expo.out'})
    gsap.fromTo('.story em',{opacity:.14},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'.story',start:'top 70%',end:'bottom 80%',scrub:true}})
    gsap.fromTo('.close h2',{fontStretch:'75%',letterSpacing:'.04em'},{fontStretch:'105%',letterSpacing:'-.02em',scrollTrigger:{trigger:'.close',start:'top bottom',end:'center center',scrub:true}})})
   m.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)',()=>{const t=document.querySelector<HTMLElement>('.track')!;t.classList.add('wide');gsap.to(t,{x:()=>-(t.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'.how',pin:true,scrub:1,end:()=>`+=${t.scrollWidth}`,invalidateOnRefresh:true}});return()=>t.classList.remove('wide')})
  });return()=>c.revert()},[])
 return <><div className="scene" aria-hidden="true"><Safe><Suspense fallback={null}><Scene p={p} still={still} paused={paused}/></Suspense></Safe></div>
 <header><a href="#top" className="brand">Biratnagar Blood Network</a><button className="menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>Menu</button><nav className={menu?'open':''} onClick={()=>setMenu(false)}><a href="#about">About</a><a href="#find">Find a donor</a><a href="#donate">Become a donor</a></nav></header>
 <main id="top"><section className="hero"><h1>{['One connection','can change','everything.'].map(l=><span key={l}><span>{l}</span></span>)}</h1><p>Connecting voluntary blood donors with people who need them across Biratnagar.</p><div className="actions"><a href="#donate">Become a donor</a><a href="#find">Find a donor</a></div></section>
 <section id="about" className="story"><p>{'Blood cannot be manufactured in a kitchen or ordered from a shelf. It moves from one person to another. Someone you have never met may one day need yours.'.split(' ').map((w,i)=><em key={i}>{w} </em>)}</p></section>
 <Find/>
 <section className="how"><h2>How a connection happens</h2><ol className="track">{STEPS.map(([a,b],i)=><li key={a}><i>{i+1}</i><h3>{a}</h3><p>{b}</p></li>)}</ol></section>
 <Register/>
 <section id="privacy" className="paper trust"><h2>Trust and safety</h2><p>Donation is voluntary. Donors choose to be listed. Call only for a genuine need and respect a “no”.</p><p>This site connects people. It is not a blood bank or an emergency service. Medical suitability and availability must be confirmed by a hospital or blood bank.</p><p><strong>Privacy:</strong> a donor’s name, phone number and blood group are publicly visible only after approval and consent.</p></section>
 <section className="close"><h2>Be the connection.</h2><div className="actions"><a href="#donate">Become a donor</a><a href="#find">Find a donor</a></div></section></main>
 <footer><strong>Biratnagar Blood Network</strong><a href="#find">Find a donor</a><a href="#donate">Become a donor</a><a href="#privacy">Privacy</a><span>© 2026. Created by Sarwagya Karki.</span></footer></>}
createRoot(document.getElementById('root')!).render(<App/>)
