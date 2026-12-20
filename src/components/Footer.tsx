import { Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useServices } from '../useServices';

export default function Footer() {
  const services = useServices();   // live from Firestore
  return (
    <footer className="py-14 px-5 lg:px-10" style={{ background: '#1C1C1C', color: 'rgba(245,243,240,0.85)', borderTop: '2px solid var(--orange)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-sm text-white"
                style={{ background: 'linear-gradient(135deg,var(--orange),var(--orange2))' }}>
                S
              </div>
              <span className="font-grotesk font-bold text-sm" style={{ color: 'rgba(245,243,240,0.9)' }}>
                Stark InnovationZ
              </span>
            </div>
            <div className="text-[9px] tracking-[3px] mb-4 font-bold" style={{ color: 'var(--orange)' }}>
              INNOVATE · BUILD · DELIVER
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(245,243,240,0.6)', maxWidth: '220px' }}>
              Transforming ideas into reality through innovative project development.
            </p>
          </div>

          {/* Nav */}
          <div>
            <h4 className="text-[9px] tracking-[3px] font-bold mb-5" style={{ color: 'var(--orange)' }}>NAVIGATION</h4>
            <ul className="flex flex-col gap-3 list-none">
              {[{ path: '/', label: 'Home' }, { path: '/services', label: 'Services' }, { path: '/projects', label: 'Projects' }, { path: '/gallery', label: 'Gallery' }, { path: '/about', label: 'About' }, { path: '/team', label: 'Team' }, { path: '/contact', label: 'Contact' }].map(i => (
                <li key={i.path}>
                  <Link to={i.path} className="text-xs transition-colors duration-200"
                    style={{ color: 'rgba(245,243,240,0.62)' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'rgba(245,243,240,0.9)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(245,243,240,0.62)')}>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-[9px] tracking-[3px] font-bold mb-5" style={{ color: 'var(--orange)' }}>SERVICES</h4>
            <ul className="flex flex-col gap-3 list-none">
              {services.map(svc => svc.title).map(s => (
                <li key={s}>
                  <Link to="/services" className="text-xs transition-colors duration-200"
                    style={{ color: 'rgba(245,243,240,0.62)' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'rgba(245,243,240,0.9)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(245,243,240,0.62)')}>
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[9px] tracking-[3px] font-bold mb-5" style={{ color: 'var(--orange)' }}>CONTACT</h4>
            <ul className="flex flex-col gap-4 list-none">
              {[
                { Icon: Mail,   val: 'starkinnnovations@gmail.com', href: 'mailto:starkinnnovations@gmail.com' },
                { Icon: Phone,  val: '+91 94428 79062\n+91 94860 43621',  href: 'tel:+919442879062' },
                { Icon: MapPin, val: 'India',                              href: '#' },
              ].map(({ Icon, val, href }) => (
                <li key={val} className="flex items-start gap-2.5">
                  <Icon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: 'var(--orange)' }} />
                  <a href={href} className="text-xs leading-relaxed transition-colors duration-200 break-all whitespace-pre-line"
                    style={{ color: 'rgba(245,243,240,0.62)' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'rgba(245,243,240,0.9)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(245,243,240,0.62)')}>
                    {val}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-8"
          style={{ borderTop: '1px solid rgba(245,243,240,0.08)' }}>
          <span className="text-[10px] tracking-wide" style={{ color: 'rgba(245,243,240,0.5)' }}>
            © {new Date().getFullYear()} STARK INNOVATIONZ. ALL RIGHTS RESERVED.
          </span>
          <div className="flex gap-5">
            {[{ label: 'Privacy Policy', to: '/terms#privacy' }, { label: 'Terms & Conditions', to: '/terms' }].map(t => (
              <Link key={t.label} to={t.to} className="text-[11px] transition-colors duration-200"
                style={{ color: 'rgba(245,243,240,0.6)' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#FF6A00')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(245,243,240,0.6)')}>
                {t.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}