import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../firebase';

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
            <span style={{ color: 'var(--orange)' }}>built &amp; delivered.</span>
          </h2>
          <p className="text-sm leading-relaxed max-w-lg" style={{ color: 'var(--text3)' }}>
            A look at the work that has left our bench — hardware, software, 3D design and more.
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
                className='group relative block rounded-2xl overflow-hidden border card-hover'
                style={{ aspectRatio: '4 / 3', background: 'var(--bg3)', borderColor: 'var(--border)' }}
              >
                {p.image ? (
                  <img src={p.image} alt='' loading='lazy' referrerPolicy='no-referrer'
                    className='absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105' />
                ) : (
                  <div className='absolute inset-0 flex items-center justify-center font-grotesk font-black'
                    style={{ fontSize: 96, color: 'var(--orange4)' }}>
                    {p.title[0]}
                  </div>
                )}
                {/* name strip so the photo is identifiable; everything else is on the project page */}
                <div className='absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 pt-10 pb-3'
                  style={{ background: 'linear-gradient(to top, rgba(15,13,10,0.82), transparent)' }}>
                  <span className='font-grotesk font-bold text-base text-white leading-tight'>{p.title}</span>
                  <ArrowRight className='w-4 h-4 flex-shrink-0 mb-0.5 text-white' />
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty / error */}
        {((status === 'ready' && shown.length === 0) || status === 'error') && (
          <div className="text-center py-16 px-6 rounded-2xl" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
            <p className="font-grotesk font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>
              {status === 'error' ? 'Projects could not be loaded' : 'Projects coming soon'}
            </p>
            <p className="text-sm mb-6" style={{ color: 'var(--text3)' }}>
              {status === 'error'
                ? 'Please check your connection and reload the page.'
                : 'We are adding our delivered projects here. Until then, tell us what you want to build.'}
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-white font-bold text-sm tracking-wide transition-all duration-300 hover:-translate-y-0.5"
              style={{
                padding: '12px 28px', borderRadius: '10px',
                background: 'linear-gradient(135deg,var(--orange),var(--orange2))',
                boxShadow: '0 6px 24px rgba(249,115,22,0.3)',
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
