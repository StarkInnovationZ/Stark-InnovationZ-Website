import { useCallback, useEffect, useRef, useState } from 'react';

interface LandingPageProps {
  onEnter: () => void;
}

/* The intro, about 3 seconds:
   1. the five letters of STARK drop in as cards (orange / white / black) and bounce
   2. INNOVATIONZ types out under them
   3. a counter runs 0 → 100 while a status line names what the team does
   4. the screen splits across the middle and the halves slide away, revealing the site
   Click or any key skips; Reduce Motion skips it straight away. */

const LETTERS = ['S', 'T', 'A', 'R', 'K'];
const LOOK = [
  { bg: '#FF6A00', fg: '#111' },
  { bg: '#ffffff', fg: '#111' },
  { bg: '#111111', fg: '#FF6A00' },
  { bg: '#FF6A00', fg: '#111' },
  { bg: '#ffffff', fg: '#111' },
];
const TILT = [-7, 4, -3, 6, -5];
const STATUS = ['Wiring circuits', 'Writing code', 'Modelling parts', 'Printing prototypes', 'Ready'];
const WORD = 'INNOVATIONZ';
const RUN = 2600;   // ms until the doors open
const OPEN = 750;   // ms the doors take

export default function LandingPage({ onEnter }: LandingPageProps) {
  const [pct, setPct]         = useState(0);
  const [typed, setTyped]     = useState(0);
  const [opening, setOpening] = useState(false);
  const done = useRef(false);

  const open = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setPct(100); setTyped(WORD.length);
    setOpening(true);
    setTimeout(onEnter, OPEN);
  }, [onEnter]);

  /* counter + typing, driven by one clock */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { done.current = true; onEnter(); return; }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = now - start;
      setPct(Math.min(100, Math.round((t / RUN) * 100)));
      setTyped(Math.max(0, Math.min(WORD.length, Math.floor((t - 650) / 55))));
      if (t < RUN) raf = requestAnimationFrame(tick); else open();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, onEnter]);

  /* any key skips */
  useEffect(() => {
    const onKey = () => open();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const status = STATUS[Math.min(STATUS.length - 1, Math.floor((pct / 100) * (STATUS.length - 1) + 0.0001))];
  const door = (side: 'top' | 'bottom') => ({
    position: 'absolute' as const, left: 0, right: 0, height: '50%',
    [side]: 0, background: '#1a1a1a', overflow: 'hidden' as const,
    transform: opening ? `translateY(${side === 'top' ? '-100%' : '100%'})` : 'translateY(0)',
    transition: `transform ${OPEN}ms cubic-bezier(.77,0,.18,1)`,
  });

  return (
    <div className="fixed inset-0 z-[999] cursor-pointer select-none" onClick={open}
      role="button" aria-label="Skip intro" tabIndex={-1}>
      <style>{`
        @keyframes lpDrop {
          0%   { transform: translateY(-120vh) rotate(var(--t)); }
          70%  { transform: translateY(14px) rotate(var(--t)); }
          85%  { transform: translateY(-6px) rotate(var(--t)); }
          100% { transform: translateY(0) rotate(var(--t)); }
        }
        @keyframes lpCaret { 50% { opacity: 0; } }
        @keyframes lpFade  { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      `}</style>

      {/* two doors; each holds the same full-screen scene, clipped to its half, so it splits clean through the middle */}
      {(['top', 'bottom'] as const).map(side => (
        <div key={side} style={door(side)} aria-hidden={side === 'bottom' ? true : undefined}>
          <div className="absolute left-0 right-0 flex flex-col items-center justify-center"
            style={{ height: '100vh', [side]: 0, background: 'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(255,106,0,0.16), transparent 70%), #1a1a1a' }}>

            {/* STARK as five cards */}
            <div className="flex gap-2 sm:gap-4 mb-6" role="img" aria-label="Stark">
              {LETTERS.map((ch, i) => (
                <div key={ch}
                  className="flex items-center justify-center font-hero"
                  style={{
                    ['--t' as any]: `${TILT[i]}deg`,
                    width: 'clamp(52px, 13vw, 128px)', height: 'clamp(64px, 16vw, 156px)',
                    fontSize: 'clamp(38px, 10vw, 104px)', lineHeight: 1,
                    background: LOOK[i].bg, color: LOOK[i].fg,
                    border: '3px solid #000', borderRadius: 'clamp(10px, 2vw, 20px)',
                    boxShadow: '6px 6px 0 #000',
                    animation: `lpDrop .7s cubic-bezier(.3,.9,.4,1) ${i * 0.09}s both`,
                  }}>
                  {ch}
                </div>
              ))}
            </div>

            {/* INNOVATIONZ types out */}
            <div className="font-grotesk font-extrabold flex items-center"
              style={{ fontSize: 'clamp(16px, 3.4vw, 34px)', letterSpacing: '0.42em', color: '#FF6A00', height: '1.4em', paddingLeft: '0.42em' }}>
              {WORD.slice(0, typed)}
              <span aria-hidden style={{ display: 'inline-block', width: 3, height: '0.9em', marginLeft: 4, background: '#FF6A00',
                animation: 'lpCaret .8s step-end infinite' }} />
            </div>

            <p className="mt-4 text-[11px] sm:text-xs font-bold uppercase"
              style={{ letterSpacing: '0.32em', color: 'rgba(255,255,255,0.45)', animation: 'lpFade .6s ease 1.2s both' }}>
              Innovate · Build · Deliver
            </p>

            {/* counter + status, bottom corners */}
            <div className="absolute left-5 right-5 sm:left-10 sm:right-10 bottom-6 sm:bottom-9 flex items-end justify-between">
              <div className="text-[11px] sm:text-xs font-bold uppercase" style={{ letterSpacing: '0.2em', color: 'rgba(255,255,255,0.55)' }}>
                {status}{pct < 100 ? '…' : ''}
                <div className="mt-2 text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>Click to skip</div>
              </div>
              <div className="font-hero tabular-nums" style={{ fontSize: 'clamp(44px, 9vw, 96px)', color: '#fff', lineHeight: 0.85 }}>
                {String(pct).padStart(3, '0')}<span style={{ color: '#FF6A00' }}>%</span>
              </div>
            </div>

            {/* thin progress line along the very bottom */}
            <div className="absolute left-0 bottom-0 h-[3px]" style={{ width: `${pct}%`, background: '#FF6A00' }} />
          </div>
        </div>
      ))}

    </div>
  );
}
