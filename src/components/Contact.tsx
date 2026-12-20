import { Mail, Phone, MapPin, Clock, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';

const EMAIL = 'starkinnnovations@gmail.com';
const PHONES = [
  { label: '+91 94428 79062', href: 'tel:+919442879062' },
  { label: '+91 94860 43621', href: 'tel:+919486043621' },
];
const START_FORM =
  'https://docs.google.com/forms/d/e/1FAIpQLSeroqFJS2JF4nDOCfTm4sSG4zYFPfz_xYjAjatxEpOlajwVCw/viewform';

export default function Contact() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.07 }
    );
    ref.current?.querySelectorAll('.reveal,.reveal-l,.reveal-r').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const iconBox = (Icon: React.ElementType) => (
    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 mb-5"
      style={{ background: 'var(--orange3)' }}>
      <Icon className="w-5 h-5" style={{ color: 'var(--orange)' }} />
    </div>
  );
  const label = (text: string) => (
    <div className="text-[10px] font-bold tracking-[2px] mb-2" style={{ color: 'var(--text3)' }}>{text}</div>
  );

  return (
    <section ref={ref} className="pt-28 pb-20 px-5 lg:px-10" style={{ background: 'var(--bg)' }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-14 reveal">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[2px] mb-4"
            style={{ background: 'var(--orange3)', color: 'var(--orange)', border: '1px solid var(--orange4)' }}
          >
            ◆ GET IN TOUCH
          </div>
          <h1
            className="font-grotesk font-bold tracking-tight mb-3"
            style={{ fontSize: 'clamp(32px,4vw,52px)', color: 'var(--text)', lineHeight: 1.1 }}
          >
            Let's Build<br />
            <span style={{ color: 'var(--orange)' }}>Together.</span>
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text3)' }}>
            Have a project in mind? Call or email us and we'll get back to you within hours.
          </p>
        </div>

        {/* Ways to reach us */}
        <div className="grid md:grid-cols-3 gap-5 mb-5">
          <a href={`mailto:${EMAIL}`} className="block p-6 rounded-2xl border card-hover reveal rd1"
            style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}>
            {iconBox(Mail)}
            {label('EMAIL US')}
            <div className="font-grotesk font-bold text-base break-all" style={{ color: 'var(--text)' }}>{EMAIL}</div>
          </a>

          <div className="p-6 rounded-2xl border card-hover reveal rd2"
            style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}>
            {iconBox(Phone)}
            {label('CALL US')}
            <div className="flex flex-col gap-1">
              {PHONES.map(p => (
                <a key={p.href} href={p.href} className="font-grotesk font-bold text-base hover:opacity-80 transition-opacity"
                  style={{ color: 'var(--text)' }}>
                  {p.label}
                </a>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl border card-hover reveal rd3"
            style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}>
            {iconBox(MapPin)}
            {label('LOCATION')}
            <div className="font-grotesk font-bold text-base" style={{ color: 'var(--text)' }}>India</div>
            <div className="text-xs mt-1" style={{ color: 'var(--text3)' }}>Citywide service and doorstep delivery.</div>
          </div>
        </div>

        {/* Availability + start a project */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 p-6 rounded-2xl border reveal"
          style={{ background: 'var(--bg2)', borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--orange3)' }}>
              <Clock className="w-5 h-5" style={{ color: 'var(--orange)' }} />
            </div>
            <div>
              <div className="font-grotesk font-bold text-base" style={{ color: 'var(--text)' }}>Always Ready to Help</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text3)' }}>Sunday to Saturday · 9 AM – 6 PM</div>
            </div>
          </div>
          <a href={START_FORM} target="_blank" rel="noopener noreferrer"
            className="kbtn inline-flex items-center justify-center gap-2 font-extrabold text-sm"
            style={{ padding: '13px 26px', borderRadius: 14, color: 'var(--ink)', background: 'var(--orange)' }}>
            Start a project <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
