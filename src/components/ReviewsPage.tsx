import { Star, ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../firebase';

/* Three looks, repeated in a fixed rhythm so the wall never reads as a plain grid */
type Look = 'paper' | 'orange' | 'ink';   // paper = dark card, ink = white card
const RHYTHM: Look[] = ['paper', 'orange', 'paper', 'paper', 'ink', 'paper', 'paper', 'orange', 'paper', 'ink', 'paper'];
const TILT = [-1.1, 0.8, -0.5, 1.2, 0, -0.9, 0.6];   // degrees — straightens on hover

const LOOKS: Record<Look, { bg: string; border: string; text: string; sub: string; star: string; starOff: string;
  chipBg: string; chipText: string; avatarBg: string; avatarText: string; rule: string; mark: string }> = {
  paper:  { bg: 'var(--bg2)', border: '#1A1208', text: 'var(--text2)', sub: 'var(--text)', star: '#ff6b1a', starOff: 'rgba(255,255,255,0.28)',
            chipBg: 'var(--orange3)', chipText: 'var(--orange)', avatarBg: 'var(--orange)', avatarText: '#0b0a09',
            rule: 'var(--border)', mark: 'rgba(255,107,26,0.22)' },
  orange: { bg: 'var(--orange)', border: '#1A1208', text: '#0b0a09', sub: '#0b0a09', star: '#0b0a09', starOff: 'rgba(11,10,9,0.3)',
            chipBg: 'rgba(11,10,9,0.14)', chipText: '#0b0a09', avatarBg: '#0b0a09', avatarText: '#fff',
            rule: 'rgba(11,10,9,0.22)', mark: 'rgba(11,10,9,0.16)' },
  ink:    { bg: '#0D0D0D', border: '#0D0D0D', text: 'rgba(255,255,255,0.85)', sub: '#fff', star: '#FF6A00', starOff: 'rgba(255,255,255,0.3)',
            chipBg: 'rgba(255,106,0,0.22)', chipText: '#FFB380', avatarBg: '#FF6A00', avatarText: '#1A1208',
            rule: 'rgba(255,255,255,0.15)', mark: 'rgba(255,106,0,0.4)' },
};

function ReviewCardPage({ review: r, index }: { review: any; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const LIMIT = 160;
  const comment: string = r.comment || '';
  const isLong  = comment.length > LIMIT;
  const isShort = comment.trim().length <= 34;          // short praise is set big, like a pull quote
  const look = LOOKS[RHYTHM[index % RHYTHM.length]];
  const tilt = TILT[index % TILT.length];
  const cats: string[] = r.category ? (Array.isArray(r.category) ? r.category : [r.category]) : [];

  return (
    <div
      className="review-note relative overflow-hidden rounded-2xl border p-5"
      style={{ background: look.bg, borderColor: look.border, ['--tilt' as any]: `${tilt}deg`, boxShadow: '5px 5px 0 #1A1208' }}
    >
      {/* oversized quote mark */}
      <span aria-hidden className="absolute font-grotesk font-black select-none pointer-events-none"
        style={{ top: -14, right: 10, fontSize: 96, lineHeight: 1, color: look.mark }}>”</span>

      <div className="relative flex gap-0.5 mb-3">
        {[...Array(5)].map((_, j) => (
          <Star key={j} className="w-3.5 h-3.5"
            fill={j < r.rating ? look.star : 'transparent'}
            stroke={j < r.rating ? look.star : look.starOff} />
        ))}
      </div>

      <p className={isShort ? 'relative font-grotesk font-bold leading-tight' : 'relative text-[13px] leading-relaxed'}
        style={{ color: isShort ? look.sub : look.text, fontSize: isShort ? 24 : undefined, letterSpacing: isShort ? '-0.5px' : undefined }}>
        {expanded || !isLong ? comment.trim() : comment.slice(0, LIMIT).trim() + '…'}
      </p>
      {isLong && (
        <button onClick={() => setExpanded(v => !v)}
          className="relative text-[11px] font-bold mt-2 hover:opacity-70 transition-opacity"
          style={{ color: look.sub, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}

      {cats.length > 0 && (
        <div className="relative flex flex-wrap gap-1 mt-4">
          {cats.map((c, ci) => (
            <span key={ci} className="px-2 py-0.5 rounded-full text-[9px] font-bold"
              style={{ background: look.chipBg, color: look.chipText }}>{c}</span>
          ))}
        </div>
      )}

      <div className="relative flex items-center gap-2.5 mt-4 pt-3" style={{ borderTop: `1px solid ${look.rule}` }}>
        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0"
          style={{ background: look.avatarBg, color: look.avatarText }}>
          {r.name?.[0]?.toUpperCase() || '?'}
        </div>
        <div className="font-grotesk font-bold text-xs" style={{ color: look.sub }}>{r.name}</div>
      </div>
    </div>
  );
}

/* how many columns fit — reviews are dealt across them so reading order stays left-to-right */
function useColumnCount() {
  const pick = () => (window.innerWidth >= 1280 ? 4 : window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
  const [n, setN] = useState(pick);
  useEffect(() => {
    const fn = () => setN(pick());
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);
  return n;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [filter, setFilter]   = useState<string>('All');
  const [sort, setSort]       = useState<'newest'|'oldest'|'1star'|'2star'|'3star'|'4star'|'5star'>('newest');
  const colCount = useColumnCount();

  useEffect(() => {
    return onSnapshot(query(collection(db,'reviews'), orderBy('date','desc')), snap => {
      setReviews(snap.docs.map(d => ({ id:d.id, ...d.data() })));
    });
  }, []);

  useEffect(() => { window.scrollTo(0,0); }, []);

  /* filter + sort */
  const allCats = ['All', ...Array.from(new Set(reviews.flatMap(r => Array.isArray(r.category) ? r.category : [r.category]).filter(Boolean)))];
  let filtered = filter === 'All' ? reviews : reviews.filter(r => (Array.isArray(r.category)?r.category:[r.category]).includes(filter));
  if (sort === 'oldest')  filtered = [...filtered].sort((a,b) => (a.date?.seconds||0) - (b.date?.seconds||0));
  if (['1star','2star','3star','4star','5star'].includes(sort)) {
    const starVal = parseInt(sort[0]);
    filtered = filtered.filter(r => r.rating === starVal);
  }

  const avgRating = reviews.length ? (reviews.reduce((s,r) => s + (r.rating||0), 0) / reviews.length).toFixed(1) : null;

  return (
    <div className="min-h-screen pt-20 pb-20 px-5 lg:px-10" style={{ background:'var(--bg)' }}>
      <div className="max-w-7xl mx-auto">

        {/* Back + header */}
        <div className="mb-10">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold mb-6 transition-colors hover:opacity-70"
            style={{ color:'var(--text3)' }}>
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[2px] mb-3"
                style={{ background:'var(--orange3)', color:'var(--orange)', border:'1px solid var(--orange4)' }}>
                ◆ ALL REVIEWS
              </div>
              <h1 className="font-grotesk font-black tracking-tight"
                style={{ fontSize:'clamp(32px,5vw,56px)', color:'var(--text)', letterSpacing:'-2px', lineHeight:1 }}>
                What Our Clients Say
              </h1>
            </div>

            {/* Stats */}
            {avgRating && (
              <div className="flex items-center gap-4 p-4 rounded-2xl flex-shrink-0"
                style={{ background:'var(--bg2)', border:'1px solid var(--border)' }}>
                <div className="text-center">
                  <div className="font-grotesk font-black text-3xl" style={{ color:'var(--orange)', lineHeight:1 }}>{avgRating}</div>
                  <div className="flex gap-0.5 mt-1 justify-center">
                    {[...Array(5)].map((_,i) => <Star key={i} className="w-3 h-3" fill={i < Math.round(+avgRating) ? '#ff6b1a':'transparent'} stroke={i < Math.round(+avgRating) ? '#FF6A00':'rgba(255,255,255,0.28)'}/>)}
                  </div>
                </div>
                <div style={{ borderLeft:'1px solid var(--border)', paddingLeft:16 }}>
                  <div className="font-grotesk font-bold text-xl" style={{ color:'var(--text)', lineHeight:1 }}>{reviews.length}</div>
                  <div className="text-xs mt-0.5" style={{ color:'var(--text3)' }}>Total Reviews</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filter + Sort bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          {/* Category filter chips */}
          <div className="flex gap-2 flex-wrap flex-1">
            {allCats.slice(0,8).map(cat => (
              <button key={cat} onClick={() => setFilter(cat)}
                className="text-[10px] font-bold px-3 py-1.5 rounded-full transition-all duration-200"
                style={{
                  background: filter===cat ? 'var(--orange)' : 'var(--bg2)',
                  color: filter===cat ? '#fff' : 'var(--text3)',
                  border: `1px solid ${filter===cat ? 'var(--orange)' : 'var(--border)'}`,
                }}>
                {cat}
              </button>
            ))}
          </div>
          {/* Sort */}
          <select value={sort} onChange={e => setSort(e.target.value as any)}
            className="text-xs font-semibold px-3 py-2 rounded-xl outline-none cursor-pointer"
            style={{ background:'var(--bg2)', border:'1px solid var(--border)', color:'var(--text)', minWidth:160 }}>
            <optgroup label="Sort by Date">
              <option value="newest">🆕 Newest First</option>
              <option value="oldest">📅 Oldest First</option>
            </optgroup>
            <optgroup label="Filter by Stars">
              <option value="5star">⭐⭐⭐⭐⭐ 5 Stars</option>
              <option value="4star">⭐⭐⭐⭐ 4 Stars</option>
              <option value="3star">⭐⭐⭐ 3 Stars</option>
              <option value="2star">⭐⭐ 2 Stars</option>
              <option value="1star">⭐ 1 Star</option>
            </optgroup>
          </select>
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="flex items-start gap-5 mb-16">
            <style>{`
              .review-note { transform: rotate(var(--tilt)); transition: transform .35s cubic-bezier(.16,1,.3,1), box-shadow .35s ease; }
              .review-note:hover { transform: rotate(0deg) translateY(-4px); box-shadow: 9px 9px 0 #1A1208 !important; }
              @media (prefers-reduced-motion: reduce) { .review-note { transform: none; transition: none; } }
            `}</style>
            {Array.from({ length: colCount }, (_, c) => (
              <div key={c} className="flex-1 min-w-0 flex flex-col gap-5"
                style={{ marginTop: colCount > 1 && c % 2 === 1 ? 44 : 0 }}>
                {filtered.map((r, i) => ({ r, i })).filter(x => x.i % colCount === c).map(({ r, i }) => (
                  <ReviewCardPage key={r.id ?? i} review={r} index={i} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 rounded-2xl mb-16" style={{ background:'var(--bg2)', border:'1px solid var(--border)' }}>
            <div className="text-4xl mb-3">🔍</div>
            <p className="font-grotesk font-bold" style={{ color:'var(--text)' }}>No reviews for this category</p>
          </div>
        )}

      </div>
    </div>
  );
}