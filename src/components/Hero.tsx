import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Link } from 'react-router-dom';
import { useServices, shortName, serviceIcon } from '../useServices';

const START_FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLSeroqFJS2JF4nDOCfTm4sSG4zYFPfz_xYjAjatxEpOlajwVCw/viewform';

/* ── Floating service cards ──────────────────────────────────
   Every service in Firestore becomes a card hanging in 3D space.
   Each one bobs on its own timing, and the whole cluster leans
   toward the pointer (deeper cards move more).                   */
type Look = 'dark' | 'white' | 'orange';
type Spot = { x: number; y: number; rot: number; depth: number; big?: boolean };
const SPOTS: Spot[] = [
  { x: 36, y: 2,  rot:  4, depth: 1.0, big: true },
  { x: 4,  y: 10, rot: -9, depth: 0.5 },
  { x: 72, y: 14, rot:  8, depth: 0.6 },
  { x: 12, y: 42, rot:  6, depth: 0.9, big: true },
  { x: 55, y: 40, rot: -6, depth: 0.7 },
  { x: 0,  y: 74, rot: -5, depth: 0.4 },
  { x: 38, y: 72, rot:  7, depth: 0.8 },
  { x: 74, y: 68, rot: -9, depth: 0.5 },
  { x: 82, y: 42, rot: 12, depth: 0.3 },
];

const LOOK: Record<Look, { bg: string; border: string; icon: string; text: string; sub: string }> = {
  dark:   { bg: 'var(--ink)', border: 'var(--ink)', icon: 'var(--orange)', text: '#fff', sub: 'rgba(255,255,255,0.45)' },
  white:  { bg: '#ffffff',                                 border: 'var(--ink)',             icon: 'var(--orange2)', text: 'var(--ink)', sub: '#6b645b' },
  orange: { bg: 'var(--orange)',                           border: 'var(--ink)',             icon: 'var(--ink)',   text: 'var(--ink)', sub: 'rgba(11,10,9,0.6)' },
};

/* an equal share of each colour (3 · 3 · 3 for nine cards), in random order */
function balancedLooks(n: number): Look[] {
  const order: Look[] = ['white', 'dark', 'orange'];
  const list = Array.from({ length: n }, (_, i) => order[i % 3]);
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
/* reshuffle so every card ends up a different colour from the one it had */
function nextLooks(prev: Look[]): Look[] {
  let best = balancedLooks(prev.length), bestSame = Infinity;
  for (let t = 0; t < 60; t++) {
    const cand = balancedLooks(prev.length);
    const same = cand.filter((l, i) => l === prev[i]).length;
    if (same < bestSame) { best = cand; bestSame = same; }
    if (same === 0) break;
  }
  return best;
}

function FloatingCards({ titles }: { titles: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const count = Math.min(titles.length, SPOTS.length);
  const [looks, setLooks] = useState<Look[]>(() => balancedLooks(count));

  /* new colour order when the services arrive, then every 3.5 s (not with reduced motion) */
  useEffect(() => {
    setLooks(balancedLooks(count));
    if (count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setLooks(prev => nextLooks(prev.length === count ? prev : balancedLooks(count))), 3500);
    return () => clearInterval(t);
  }, [count]);

  /* pointer parallax — writes two CSS variables, no re-render */
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', String((e.clientX - (r.left + r.width / 2)) / r.width));
        el.style.setProperty('--my', String((e.clientY - (r.top + r.height / 2)) / r.height));
      });
    };
    window.addEventListener('pointermove', move);
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={box} className="relative w-full" style={{ height: 540, perspective: 1200 }}>
      {/* glow the cards float in */}
      <div aria-hidden className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,106,0,0.25), transparent 62%)' }} />

      {titles.slice(0, SPOTS.length).map((title, i) => {
        const p = SPOTS[i];
        const l = LOOK[looks[i] ?? 'dark'];
        const Icon = serviceIcon(title);
        const w = p.big ? 196 : 152;
        return (
          <Link
            key={title} to="/services" aria-label={`${title} — view services`}
            className="float-card absolute block"
            style={{
              left: `${p.x}%`, top: `${p.y}%`, width: w, zIndex: Math.round(p.depth * 10),
              ['--d' as any]: p.depth, ['--r' as any]: `${p.rot}deg`,
              animationDuration: `${5 + (i % 4) * 0.9}s`, animationDelay: `${-i * 0.7}s`,
            }}
          >
            <div className="rounded-2xl p-4"
              style={{
                backgroundColor: l.bg, border: `3px solid ${l.border}`,
                boxShadow: '5px 5px 0 var(--ink)',
                transition: 'background-color .7s ease, transform .3s ease',
              }}>
              <div className="flex items-start justify-between mb-5">
                <Icon aria-hidden style={{ width: p.big ? 34 : 26, height: p.big ? 34 : 26, color: l.icon, transition: 'color .7s ease' }} strokeWidth={1.6} />
                <span className="font-hero" style={{ fontSize: p.big ? 26 : 20, color: l.sub, lineHeight: 1, transition: 'color .7s ease' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <div className="font-grotesk font-bold leading-tight" style={{ fontSize: p.big ? 18 : 14, color: l.text, transition: 'color .7s ease' }}>{title}</div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default function Hero() {
  const services = useServices();                       // live from Firestore
  const names    = services.map(s => shortName(s.title));
  const [reviewCount, setReviewCount] = useState(0);
  const [avgRating, setAvgRating]     = useState<number | null>(null);

  /* live review count + average rating */
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'reviews'), snap => {
      setReviewCount(snap.size);
      if (snap.size === 0) { setAvgRating(null); return; }
      const total = snap.docs.reduce((sum, d) => {
        const r = d.data().rating;
        return sum + (typeof r === 'number' ? r : 0);
      }, 0);
      setAvgRating(Math.round((total / snap.size) * 10) / 10);
    });
    return () => unsub();
  }, []);

  const stats = [
    { value: '100+',                                          label: 'Projects delivered' },
    { value: `${reviewCount}+`,                               label: 'Happy clients', live: true },
    { value: services.length ? String(services.length) : '—', label: 'Services offered' },
    { value: avgRating !== null ? avgRating.toFixed(1) : '—', label: 'Client rating', star: true, live: true },
  ];

  return (
    <section className="relative overflow-hidden pt-[68px]" style={{ backgroundColor: 'var(--bg)' }}>

      {/* ── Service ticker ── */}
      <div className="relative z-10 overflow-hidden py-2.5" style={{ background: 'var(--orange)' }}>
        <div className="inline-flex gap-10 whitespace-nowrap marquee-track">
          {[...names, ...names, ...names].map((s, i) => (
            <span key={i} className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[1.5px] uppercase" style={{ color: 'var(--ink)' }}>
              <span className="opacity-60">✦</span> {s}
            </span>
          ))}
        </div>
      </div>

      {/* backdrop: orange light behind the board + a faint dot grid */}
      <div aria-hidden className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 50% 55% at 76% 45%, rgba(255,106,0,0.2), transparent 70%)',
        }} />

      {/* ── Main hero ── */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-10 py-14 lg:py-20 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 items-center lg:min-h-[calc(100vh-96px)]">

        {/* Left */}
        <div>
          <div
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] font-bold tracking-[2px] mb-7 hero-fade d1"
            style={{ background: 'var(--orange3)', color: 'var(--orange)', border: '1px solid var(--orange4)' }}
          >
            <span className="relative flex w-2 h-2">
              <span className="ping-dot absolute inline-flex w-full h-full rounded-full opacity-75" style={{ background: 'var(--orange)' }} />
              <span className="relative inline-flex w-2 h-2 rounded-full" style={{ background: 'var(--orange)' }} />
            </span>
            AI-POWERED PROJECT DEVELOPMENT
          </div>

          {/* the name, as big as it will go */}
          <div aria-hidden className="font-hero hero-fade d2" style={{ fontSize: 'clamp(72px,8.6vw,126px)', color: 'var(--text)' }}>
            STARK
          </div>
          <div aria-hidden className="font-grotesk font-bold hero-fade d2 mt-2 mb-7"
            style={{ fontSize: 'clamp(15px,2.3vw,28px)', letterSpacing: '0.42em', color: 'var(--orange)' }}>
            INNOVATIONZ
          </div>

          <h1 className="font-grotesk font-bold uppercase mb-4 hero-fade d3"
            style={{ fontSize: 'clamp(17px,1.9vw,24px)', letterSpacing: '0.14em', color: 'var(--text)', lineHeight: 1.35 }}>
            <span className="sr-only">Stark InnovationZ — </span>
            The team that turns ideas into reality.
          </h1>

          <p className="text-base leading-relaxed max-w-md mb-9 hero-fade d3" style={{ color: 'var(--text3)' }}>
            We build hardware, software, 3D designs and more — end-to-end project development
            with expert engineers. Turn your concept into a working product.
          </p>

          <div className="flex flex-wrap gap-3 hero-fade d4">
            <a
              href={START_FORM} target="_blank" rel="noopener noreferrer"
              className="kbtn inline-flex items-center gap-2 font-extrabold text-sm tracking-wide"
              style={{ padding: '14px 28px', borderRadius: 16, color: 'var(--ink)', background: 'var(--orange)' }}
            >
              GET STARTED <ArrowUpRight className="w-4 h-4" />
            </a>
            <Link
              to="/services"
              className="kbtn inline-flex items-center gap-2 font-extrabold text-sm"
              style={{ padding: '14px 28px', borderRadius: 16, color: 'var(--ink)', background: '#fff' }}
            >
              Explore Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right — floating service cards (the ticker already lists services on small screens) */}
        <div className="hidden md:block hero-fade d4">
          <FloatingCards titles={services.map(s => s.title)} />
        </div>
      </div>

      {/* ── White stat band ── */}
      <div className="relative z-10" style={{ background: 'var(--ink)', color: '#fff' }}>
        <dl className="max-w-7xl mx-auto px-5 lg:px-10 py-9 grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-6">
          {stats.map(s => (
            <div key={s.label}>
              <dd className="font-hero flex items-center gap-2" style={{ fontSize: 'clamp(34px,4.4vw,58px)', color: '#fff' }}>
                {s.value}
                {s.star && <span style={{ color: 'var(--orange)', fontSize: '0.55em' }}>★</span>}
                {s.live && (
                  <span className="relative flex w-2.5 h-2.5 ml-1" title="Live from our reviews">
                    <span className="ping-dot absolute inline-flex w-full h-full rounded-full opacity-75" style={{ background: '#16a34a' }} />
                    <span className="relative inline-flex w-2.5 h-2.5 rounded-full" style={{ background: '#16a34a' }} />
                  </span>
                )}
              </dd>
              <dt className="text-xs font-bold uppercase mt-2" style={{ letterSpacing: '0.14em', color: 'rgba(255,255,255,0.72)' }}>{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
