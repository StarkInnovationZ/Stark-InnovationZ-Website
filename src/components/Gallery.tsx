import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import DriveGallery from './DriveGallery';

/* Firestore "gallery" (written from admin.html): Title · Folder (Drive folder id) · FolderUrl · Priority.
   Each album is a public Drive folder: whatever photos are in it show here. */
interface Album { id: string; title: string; folder: string }

export default function Gallery() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [active, setActive] = useState(0);

  useEffect(() => {
    getDocs(collection(db, 'gallery'))
      .then(snap => {
        setAlbums(snap.docs.map(d => ({ d: d.data(), id: d.id }))
          .filter(r => r.d.Folder)
          .sort((a, b) => (a.d.Priority ?? 999) - (b.d.Priority ?? 999))
          .map(r => ({ id: r.id, title: r.d.Title || 'Album', folder: r.d.Folder })));
        setStatus('ready');
      })
      .catch(err => {
        console.error('Error loading gallery:', err);
        /* no read rule for "gallery" yet = nothing published yet, not a fault visitors should see */
        setStatus(err?.code === 'permission-denied' ? 'ready' : 'error');
      });
  }, []);

  const album = albums[active];

  return (
    <section className="min-h-screen pt-28 pb-20 px-5 lg:px-10" style={{ background: 'var(--bg)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[2px] mb-4"
            style={{ background: 'var(--orange3)', color: 'var(--orange)', border: '1px solid var(--orange4)' }}>
            ◆ GALLERY
          </div>
          <h1 className="font-grotesk font-bold tracking-tight mb-3"
            style={{ fontSize: 'clamp(32px,4.5vw,56px)', color: 'var(--text)', lineHeight: 1.08 }}>
            Moments from <span style={{ color: 'var(--orange)' }}>the bench.</span>
          </h1>
          <p className="text-sm leading-relaxed max-w-lg" style={{ color: 'var(--text3)' }}>
            Workshops, builds and the people behind them.
          </p>
        </div>

        {status === 'ready' && albums.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-8" role="tablist" aria-label="Albums">
            {albums.map((a, i) => (
              <button key={a.id} type="button" role="tab" aria-selected={i === active} onClick={() => setActive(i)}
                className="text-[12px] font-bold px-4 py-2 rounded-full transition-all duration-200"
                style={{
                  background: i === active ? 'var(--orange)' : 'var(--bg2)',
                  color: i === active ? 'var(--ink)' : 'var(--text3)',
                  border: `1px solid ${i === active ? 'var(--orange)' : 'var(--border)'}`,
                }}>
                {a.title}
              </button>
            ))}
          </div>
        )}

        {status === 'loading' && (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4" aria-busy="true">
            {[220, 300, 260, 180, 320, 240, 200, 280].map((h, i) => (
              <div key={i} className="mb-4 rounded-2xl animate-pulse break-inside-avoid" style={{ height: h, background: 'var(--bg2)' }} />
            ))}
          </div>
        )}

        {(status === 'error' || (status === 'ready' && albums.length === 0)) && (
          <div className="kcard text-center py-16 px-6 rounded-2xl" style={{ background: 'var(--bg2)' }}>
            <p className="font-grotesk font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>
              {status === 'error' ? 'The gallery could not be loaded' : 'Photos coming soon'}
            </p>
            <p className="text-sm" style={{ color: 'var(--text3)' }}>
              {status === 'error' ? 'Please check your connection and reload the page.' : 'We are putting our favourite moments together.'}
            </p>
          </div>
        )}

        {status === 'ready' && album && <DriveGallery key={album.id} folder={album.folder} title={album.title} />}
      </div>
    </section>
  );
}
