import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Linkedin, Instagram, Mail, X, Briefcase, GraduationCap, MapPin } from 'lucide-react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

interface TeamMember {
  name: string; role: string; image: string; bio: string;
  category: string; qualification: string; currentPosition: string;
  linkedin?: string; instagram?: string; email?: string;
  priority?: number; initial: string; placeholderBg: string; cardGradient: string;
}

const ACCENT = ['#ff6b1a'];
const PBG    = ['linear-gradient(160deg,#4a3526,#343434)','linear-gradient(160deg,#3B3B3B,#2A2A2A)'];
const CG     = ['linear-gradient(to top,#000 0%,rgba(0,0,0,0.55) 32%,transparent 100%)'];

const ac  = (i:number) => ACCENT[i%ACCENT.length];
const pbg = (i:number) => PBG[i%PBG.length];
const cg  = (i:number) => CG[i%CG.length];

/* ── Image Panel (popup left) ── */
function ImagePanel({member,accent}:{member:TeamMember;accent:string}) {
  const [zoomed,setZoomed]=useState(false);
  const [pan,setPan]=useState({x:50,y:15});
  const [origin,setOrigin]=useState({x:50,y:15});
  const raf=useRef<number>(0);
  const click=(e:React.MouseEvent<HTMLDivElement>)=>{
    if(!member.image)return;
    if(!zoomed){const r=(e.currentTarget as HTMLDivElement).getBoundingClientRect();setOrigin({x:parseFloat(((e.clientX-r.left)/r.width*100).toFixed(1)),y:parseFloat(((e.clientY-r.top)/r.height*100).toFixed(1))});setPan({x:parseFloat(((e.clientX-r.left)/r.width*100).toFixed(1)),y:parseFloat(((e.clientY-r.top)/r.height*100).toFixed(1))});}
    else{setOrigin({x:50,y:15});setPan({x:50,y:15});}
    setZoomed(z=>!z);
  };
  const move=(e:React.MouseEvent<HTMLDivElement>)=>{
    if(!zoomed||!member.image)return;
    cancelAnimationFrame(raf.current);
    raf.current=requestAnimationFrame(()=>{const r=(e.currentTarget as HTMLDivElement).getBoundingClientRect();setPan({x:parseFloat(((e.clientX-r.left)/r.width*100).toFixed(1)),y:parseFloat(((e.clientY-r.top)/r.height*100).toFixed(1))});});
  };
  return(
    <div className="relative overflow-hidden" style={{minHeight:280,cursor:member.image?(zoomed?'zoom-out':'zoom-in'):'default'}} onClick={click} onMouseMove={move}>
      {member.image?<>
        <img src={member.image} alt={member.name} className="absolute inset-0 w-full h-full object-cover object-top"
          style={{transition:zoomed?'transform-origin 0.15s':'transform 0.5s cubic-bezier(.16,1,.3,1)',transform:zoomed?'scale(2.4)':'scale(1)',transformOrigin:zoomed?`${pan.x}% ${pan.y}%`:`${origin.x}% ${origin.y}%`}}/>
        {!zoomed&&<div className="absolute bottom-14 right-3 z-20 px-2.5 py-1 rounded-full text-white text-[9px] font-bold" style={{background:'rgba(0,0,0,0.5)',backdropFilter:'blur(8px)'}}>🔍 Tap to zoom</div>}
        {zoomed&&<div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full text-white text-[9px] font-bold" style={{background:'rgba(0,0,0,0.6)',backdropFilter:'blur(8px)'}}>Move · tap out</div>}
      </>:<div className="absolute inset-0 flex items-end justify-start" style={{background:member.placeholderBg}}><span className="font-grotesk font-black" style={{fontSize:120,color:'rgba(255,255,255,0.1)',lineHeight:1,paddingLeft:12,paddingBottom:36}}>{member.initial}</span></div>}
      <div className="absolute inset-0 pointer-events-none" style={{background:member.cardGradient,opacity:zoomed?0:1,transition:'opacity 0.35s'}}/>
      {member.category&&!zoomed&&<div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[9px] font-black tracking-[2px] text-white" style={{background:`${accent}cc`,backdropFilter:'blur(8px)'}}>{member.category.toUpperCase()}</div>}
      <div className="absolute bottom-0 left-0 right-0 px-5 pb-4 z-10" style={{opacity:zoomed?0:1,transition:'opacity 0.3s'}}>
        <h2 className="font-grotesk font-black text-white text-xl leading-tight mb-0.5">{member.name}</h2>
        <p className="text-xs font-medium" style={{color:'rgba(255,255,255,0.85)'}}>{member.role}</p>
      </div>
    </div>
  );
}

/* ── Full Popup ── */
function MemberPopup({member,idx,onClose}:{member:TeamMember;idx:number;onClose:()=>void}) {
  const accent=ac(idx);
  useEffect(()=>{
    const fn=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};
    document.addEventListener('keydown',fn);
    document.body.style.overflow='hidden';
    return()=>{document.removeEventListener('keydown',fn);document.body.style.overflow='';};
  },[onClose]);
  return createPortal(
    <div onClick={e=>{if(e.target===e.currentTarget)onClose();}}
      style={{position:'fixed',top:0,left:0,width:'100%',height:'100%',zIndex:99999,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(15,13,10,0.76)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)',animation:'bdIn 0.25s ease',padding:16,boxSizing:'border-box' as const}}>
      <div onClick={e=>e.stopPropagation()}
        style={{position:'relative',width:'100%',maxWidth:720,borderRadius:20,overflow:'hidden',background:'var(--bg2)',boxShadow:'0 32px 80px rgba(15,13,10,0.5)',animation:'ppIn 0.35s cubic-bezier(.16,1,.3,1)',maxHeight:'90vh',overflowY:'auto'}}>
        <button onClick={onClose} className="absolute top-3 right-3 z-20 w-8 h-8 rounded-xl flex items-center justify-center" style={{background:'var(--bg3)',color:'var(--text2)',transition:'all 0.2s'}} onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.background=accent;(e.currentTarget as HTMLButtonElement).style.color='#fff';}} onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.background='var(--bg3)';(e.currentTarget as HTMLButtonElement).style.color='var(--text2)';}}>
          <X className="w-3.5 h-3.5"/>
        </button>
        <div className="grid md:grid-cols-2">
          <ImagePanel member={member} accent={accent}/>
          <div className="p-5 flex flex-col gap-3">
            <div className="h-1 w-12 rounded-full" style={{background:accent}}/>
            {member.qualification&&<div className="p-3 rounded-xl" style={{background:'var(--bg)',border:'1px solid var(--border)'}}><div className="flex items-center gap-2 mb-1.5"><div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{background:`${accent}18`}}><GraduationCap className="w-3 h-3" style={{color:accent}}/></div><span className="text-[8px] font-black tracking-[2px]" style={{color:'var(--text3)'}}>QUALIFICATION</span></div><p className="text-xs font-semibold font-grotesk" style={{color:'var(--text)'}}>{member.qualification}</p></div>}
            {member.currentPosition&&<div className="p-3 rounded-xl" style={{background:'var(--bg)',border:'1px solid var(--border)'}}><div className="flex items-center gap-2 mb-1.5"><div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{background:`${accent}18`}}><Briefcase className="w-3 h-3" style={{color:accent}}/></div><span className="text-[8px] font-black tracking-[2px]" style={{color:'var(--text3)'}}>CURRENT POSITION</span></div><p className="text-xs font-semibold font-grotesk" style={{color:'var(--text)'}}>{member.currentPosition}</p></div>}
            <div className="p-3 rounded-xl" style={{background:`${accent}10`,border:`1px solid ${accent}28`}}><div className="flex items-center gap-2 mb-1.5"><div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{background:`${accent}18`}}><MapPin className="w-3 h-3" style={{color:accent}}/></div><span className="text-[8px] font-black tracking-[2px]" style={{color:accent}}>ROLE AT STARK</span></div><p className="text-xs font-bold font-grotesk" style={{color:'var(--text)'}}>{member.role}</p></div>
            {member.bio&&<div><div className="text-[8px] font-black tracking-[2px] mb-1" style={{color:'var(--text3)'}}>ABOUT</div><p className="text-xs leading-relaxed" style={{color:'var(--text2)'}}>{member.bio}</p></div>}
            <div className="flex gap-2 mt-auto flex-wrap">
              {member.linkedin&&<a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold" style={{background:`${accent}14`,color:accent,border:`1px solid ${accent}28`,transition:'all 0.2s'}} onMouseEnter={e=>{(e.currentTarget as HTMLAnchorElement).style.background=accent;(e.currentTarget as HTMLAnchorElement).style.color='#fff';}} onMouseLeave={e=>{(e.currentTarget as HTMLAnchorElement).style.background=`${accent}14`;(e.currentTarget as HTMLAnchorElement).style.color=accent;}}><Linkedin className="w-3 h-3"/>LinkedIn</a>}
              {member.instagram&&<a href={member.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold" style={{background:`${accent}14`,color:accent,border:`1px solid ${accent}28`,transition:'all 0.2s'}} onMouseEnter={e=>{(e.currentTarget as HTMLAnchorElement).style.background=accent;(e.currentTarget as HTMLAnchorElement).style.color='#fff';}} onMouseLeave={e=>{(e.currentTarget as HTMLAnchorElement).style.background=`${accent}14`;(e.currentTarget as HTMLAnchorElement).style.color=accent;}}><Instagram className="w-3 h-3"/>Instagram</a>}
              {member.email&&<a href={`mailto:${member.email}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold" style={{background:`${accent}14`,color:accent,border:`1px solid ${accent}28`,transition:'all 0.2s'}} onMouseEnter={e=>{(e.currentTarget as HTMLAnchorElement).style.background=accent;(e.currentTarget as HTMLAnchorElement).style.color='#fff';}} onMouseLeave={e=>{(e.currentTarget as HTMLAnchorElement).style.background=`${accent}14`;(e.currentTarget as HTMLAnchorElement).style.color=accent;}}><Mail className="w-3 h-3"/>Email</a>}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ── Main ──
   Portrait cards in a staggered wall. Photos sit in black & white and
   come to colour on hover; a click opens the full profile popup.     */
export default function Team() {
  const [team, setTeam]         = useState<TeamMember[]>([]);
  const [status, setStatus]     = useState<'loading'|'ready'|'error'>('loading');
  const [selected, setSelected] = useState<number|null>(null);
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    getDocs(query(collection(db,'members'),orderBy('Priority','asc')))
      .then(snap => {
        setTeam(snap.docs.map((doc,i) => {
          const d = doc.data();
          return { name:d.Name||'Team Member', role:d.Role||'Member', image:d.Image||'', bio:d.Bio||'', category:d.Category||'',
            qualification:d.Qualification||'', currentPosition:d.CurrentPosition||'', linkedin:d.LinkedIn||'', instagram:d.Instagram||'',
            email:d.Email||'', priority:d.Priority??999, initial:(d.Name||'U')[0].toUpperCase(), placeholderBg:pbg(i), cardGradient:cg(i) };
        }));
        setStatus('ready');
      })
      .catch(err => { console.error('Error loading team:', err); setStatus('error'); });
  }, []);

  /* cards rise in as they scroll into view */
  useEffect(() => {
    const obs = new IntersectionObserver(
      es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.12 }
    );
    secRef.current?.querySelectorAll('.reveal').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [team]);

  return (
    <section ref={secRef} className="relative overflow-hidden pt-28 pb-28 px-5 lg:px-10" style={{ backgroundColor:'var(--bg)' }}>
      <style>{`
        @keyframes bdIn{from{opacity:0}to{opacity:1}}
        @keyframes ppIn{from{opacity:0;transform:scale(0.93) translateY(18px)}to{opacity:1;transform:scale(1) translateY(0)}}
        /* stagger: every second card sits lower (2 and 4 columns both alternate) */
        @media (min-width: 640px) { .team-wall > :nth-child(even) { margin-top: 56px; } }
        .member-card img { filter: grayscale(100%) contrast(1.05); transform: scale(1.02);
          transition: filter .5s ease, transform .7s cubic-bezier(.16,1,.3,1); }
        .member-card { transition: transform .25s cubic-bezier(.34,1.56,.64,1), box-shadow .25s ease; }
        .member-card:hover { transform: translate(-3px,-3px); box-shadow: 10px 10px 0 var(--ink) !important; }
        .member-card:hover img, .member-card:focus-visible img { filter: none; transform: scale(1.08); }
        .member-card .card-bar { transform: scaleX(0); transform-origin: left; transition: transform .45s cubic-bezier(.16,1,.3,1); }
        .member-card:hover .card-bar, .member-card:focus-visible .card-bar { transform: scaleX(1); }
        .member-card .card-cta { opacity: 0; transform: translateY(6px); transition: opacity .3s, transform .3s; }
        .member-card:hover .card-cta, .member-card:focus-visible .card-cta { opacity: 1; transform: none; }
        .member-card:focus-visible { outline: 2px solid var(--orange); outline-offset: 4px; }
        @media (hover: none) { .member-card img { filter: none; } .member-card .card-cta { opacity: 1; transform: none; } }
      `}</style>

      {/* orange glow behind the heading */}
      <div aria-hidden className="absolute pointer-events-none"
        style={{ top: -120, right: '-10%', width: 620, height: 620, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,107,26,0.22), transparent 65%)' }} />

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 reveal">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] font-bold tracking-[2px] mb-6"
              style={{ background:'var(--orange3)', color:'var(--orange)', border:'1px solid var(--orange4)' }}>
              ◆ WHO MADE IT
            </div>
            <h1 className="font-hero" style={{ fontSize:'clamp(48px,8vw,112px)', color:'var(--text)' }}>
              MEET THE<br /><span style={{ color:'var(--orange)' }}>TEAM.</span>
            </h1>
          </div>
          <div className="lg:max-w-sm lg:pb-3">
            <p className="text-base leading-relaxed mb-5" style={{ color:'var(--text3)' }}>
              Engineers, designers and trainers who take your idea from the first sketch to a working product.
            </p>
            {status === 'ready' && team.length > 0 && (
              <div className="flex items-baseline gap-3">
                <span className="font-hero" style={{ fontSize: 52, color:'var(--text)' }}>{team.length}</span>
                <span className="text-xs font-bold uppercase" style={{ letterSpacing:'0.16em', color:'var(--text3)' }}>people on the bench</span>
              </div>
            )}
          </div>
        </div>

        {status === 'loading' && (
          <div className="team-wall grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6" aria-busy="true" aria-label="Loading team">
            {[0,1,2,3].map(i => <div key={i} className="rounded-3xl animate-pulse" style={{ aspectRatio:'3 / 4', background:'var(--bg2)' }} />)}
          </div>
        )}

        {status === 'error' && (
          <div className="text-center py-16 rounded-3xl" style={{ background:'var(--bg2)', border:'1px solid var(--border)' }}>
            <p className="font-grotesk font-bold text-lg" style={{ color:'var(--text)' }}>The team could not be loaded</p>
            <p className="text-sm mt-1" style={{ color:'var(--text3)' }}>Please check your connection and reload the page.</p>
          </div>
        )}

        {status === 'ready' && (
          <div className="team-wall grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 pb-14">
            {team.map((m, i) => (
              <button
                key={m.name + i} type="button" onClick={() => setSelected(i)}
                aria-label={`${m.name}, ${m.role} — view profile`}
                className={`member-card reveal rd${(i % 4) + 1} group relative block w-full text-left rounded-3xl overflow-hidden`}
                style={{ aspectRatio:'3 / 4', background: m.placeholderBg, border:'4px solid var(--ink)', boxShadow:'6px 6px 0 var(--ink)', cursor:'pointer' }}
              >
                {m.image ? (
                  <img src={m.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top" />
                ) : (
                  <span aria-hidden className="absolute inset-0 flex items-center justify-center font-hero"
                    style={{ fontSize: 120, color:'rgba(255,255,255,0.14)' }}>{m.initial}</span>
                )}

                {/* number */}
                <span aria-hidden className="absolute top-3 left-4 font-hero" style={{ fontSize: 22, color:'#fff', textShadow:'0 2px 10px rgba(0,0,0,0.5)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {m.category && (
                  <span className="absolute top-3.5 right-3 px-2.5 py-1 rounded-full text-[9px] font-bold tracking-[1.5px]"
                    style={{ background:'var(--orange)', color:'var(--ink)' }}>
                    {m.category.toUpperCase()}
                  </span>
                )}

                {/* name plate */}
                <div className="absolute inset-x-0 bottom-0 p-4 lg:p-5 pt-16"
                  style={{ background:'linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.55) 55%, transparent)' }}>
                  <div className="card-bar h-[3px] w-12 mb-3 rounded-full" style={{ background:'var(--orange)' }} />
                  <div className="font-grotesk font-bold text-white leading-tight" style={{ fontSize:'clamp(15px,1.6vw,20px)' }}>{m.name}</div>
                  <div className="text-xs mt-1" style={{ color:'var(--orange)' }}>{m.role}</div>
                  <div className="card-cta text-[11px] font-bold uppercase mt-3 text-white" style={{ letterSpacing:'0.14em' }}>View profile →</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected !== null && <MemberPopup member={team[selected]} idx={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
