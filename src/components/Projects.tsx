import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../firebase';
import { formatINR, parsePrice } from '../order';

/* Firestore collection: "projects"
   Fields (same naming style as "services" / "members"):
     Title (string) · Description (string) · Category (string)
     Instagram (string, optional — reel / post link, shown as a link on the project page)
     Image (string — URL or /assets/…, the photo on the card)
     Link (string, optional) · Priority (number)
     Doc (string, optional — Google Doc link, shown on the project's own page) */
interface Project {
  id: string; title: string; description: string; category: string;
  image: string; link: string; instagram: string; priority: number;
  price: number | null;
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [status, setStatus]     = useState<'loading' | 'ready' | 'error'>('loading');
  const [filter, setFilter]     = useState('All');

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    getDocs(collection(db, 'projects'))
      .then(snap => {
        const rows = snap.docs.map(doc => {
          const d = doc.data();
          return {
            id: doc.id,
            title: d.Title || 'Untitled project',
            description: d.Description || '',
            category: d.Category || '',
            image: d.Image || '',
            link: d.Link || '',
            instagram: d.Instagram || '',
            price: parsePrice(d.Price),
            priority: typeof d.Priority === 'number' ? d.Priority : 999,
          };
        }).sort((a, b) => a.priority - b.priority);
        setProjects(rows);
        setStatus('ready');
      })
      .catch(err => { console.error('Error loading projects:', err); setStatus('error'); });
  }, []);

  const cats  = ['All', ...Array.from(new Set(projects.map(p => p.category).filter(Boolean)))];
  const shown = filter === 'All' ? projects : projects.filter(p => p.category === filter);

  return (
    <section className="min-h-screen pt-24 pb-20 px-5 lg:px-10" style={{ background: 'var(--bg)' }}>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[2px] mb-4"
            style={{ background: 'var(--orange3)', color: 'var(--orange)', border: '1px solid var(--orange4)' }}
          >
            ◆ OUR WORK
          </div>
          <h2
            className="font-grotesk font-bold tracking-tight mb-3"
            style={{ fontSize: 'clamp(32px,4.5vw,56px)', color: 'var(--text)', lineHeight: 1.08 }}
          >
            Projects we've<br />
            <span style={{ color: 'var(--orange)' }}>built in-house.</span>
          </h2>
          <p className="text-sm leading-relaxed max-w-lg" style={{ color: 'var(--text3)' }}>
            A look at what we have been building — hardware, software, 3D design and more.
          </p>
        </div>

        {/* Category filter */}
        {status === 'ready' && cats.length > 2 && (
          <div className="flex gap-2 flex-wrap mb-8">
            {cats.map(cat => (
              <button
                key={cat} onClick={() => setFilter(cat)}
                className="text-[10px] font-bold px-3 py-1.5 rounded-full transition-all duration-200"
                style={{
                  background: filter === cat ? 'var(--orange)' : 'var(--bg2)',
                  color:      filter === cat ? '#fff' : 'var(--text3)',
                  border:     `1px solid ${filter === cat ? 'var(--orange)' : 'var(--border)'}`,
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {status === 'loading' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map(i => (
              <div key={i} className="rounded-2xl animate-pulse"
                style={{ height: 320, background: 'var(--bg2)', border: '1px solid var(--border)' }} />
            ))}
          </div>
        )}

        {/* Grid */}
        {status === 'ready' && shown.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {shown.map(p => (
              <Link
                key={p.id} to={`/projects/${p.id}`}
                className='group flex flex-col rounded-2xl overflow-hidden border card-hover'
                style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}
              >
                {/* 16:9 like the covers, and contain: the whole picture always shows */}
                <div className='relative overflow-hidden' style={{ aspectRatio: '16 / 9', background: '#0d0d0d' }}>
                  {p.image ? (
                    <img src={p.image} alt='' loading='lazy' referrerPolicy='no-referrer'
                      className='absolute inset-0 w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]' />
                  ) : (
                    <div className='absolute inset-0 flex items-center justify-center font-grotesk font-black'
                      style={{ fontSize: 96, color: 'var(--bg4)' }}>
                      {p.title[0]}
                    </div>
                  )}
                </div>
                {/* name under the picture, so it never covers it */}
                <div className='flex items-center justify-between gap-3 px-4 py-3.5' style={{ borderTop: '3px solid var(--ink)' }}>
                  <span className='min-w-0'>
                    <span className='block font-grotesk font-bold text-base leading-tight' style={{ color: 'var(--text)' }}>{p.title}</span>
                    {p.price !== null && (
                      <span className='inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-extrabold' style={{ background: 'var(--orange)', color: 'var(--ink)' }}>
                        {formatINR(p.price)} · Buy
                      </span>
                    )}
                  </span>
                  <ArrowRight className='w-4 h-4 flex-shrink-0 transition-transform group-hover:translate-x-1' style={{ color: 'var(--orange)' }} />
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty / error */}
        {((status === 'ready' && shown.length === 0) || status === 'error') && (
          <div className="kcard text-center py-16 px-6 rounded-2xl" style={{ background: 'var(--bg2)' }}>
            <p className="font-grotesk font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>
              {status === 'error' ? 'Projects could not be loaded' : 'New projects available soon'}
            </p>
            <p className="text-sm mb-6" style={{ color: 'var(--text3)' }}>
              {status === 'error'
                ? 'Please check your connection and reload the page.'
                : 'We are getting our projects ready to show here. Until then, tell us what you want to build.'}
            </p>
            <Link
              to="/contact"
              className="kbtn inline-flex items-center gap-2 font-extrabold text-sm tracking-wide"
              style={{
                padding: '12px 26px', borderRadius: 14, color: 'var(--ink)',
                background: 'var(--orange)',
              }}
            >
              Get in Touch <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
