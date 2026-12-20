import { Menu, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

/* ── Animated running text next to logo ── */
const RUNNING_WORDS = [
  'InnovationZ',
  'Hardware',
  'InnovationZ',
  'Software',
  'InnovationZ',
  'CAD Design',
  'InnovationZ',
  '3D Printing',
  'InnovationZ',
  'Training',
  'InnovationZ',
  'Solutions',
  'InnovationZ',
  'Excellence',
];

function RunningText() {
  const [idx, setIdx]         = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused]   = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (isPaused) return;

    const current = RUNNING_WORDS[idx];

    if (!isDeleting) {
      // typing
      if (displayed.length < current.length) {
        timerRef.current = setTimeout(() => {
          setDisplayed(current.slice(0, displayed.length + 1));
        }, 80);
      } else {
        // fully typed — pause then start deleting
        timerRef.current = setTimeout(() => setIsDeleting(true), 1800);
      }
    } else {
      // deleting
      if (displayed.length > 0) {
        timerRef.current = setTimeout(() => {
          setDisplayed(current.slice(0, displayed.length - 1));
        }, 40);
      } else {
        // done deleting — move to next word
        setIsDeleting(false);
        setIdx(i => (i + 1) % RUNNING_WORDS.length);
      }
    }

    return () => clearTimeout(timerRef.current);
  }, [displayed, isDeleting, idx, isPaused]);

  return (
    <span
      className="font-grotesk font-black"
      style={{
        background: 'linear-gradient(90deg,var(--orange),var(--orange2))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        fontSize: 'inherit',
        minWidth: '120px',
        display: 'inline-block',
      }}
    >
      {displayed}
      {/* blinking cursor */}
      <span
        style={{
          display: 'inline-block',
          width: '2px',
          height: '1em',
          background: 'var(--orange)',
          marginLeft: '2px',
          verticalAlign: 'middle',
          animation: 'cursorBlink 0.9s step-end infinite',
        }}
      />
    </span>
  );
}

export default function Header() {
  const [open, setOpen]         = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  const nav = [
    { path: '/',         label: 'Home' },
    { path: '/services', label: 'Services' },
    { path: '/projects', label: 'Projects' },
    { path: '/gallery',  label: 'Gallery' },
    { path: '/about',    label: 'About Us' },
    { path: '/team',     label: 'Team' },
    { path: '/contact',  label: 'Contact' },
  ];

  const active = (p: string) =>
    location.pathname === p || (p !== '/' && location.pathname.startsWith(p + '/'));

  /* sliding indicator: sits under the current page, follows the pointer while hovering */
  const navRef  = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [bar, setBar] = useState<{ left: number; width: number; show: boolean }>({ left: 0, width: 0, show: false });
  const moveBarTo = (i: number) => {
    const el = linkRefs.current[i], nav = navRef.current;
    if (!el || !nav) return;
    const a = el.getBoundingClientRect(), b = nav.getBoundingClientRect();
    setBar({ left: a.left - b.left + 12, width: a.width - 24, show: true });
  };
  const resetBar = () => {
    const i = nav.findIndex(n => active(n.path));
    if (i >= 0) moveBarTo(i); else setBar(b => ({ ...b, show: false }));
  };
  useEffect(() => {
    resetBar();
    window.addEventListener('resize', resetBar);
    return () => window.removeEventListener('resize', resetBar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);
  /* fonts can change link widths after first paint */
  useEffect(() => { document.fonts?.ready.then(resetBar); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <style>{`
        @keyframes cursorBlink {
          0%,100% { opacity:1; }
          50%      { opacity:0; }
        }
        @keyframes logoSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>

      <header
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? 'rgba(24,24,24,0.94)' : 'rgba(24,24,24,0.82)',
          boxShadow: scrolled ? '0 8px 24px rgba(0,0,0,0.35)' : 'none',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-10 h-[68px] flex items-center justify-between">

          {/* ── Logo + Animated Name ── */}
          <Link to="/" className="flex items-center gap-2.5 group">
            {/* logo image */}
            <div className="relative flex-shrink-0">
              <img
                src="/assets/Logo.png"
                alt="Stark InnovationZ"
                className="w-10 h-10 object-contain transition-all duration-500"
                style={{ background: 'var(--ink)', borderRadius: 8, padding: 2 }}
                onError={e => {
                  // fallback S badge
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                  const fb = e.currentTarget.nextElementSibling as HTMLElement;
                  if (fb) fb.style.display = 'flex';
                }}
              />
              {/* fallback */}
              <div
                className="w-8 h-8 rounded-lg items-center justify-center font-black text-white text-sm"
                style={{ display: 'none', background: 'linear-gradient(135deg,var(--orange),var(--orange2))' }}
              >S</div>
            </div>

            {/* STARK + animated word */}
            <div className="flex items-baseline gap-1.5" style={{ fontSize: '20px', lineHeight: 1 }}>
              <span
                className="font-grotesk font-black tracking-tight"
                style={{ color: 'var(--text)', letterSpacing: '-0.5px' }}
              >
                Stark
              </span>
              <RunningText />
            </div>
          </Link>

          {/* ── Desktop nav ── */}
          <nav ref={navRef} className="hidden md:flex items-center relative h-full" onMouseLeave={resetBar} aria-label="Main">
            {nav.map((item, i) => (
              <Link
                key={item.path}
                to={item.path}
                ref={el => { linkRefs.current[i] = el; }}
                aria-current={active(item.path) ? 'page' : undefined}
                onMouseEnter={() => moveBarTo(i)}
                onFocus={() => moveBarTo(i)}
                onBlur={resetBar}
                className="relative h-full flex items-center px-3 lg:px-4 text-[14px] font-bold transition-colors duration-200 hover:text-white"
                style={{ color: active(item.path) ? '#fff' : 'var(--text3)' }}
              >
                {item.label}
              </Link>
            ))}
            {/* the sliding bar */}
            <span aria-hidden className="absolute bottom-3 h-[3px] rounded-full pointer-events-none"
              style={{
                left: bar.left, width: bar.width, opacity: bar.show ? 1 : 0,
                background: 'var(--orange)', boxShadow: '0 0 12px rgba(255,106,0,0.7)',
                transition: 'left .35s cubic-bezier(.65,0,.35,1), width .35s cubic-bezier(.65,0,.35,1), opacity .2s',
              }} />
          </nav>

          {/* ── CTA + Hamburger ── */}
          <div className="flex items-center gap-3">
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSeroqFJS2JF4nDOCfTm4sSG4zYFPfz_xYjAjatxEpOlajwVCw/viewform"
              target="_blank" rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 text-[13px] font-extrabold transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110"
              style={{ padding: '10px 22px', borderRadius: 999, color: '#111', background: 'var(--orange)', boxShadow: '0 6px 20px rgba(255,106,0,0.35)' }}
            >
              Get started →
            </a>

            <button
              onClick={() => setOpen(!open)}
              className="md:hidden p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text2)', background: open ? 'var(--bg3)' : 'transparent' }}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile menu ── */}
      {open && (
        <div
          className="fixed top-14 left-0 right-0 z-40 px-5 py-5 shadow-card-lg"
          style={{ background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex flex-col gap-1">
            {nav.map(item => (
              <Link
                key={item.path} to={item.path}
                onClick={() => setOpen(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200"
                style={{
                  color:      active(item.path) ? 'var(--orange)' : 'var(--text2)',
                  background: active(item.path) ? 'var(--orange3)' : 'transparent',
                }}
              >
                {item.label}
              </Link>
            ))}
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSeroqFJS2JF4nDOCfTm4sSG4zYFPfz_xYjAjatxEpOlajwVCw/viewform"
              target="_blank" rel="noopener noreferrer"
              className="mt-2 text-center text-white text-sm font-bold py-3 rounded-xl"
              style={{ background: 'linear-gradient(135deg,var(--orange),var(--orange2))' }}
            >
              GET STARTED →
            </a>
          </div>
        </div>
      )}
    </>
  );
} 