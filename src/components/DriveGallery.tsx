import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { firebaseApiKey } from '../firebase';

/* Photos of one public Google Drive folder: a masonry grid with a full-screen viewer.
   The folder is listed with the Drive API; if that is not enabled for the key,
   it falls back to Google's own folder view. Used by the Gallery page and by project pages. */
interface Photo { id: string; name: string }

const thumb = (id: string, w: number) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;

/* "https://drive.google.com/drive/folders/<id>?usp=…" or "…?id=<id>" or a bare id → id */
export function driveFolderId(v: string): string | null {
  const s = String(v || '').trim();
  const m = s.match(/\/folders\/([\w-]{10,})/) || s.match(/[?&]id=([\w-]{10,})/);
  if (m) return m[1];
  return /^[\w-]{20,}$/.test(s) ? s : null;
}

interface Item { id: string; name: string; mimeType: string }

async function listChildren(folder: string): Promise<Item[]> {
  const q = encodeURIComponent(`'${folder}' in parents and trashed = false`);
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=name_natural&pageSize=500&fields=files(id,name,mimeType)&key=${firebaseApiKey}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`drive ${res.status}`);
  const data = await res.json();
  return (data.files || []) as Item[];
}

/* natural file-name order: "IMG_2" before "IMG_10", the way the photos were numbered */
const byName = (a: Item, b: Item) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });

/* photos in the folder (by name), then each sub-folder's photos (sub-folders by name too) */
async function listPhotos(folder: string): Promise<Photo[]> {
  const items = (await listChildren(folder)).sort(byName);
  const isImg = (i: Item) => i.mimeType.startsWith('image/');
  const subs = items.filter(i => i.mimeType === 'application/vnd.google-apps.folder').slice(0, 20);
  const nested = await Promise.all(subs.map(sf => listChildren(sf.id).then(l => l.filter(isImg).sort(byName)).catch(() => [])));
  return [...items.filter(isImg), ...nested.flat()].map(({ id, name }) => ({ id, name }));
}

/* one fetch per folder per page load */
const cache = new Map<string, Promise<Photo[]>>();

export default function DriveGallery({ folder, title = 'Photos' }: { folder: string; title?: string }) {
  const [state, setState] = useState<Photo[] | 'loading' | 'embed'>('loading');
  const [open, setOpen]   = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    setState('loading');
    setOpen(null);
    if (!cache.has(folder)) cache.set(folder, listPhotos(folder).catch(err => { cache.delete(folder); throw err; }));
    cache.get(folder)!
      .then(list => { if (alive) setState(list); })
      .catch(() => { if (alive) setState('embed'); });
    return () => { alive = false; };
  }, [folder]);

  const pics = Array.isArray(state) ? state : [];
  const step = useCallback((d: number) => setOpen(o => (o === null ? o : (o + d + pics.length) % pics.length)), [pics.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, step]);

  if (state === 'loading')
    return (
      <div className="columns-2 md:columns-3 lg:columns-4 gap-4" aria-busy="true" aria-label="Loading photos">
        {[220, 300, 260, 180, 320, 240, 200, 280].map((h, i) => (
          <div key={i} className="mb-4 rounded-2xl animate-pulse break-inside-avoid" style={{ height: h, background: 'var(--bg2)' }} />
        ))}
      </div>
    );

  /* without the Drive API: Google's own folder view. Its height can't be read from
     this page, so it stays compact and scrolls inside when a folder has many photos. */
  if (state === 'embed')
    return (
      <div className="rounded-2xl overflow-hidden" style={{ border: '3px solid var(--ink)', boxShadow: '6px 6px 0 var(--ink)', background: '#fff' }}>
        <iframe title={`${title} — photos`} src={`https://drive.google.com/embeddedfolderview?id=${folder}#grid`}
          className="block w-full" style={{ height: 300, border: 0 }} loading="lazy" />
      </div>
    );

  if (pics.length === 0)
    return (
      <div className="kcard text-center py-14 px-6 rounded-2xl" style={{ background: 'var(--bg2)' }}>
        <p className="font-grotesk font-bold" style={{ color: 'var(--text)' }}>No photos here yet.</p>
      </div>
    );

  return (
    <>
      {/* small square thumbnails: 8 a row on desktop; the viewer shows the whole photo */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3">
        {pics.map((p, i) => (
          <button key={p.id} type="button" onClick={() => setOpen(i)}
            className="group relative block aspect-square overflow-hidden rounded-lg"
            style={{ border: '2px solid var(--ink)', boxShadow: '3px 3px 0 var(--ink)', background: 'var(--bg3)' }}
            aria-label={`Open photo ${i + 1} of ${pics.length}`}>
            <img src={thumb(p.id, 400)} alt="" loading="lazy" referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
          </button>
        ))}
      </div>

      {open !== null && pics[open] && (
        <div role="dialog" aria-modal="true" aria-label={`Photo ${open + 1} of ${pics.length}`}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) setOpen(null); }}>
          <img src={thumb(pics[open].id, 2000)} alt="" referrerPolicy="no-referrer"
            className="max-w-full max-h-[86vh] rounded-xl" style={{ border: '3px solid var(--ink)' }} />
          <button type="button" onClick={() => setOpen(null)} aria-label="Close"
            className="absolute top-5 right-5 w-11 h-11 rounded-full flex items-center justify-center"
            style={{ background: 'var(--orange)', color: 'var(--ink)' }}>
            <X className="w-5 h-5" />
          </button>
          {pics.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo"
                className="absolute left-3 sm:left-6 w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }}>
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo"
                className="absolute right-3 sm:right-6 w-12 h-12 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff' }}>
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
          <div className="absolute bottom-5 left-0 right-0 text-center text-xs font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>
            {open + 1} / {pics.length}
          </div>
        </div>
      )}
    </>
  );
}
