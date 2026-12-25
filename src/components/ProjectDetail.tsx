import { ArrowLeft, ArrowRight, ArrowUpRight, FileText, Instagram, Linkedin, Package, ShoppingBag, Wrench, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Link, useParams } from 'react-router-dom';
import { db } from '../firebase';
import { renderContent } from '../richText';
import DriveGallery, { driveFolderId } from './DriveGallery';
import { formatINR, parsePrice } from '../order';

interface Step { title: string; text: string; images: string[] }
interface Project {
  title: string; description: string; category: string;
  image: string; link: string; instagram: string; doc: string;
  linkedin: string; youtube: string;
  price: number | null; orderText: string;
  supplies: string[]; steps: Step[];
  gallery: string | null; // Drive folder id
}

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [status, setStatus]   = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  useEffect(() => {
    if (!id) { setStatus('missing'); return; }
    setStatus('loading');
    getDoc(doc(db, 'projects', id))
      .then(snap => {
        if (!snap.exists()) { setStatus('missing'); return; }
        const d = snap.data();
        setProject({
          title: d.Title || 'Untitled project',
          description: d.Description || '',
          category: d.Category || '',
          image: d.Image || '',
          link: d.Link || '',
          instagram: d.Instagram || '',
          linkedin: d.LinkedIn || '',
          youtube: d.YouTube || '',
          price: parsePrice(d.Price),
          orderText: d.OrderText || '',
          doc: d.Doc || '',
          supplies: Array.isArray(d.Supplies) ? d.Supplies.filter(Boolean)
            : String(d.Supplies || '').split('\n').map((l: string) => l.trim()).filter(Boolean),
          steps: (Array.isArray(d.Steps) ? d.Steps : []).map((st: any) => ({
            title: String(st?.Title || ''), text: String(st?.Text || ''),
            images: Array.isArray(st?.Images) ? st.Images.filter(Boolean) : [],
          })),
          gallery: driveFolderId(d.GalleryFolder || ''),
        });
        setStatus('ready');
      })
      .catch(err => { console.error('Error loading project:', err); setStatus('error'); });
  }, [id]);



  return (
    <section className="min-h-screen pt-24 pb-20 px-5 lg:px-10" style={{ background: 'var(--bg)' }}>
      <div className="max-w-5xl mx-auto">

        <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold mb-8 transition-colors hover:opacity-70"
          style={{ color: 'var(--text3)' }}>
          <ArrowLeft className="w-4 h-4" /> All Projects
        </Link>

        {status === 'loading' && (
          <div className="rounded-2xl animate-pulse" style={{ height: 420, background: 'var(--bg2)', border: '1px solid var(--border)' }} />
        )}

        {(status === 'missing' || status === 'error') && (
          <div className="text-center py-16 px-6 rounded-2xl" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
            <p className="font-grotesk font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>
              {status === 'missing' ? 'Project not found' : 'Project could not be loaded'}
            </p>
            <p className="text-sm" style={{ color: 'var(--text3)' }}>
              {status === 'missing' ? 'It may have been removed.' : 'Please check your connection and reload the page.'}
            </p>
          </div>
        )}

        {status === 'ready' && project && (
          <>
            {/* Summary */}
            <div className="flex flex-col gap-8 mb-10">
              {project.image && (
                <div className="rounded-2xl overflow-hidden"
                  style={{ background: '#0d0d0d', border: '3px solid var(--ink)', boxShadow: '6px 6px 0 var(--ink)' }}>
                  <img src={project.image} alt={project.title} referrerPolicy="no-referrer" className="block w-full h-auto" />
                </div>
              )}

              {/* buy strip: price + custom text + a bright Buy button */}
              {project.price !== null && (
                <div className="kcard rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5"
                  style={{ background: 'linear-gradient(120deg, #FF6A00, #FF8A2B 55%, #FFB066)' }}>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-extrabold tracking-[2px] mb-1" style={{ color: 'rgba(11,10,9,0.7)' }}>AVAILABLE TO ORDER</div>
                    <div className="font-hero leading-none mb-2" style={{ fontSize: 'clamp(36px,5vw,52px)', color: '#0b0a09' }}>
                      {formatINR(project.price)}
                    </div>
                    {project.orderText && (
                      <p className="text-[14px] font-semibold leading-snug whitespace-pre-line" style={{ color: 'rgba(11,10,9,0.85)' }}>{project.orderText}</p>
                    )}
                  </div>
                  <Link to={`/projects/${id}/buy`}
                    className="kbtn inline-flex items-center justify-center gap-3 font-extrabold text-lg flex-shrink-0"
                    style={{ padding: '16px 30px', borderRadius: 16, background: '#0b0a09', color: '#fff' }}>
                    <ShoppingBag className="w-5 h-5" style={{ color: '#FF6A00' }} /> Buy now <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              )}

              <div>
                {project.category && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[2px] mb-4"
                    style={{ background: 'var(--orange3)', color: 'var(--orange)', border: '1px solid var(--orange4)' }}>
                    ◆ {project.category.toUpperCase()}
                  </div>
                )}
                <h1 className="font-grotesk font-bold tracking-tight mb-4"
                  style={{ fontSize: 'clamp(28px,4vw,48px)', color: 'var(--text)', lineHeight: 1.1 }}>
                  {project.title}
                </h1>
                {project.description && (
                  <div className="text-[15px] leading-relaxed mb-7 [&>p:first-child]:mt-0" style={{ color: 'var(--text2)' }}>
                    {renderContent(project.description)}
                  </div>
                )}
                {(project.steps.length > 0 || project.gallery) && (
                  <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6">
                    {project.steps.length > 0 && (
                      <a href="#step-1" className="inline-flex items-center gap-2 text-sm font-bold hover:opacity-80" style={{ color: 'var(--orange)' }}>
                        {project.steps.length} step{project.steps.length > 1 ? 's' : ''} · jump to the guide ↓
                      </a>
                    )}
                    {project.gallery && (
                      <a href="#assembly" className="inline-flex items-center gap-2 text-sm font-bold hover:opacity-80" style={{ color: 'var(--orange)' }}>
                        Assembly steps ↓
                      </a>
                    )}
                  </div>
                )}

                {/* watch / read links: each in its platform's colour, chunky outline + hard shadow */}
                {(() => {
                  const links = [
                    project.youtube   && { href: project.youtube,   label: 'Watch on YouTube',   Icon: Youtube,   bg: '#FF0000', fg: '#fff' },
                    project.instagram && { href: project.instagram, label: 'Watch on Instagram', Icon: Instagram, bg: 'linear-gradient(45deg,#F58529,#DD2A7B 50%,#8134AF)', fg: '#fff' },
                    project.linkedin  && { href: project.linkedin,  label: 'View on LinkedIn',   Icon: Linkedin,  bg: '#0A66C2', fg: '#fff' },
                    project.doc       && { href: project.doc,       label: 'Open Document',      Icon: FileText,  bg: 'var(--orange)', fg: 'var(--ink)' },
                    project.link      && { href: project.link,      label: 'Open Link',          Icon: ArrowUpRight, bg: '#fff', fg: 'var(--ink)' },
                  ].filter(Boolean) as { href: string; label: string; Icon: typeof Youtube; bg: string; fg: string }[];
                  if (!links.length) return null;
                  return (
                    <div className="flex flex-wrap gap-3 mt-2">
                      {links.map(({ href, label, Icon, bg, fg }) => (
                        <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                          className="kbtn inline-flex items-center gap-2.5 font-extrabold text-[15px]"
                          style={{ padding: '13px 22px', borderRadius: 14, background: bg, color: fg }}>
                          <Icon className="w-5 h-5" strokeWidth={2.4} />
                          {label}
                          <ArrowUpRight className="w-4 h-4 opacity-80" />
                        </a>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* ── Build guide ── */}
            {(project.supplies.length > 0 || project.steps.length > 0) && (
              <div className="max-w-4xl mx-auto mt-4">
                {project.steps.length > 1 && (
                  <nav aria-label="Steps" className="flex flex-wrap gap-2 mb-10">
                    {project.steps.map((st, i) => (
                      <a key={i} href={`#step-${i + 1}`}
                        className="text-xs font-bold px-3 py-1.5 rounded-full transition-colors hover:bg-[#FF6A00] hover:text-black"
                        style={{ background: 'var(--bg2)', color: 'var(--text2)', border: '1px solid rgba(255,255,255,0.12)' }}>
                        {i + 1}. {st.title || `Step ${i + 1}`}
                      </a>
                    ))}
                  </nav>
                )}

                {project.supplies.length > 0 && (
                  <section className="kcard rounded-2xl p-6 lg:p-8 mb-14" style={{ background: 'var(--bg2)' }} aria-labelledby="supplies">
                    <h2 id="supplies" className="font-grotesk font-bold text-2xl mb-5 flex items-center gap-3" style={{ color: 'var(--text)' }}>
                      <Package className="w-6 h-6" style={{ color: 'var(--orange)' }} /> Supplies
                    </h2>
                    <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2.5">
                      {project.supplies.map((item, i) => (
                        <li key={i} className="flex gap-3 text-[15px]" style={{ color: 'var(--text2)' }}>
                          <span aria-hidden className="mt-[0.55em] w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--orange)' }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {project.steps.map((st, i) => (
                  <section key={i} id={`step-${i + 1}`} className="mb-16 scroll-mt-28" aria-labelledby={`step-${i + 1}-h`}>
                    <h2 id={`step-${i + 1}-h`} className="font-grotesk font-bold mb-6 flex items-baseline gap-3 flex-wrap"
                      style={{ fontSize: 'clamp(22px,2.6vw,30px)', color: 'var(--text)', lineHeight: 1.2 }}>
                      <span className="font-hero" style={{ color: 'var(--orange)' }}>Step {i + 1}{st.title ? ':' : ''}</span>
                      {st.title}
                    </h2>

                    {st.images.length > 0 && (
                      <div className={`grid gap-3 mb-6 ${st.images.length === 1 ? '' : 'sm:grid-cols-2'}`}>
                        {st.images.map((src, k) => (
                          <a key={k} href={src} target="_blank" rel="noopener noreferrer"
                            className={`block rounded-2xl overflow-hidden ${st.images.length === 3 && k === 0 ? 'sm:col-span-2' : ''}`}
                            style={{ border: '3px solid var(--ink)', background: 'var(--bg3)' }}
                            aria-label={`Step ${i + 1} photo ${k + 1} — open full size`}>
                            <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer"
                              className="block w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                              style={{ aspectRatio: st.images.length === 1 ? undefined : '4 / 3' }} />
                          </a>
                        ))}
                      </div>
                    )}

                    {st.text && (
                      <div className="text-[16px] leading-[1.8] [&>p:first-child]:mt-0" style={{ color: 'var(--text2)' }}>
                        {renderContent(st.text)}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            )}

            {/* ── Assembly steps: photos from the project's Drive folder, in file-name order ── */}
            {project.gallery && (
              <section id="assembly" className="max-w-6xl mx-auto mt-6 scroll-mt-28" aria-labelledby="assembly-h">
                <h2 id="assembly-h" className="font-grotesk font-bold text-2xl mb-2 flex items-center gap-3" style={{ color: 'var(--text)' }}>
                  <Wrench className="w-6 h-6" style={{ color: 'var(--orange)' }} /> Assembly Steps
                </h2>
                <p className="text-sm mb-6" style={{ color: 'var(--text3)' }}>Follow the photos in order. Tap any photo to see it bigger.</p>
                <DriveGallery folder={project.gallery} title={project.title + ' – assembly step'} />
              </section>
            )}
          </>
        )}
      </div>
    </section>
  );
}
