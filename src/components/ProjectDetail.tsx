import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Link, useParams } from 'react-router-dom';
import { db } from '../firebase';

interface Project {
  title: string; description: string; category: string;
  image: string; link: string; instagram: string; doc: string;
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
          doc: d.Doc || '',
        });
        setStatus('ready');
      })
      .catch(err => { console.error('Error loading project:', err); setStatus('error'); });
  }, [id]);


  const btn = 'inline-flex items-center gap-2 font-bold text-sm transition-all duration-200 hover:-translate-y-0.5';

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
            <div className={`grid gap-8 items-start mb-10 ${project.image ? 'lg:grid-cols-2' : ''}`}>
              {project.image && (
                <div className="rounded-2xl overflow-hidden"
                  style={{ background: 'var(--bg3)', border: '1px solid var(--border)' }}>
                  <img src={project.image} alt={project.title} referrerPolicy="no-referrer" className="block w-full h-auto" />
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
                  <p className="text-sm leading-relaxed mb-7 whitespace-pre-line" style={{ color: 'var(--text2)' }}>
                    {project.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  {project.doc && (
                    <a href={project.doc} target="_blank" rel="noopener noreferrer" className={`${btn} text-white`}
                      style={{
                        padding: '12px 22px', borderRadius: 10,
                        background: 'linear-gradient(135deg,var(--orange),var(--orange2))',
                        boxShadow: '0 6px 24px rgba(249,115,22,0.3)',
                      }}>
                      <FileText className="w-4 h-4" /> Open Document
                    </a>
                  )}
                  {project.link && (
                    <a href={project.link} target="_blank" rel="noopener noreferrer" className={btn}
                      style={{ padding: '12px 22px', borderRadius: 10, background: 'var(--bg2)', color: 'var(--text)', border: '1px solid var(--border)' }}>
                      Open Link <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                  {project.instagram && (
                    <a href={project.instagram} target="_blank" rel="noopener noreferrer" className={btn}
                      style={{ padding: '12px 22px', borderRadius: 10, background: 'var(--bg2)', color: 'var(--text)', border: '1px solid var(--border)' }}>
                      Watch on Instagram <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
