import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useServices, serviceIcon } from '../useServices';

/* A ring of service cards standing on a lit stage.
   The front card is flat and readable; the others turn away in 3D.
   Arrows, dots, click-a-side-card, swipe and ← → keys all rotate it. */
export default function ServiceCarousel() {
  const services = useServices();
  const n = services.length;
  const [active, setActive] = useState(0);
  const [narrow, setNarrow] = useState(typeof window !== 'undefined' && window.innerWidth < 640);
  const hovering = useRef(false);
  const dragX    = useRef<number | null>(null);

  const go = useCallback((dir: number) => { if (n) setActive(a => (a + dir + n) % n); }, [n]);

  useEffect(() => {
    const fn = () => setNarrow(window.innerWidth < 640);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  /* slow auto-rotate; stops while the pointer is on it or motion is reduced */
  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => { if (!hovering.current) go(1); }, 4200);
    return () => clearInterval(t);
  }, [n, go]);

  if (n === 0) return null;

  const CARD_W = narrow ? 230 : 290;
  const CARD_H = narrow ? 330 : 390;
  const STEP   = narrow ? 150 : 240;          // sideways distance between neighbours
  const current = services[active];

  return (
    <section className="relative overflow-hidden py-20" style={{ backgroundColor: 'var(--bg-alt)', borderBottom: '3px solid var(--ink)' }}
      aria-roledescription="carousel" aria-label="Our services">

      <div className="relative z-10 max-w-7xl mx-auto px-5 lg:px-10 mb-6 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[11px] font-bold tracking-[2px] mb-5"
          style={{ background: 'var(--orange3)', color: 'var(--orange)', border: '1px solid var(--orange4)' }}>
          ◆ WHAT WE BUILD
        </div>
        <h2 className="font-hero" style={{ fontSize: 'clamp(32px,5vw,66px)', color: 'var(--text)' }}>
          ONE TEAM. <span style={{ color: 'var(--orange)' }}>EVERY PART.</span>
        </h2>
      </div>

      {/* stage */}
      <div
        className="relative mx-auto select-none"
        style={{ height: CARD_H + 90, perspective: 1400, touchAction: 'pan-y' }}
        tabIndex={0}
        onKeyDown={e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}
        onMouseEnter={() => { hovering.current = true; }}
        onMouseLeave={() => { hovering.current = false; dragX.current = null; }}
        onPointerDown={e => { dragX.current = e.clientX; }}
        onPointerUp={e => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          dragX.current = null;
          if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
        }}
      >
        {/* the lit floor the cards stand on */}
        <div aria-hidden className="absolute left-1/2 pointer-events-none"
          style={{
            bottom: 0, width: 'min(920px, 96vw)', height: 150, transform: 'translateX(-50%)',
            background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(255,107,26,0.42), rgba(255,107,26,0.08) 55%, transparent 72%)',
            filter: 'blur(6px)',
          }} />
        <div aria-hidden className="absolute left-1/2 pointer-events-none"
          style={{
            bottom: 54, width: 'min(760px, 90vw)', height: 2, transform: 'translateX(-50%)',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
          }} />

        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          {services.map((svc, i) => {
            /* shortest way round the ring */
            let off = i - active;
            if (off > n / 2)  off -= n;
            if (off < -n / 2) off += n;
            const abs  = Math.abs(off);
            const show = abs <= 2;
            const Icon = serviceIcon(svc.title);
            const front = off === 0;

            return (
              <div
                key={svc.title}
                role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}: ${svc.title}`}
                aria-hidden={!front}
                onClick={() => { if (!front) setActive(i); }}
                className="absolute rounded-3xl overflow-hidden flex flex-col"
                style={{
                  left: '50%', top: 20, width: CARD_W, height: CARD_H, marginLeft: -CARD_W / 2,
                  transform: `translateX(${off * STEP}px) translateZ(${front ? 40 : -abs * 190}px) rotateY(${off * -32}deg)`,
                  opacity: show ? (front ? 1 : abs === 1 ? 0.95 : 0.6) : 0,
                  pointerEvents: show ? 'auto' : 'none',
                  zIndex: 10 - abs,
                  cursor: front ? 'default' : 'pointer',
                  transition: 'transform .7s cubic-bezier(.16,1,.3,1), opacity .5s ease, background .4s ease',
                  background: front ? 'var(--paper)' : 'var(--bg2)',
                  border: '4px solid var(--ink)',
                  boxShadow: front ? '8px 8px 0 var(--ink)' : '4px 4px 0 var(--ink)',
                  color: front ? 'var(--ink)' : 'var(--text)',
                }}
              >
                {/* art: the service photo, or the icon on orange when there is none */}
                <div className="relative flex-1 flex items-center justify-center overflow-hidden"
                  style={{ background: front ? 'var(--orange)' : 'transparent' }}>
                  {svc.image && (
                    <>
                      <img src={svc.image} alt="" loading="lazy" draggable={false}
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ filter: front ? 'none' : 'grayscale(80%) brightness(0.75)', transition: 'filter .6s ease' }} />
                      <div aria-hidden className="absolute inset-0"
                        style={{ background: front
                          ? 'linear-gradient(to top, rgba(255,107,26,0.55), transparent 55%)'
                          : 'linear-gradient(to top, rgba(0,0,0,0.45), transparent 60%)' }} />
                    </>
                  )}
                  <span aria-hidden className="font-hero absolute"
                    style={{ right: 10, top: 6, fontSize: 84, color: svc.image ? 'rgba(255,255,255,0.85)' : front ? 'rgba(11,10,9,0.14)' : 'rgba(255,255,255,0.1)',
                      textShadow: svc.image ? '0 4px 18px rgba(0,0,0,0.45)' : undefined }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {svc.image ? (
                    <span aria-hidden className="absolute left-4 bottom-4 w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{ background: front ? 'var(--paper)' : 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)' }}>
                      <Icon style={{ width: 22, height: 22, color: front ? 'var(--orange2)' : 'var(--orange)' }} strokeWidth={1.8} />
                    </span>
                  ) : (
                    <Icon aria-hidden style={{ width: narrow ? 64 : 84, height: narrow ? 64 : 84, color: front ? 'var(--ink)' : 'var(--orange)' }} strokeWidth={1.4} />
                  )}
                </div>

                {/* caption */}
                <div className="p-5">
                  <div className="text-[10px] font-bold uppercase mb-1.5"
                    style={{ letterSpacing: '0.18em', color: front ? 'var(--orange2)' : 'var(--text3)' }}>
                    Service
                  </div>
                  <h3 className="font-grotesk font-bold leading-tight" style={{ fontSize: narrow ? 19 : 22 }}>{svc.title}</h3>
                  {front && svc.description && (
                    <p className="text-[13px] leading-relaxed mt-2"
                      style={{ color: '#4a443c', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {svc.description}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* control pill */}
      <div className="relative z-10 flex flex-col items-center gap-4 mt-2 px-5">
        <div className="inline-flex items-center gap-1 p-1.5 rounded-full"
          style={{ background: 'var(--ink)', boxShadow: 'var(--press)' }}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous service"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-[#FF6A00] hover:text-black"
            style={{ color: '#fff' }}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-grotesk font-bold text-sm text-center px-3" style={{ minWidth: narrow ? 150 : 210, color: '#fff' }} aria-live="polite">
            {current.title}
          </span>
          <button type="button" onClick={() => go(1)} aria-label="Next service"
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-[#FF6A00] hover:text-black"
            style={{ color: '#fff' }}>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {services.map((svc, i) => (
            <button key={svc.title} type="button" onClick={() => setActive(i)}
              aria-label={`Show ${svc.title}`} aria-current={i === active}
              className="flex items-center justify-center" style={{ width: 22, height: 22 }}>
              <span className="block rounded-full transition-all duration-300"
                style={{ width: i === active ? 18 : 6, height: 6, background: i === active ? 'var(--orange)' : 'rgba(255,255,255,0.3)', border: i === active ? '2px solid var(--ink)' : 'none' }} />
            </button>
          ))}
        </div>

        <Link to="/services"
          className="kbtn inline-flex items-center gap-2 font-extrabold text-sm mt-3"
          style={{ padding: '12px 24px', borderRadius: 16, color: 'var(--ink)', background: 'var(--orange)' }}>
          See all services <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
