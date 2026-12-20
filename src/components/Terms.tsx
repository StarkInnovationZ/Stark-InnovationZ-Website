import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const EMAIL = 'starkinnnovations@gmail.com';
const UPDATED = '20 December 2026';

/* Terms & Conditions, with the privacy notice as its last part (#privacy). */
const SECTIONS: { id: string; title: string; body: (string | string[])[] }[] = [
  {
    id: 'about',
    title: 'About these terms',
    body: [
      'These terms apply when you use this website or hire Stark InnovationZ ("we", "us") for any service: hardware, software, website or app development, CAD design, 3D printing, documentation, poster design, or training.',
      'By sending us a request, accepting a quote or paying an advance, you agree to these terms. If a written quote or agreement for your project says something different, that document applies for that project.',
    ],
  },
  {
    id: 'quotes',
    title: 'Quotes and scope',
    body: [
      'Every project starts with a quote that lists what we will deliver, the price and the expected timeline. Work starts once you confirm the quote.',
      'Anything not listed in the quote is outside the scope. New features or changes after confirmation may change the price and the timeline; we will tell you before doing that work.',
    ],
  },
  {
    id: 'payment',
    title: 'Payments',
    body: [
      'We usually ask for an advance before starting, and the balance before the final hand-over. The exact amounts and due dates are written in your quote.',
      'Prices for components and materials follow market rates at the time of purchase. If a part price changes a lot before we buy it, we will check with you first.',
      'Final files, source code and hardware are handed over once the full amount is paid.',
    ],
  },
  {
    id: 'timeline',
    title: 'Timelines and delivery',
    body: [
      'We work to meet the timeline in your quote. Delays can happen when parts arrive late, when we are waiting for your inputs or approvals, or when the scope changes; we will keep you informed.',
      'We offer doorstep delivery and on-site support where the quote says so. Delivery charges, if any, are listed in the quote.',
    ],
  },
  {
    id: 'client',
    title: 'What we need from you',
    body: [
      'Clear requirements, the content you want included (text, logos, photos, data), and timely feedback at each stage.',
      'Anything you send us must be yours to use or properly licensed. You are responsible for content you provide.',
    ],
  },
  {
    id: 'academic',
    title: 'Student and academic projects',
    body: [
      'We help students build, understand and document their projects, and we train them on how the project works.',
      'It is the student\'s responsibility to follow the rules of their college or university on outside help, and to present the work honestly.',
    ],
  },
  {
    id: 'ip',
    title: 'Ownership and our portfolio',
    body: [
      'Once the full payment is made, the final deliverables made for you belong to you.',
      'Our own tools, libraries, templates and know-how that we reuse across projects stay ours; you get the right to use them as part of your project.',
      'We may show photos, videos or a short description of the work in our portfolio, Projects page, Gallery or social media. If you want your project kept private, tell us before work starts and we will not publish it.',
    ],
  },
  {
    id: 'confidential',
    title: 'Confidentiality',
    body: [
      'We keep your ideas, documents and project details confidential and use them only to deliver your project. For patent documentation we treat everything you share as confidential.',
    ],
  },
  {
    id: 'support',
    title: 'Support, repairs and returns',
    body: [
      'If something we built does not work as described in the quote, tell us and we will fix our own workmanship at no extra cost.',
      'Damage from misuse, wrong power supply, water, physical damage or changes made by someone else is not covered; we can repair it at a separate charge.',
      'Electronic components carry only their manufacturer\'s warranty, if any.',
      '3D prints, custom hardware and custom software are made to order, so they cannot be returned once made.',
    ],
  },
  {
    id: 'cancel',
    title: 'Cancellations and refunds',
    body: [
      'You can cancel a project at any time by telling us in writing.',
      'We charge for the work done and the parts or materials bought up to that point. Any part of your advance that is left over is refunded.',
    ],
  },
  {
    id: 'training',
    title: 'Training and workshops',
    body: [
      'Session dates, fees and what is included are shared when you register. If we have to reschedule a session, we will offer a new date or a refund for that session.',
    ],
  },
  {
    id: 'liability',
    title: 'Safety and liability',
    body: [
      'Use electronics, batteries, motors and tools with care and follow the instructions we give you.',
      'Our total responsibility for any project is limited to the amount you paid us for that project. We are not responsible for indirect losses such as lost marks, lost business or lost data.',
    ],
  },
  {
    id: 'website',
    title: 'Using this website',
    body: [
      'Reviews you submit are shown publicly with the name you enter. Please do not post anything false, offensive or someone else\'s private details; we may remove such reviews.',
      'The text, photos, designs and logos on this site belong to Stark InnovationZ unless stated otherwise, and may not be copied for commercial use without permission.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    body: [
      'We collect only what you choose to give us: your name, phone number, email and project details when you contact us, fill in our form or write a review.',
      'We use it only to reply to you and to deliver your project. We do not sell or share your details with anyone else, except where a delivery partner needs your address to deliver your order.',
      'This website does not use advertising trackers. To ask us to see, correct or delete your details, email us.',
    ],
  },
  {
    id: 'law',
    title: 'Changes and governing law',
    body: [
      'We may update these terms from time to time; the date at the top shows the latest version. Projects already confirmed follow the terms in force when they were confirmed.',
      'These terms are governed by the laws of India.',
    ],
  },
];

export default function Terms() {
  const { hash } = useLocation();

  /* /terms#privacy lands on that section */
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return; }
    const el = document.getElementById(hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 50);
  }, [hash]);

  return (
    <section className="min-h-screen pt-28 pb-24 px-5 lg:px-10" style={{ background: 'var(--bg)' }}>
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[240px_minmax(0,1fr)] gap-10 lg:gap-16 items-start">

        {/* contents */}
        <nav aria-label="Sections" className="hidden lg:block sticky top-28">
          <p className="text-[10px] font-bold tracking-[2px] mb-4" style={{ color: 'var(--text3)' }}>ON THIS PAGE</p>
          <ol className="flex flex-col gap-2.5 text-[13px]">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:opacity-100 transition-opacity" style={{ color: 'var(--text3)' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'var(--orange)')}
                  onMouseLeave={e => (e.currentTarget.style.color = 'var(--text3)')}>
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[2px] mb-4"
            style={{ background: 'var(--orange3)', color: 'var(--orange)', border: '1px solid var(--orange4)' }}>
            ◆ LEGAL
          </div>
          <h1 className="font-grotesk font-bold tracking-tight mb-3"
            style={{ fontSize: 'clamp(32px,4.5vw,52px)', color: 'var(--text)', lineHeight: 1.08 }}>
            Terms &amp; <span style={{ color: 'var(--orange)' }}>Conditions</span>
          </h1>
          <p className="text-sm mb-12" style={{ color: 'var(--text3)' }}>Last updated: {UPDATED}</p>

          {SECTIONS.map((s, i) => (
            <section key={s.id} id={s.id} className="mb-10 scroll-mt-28" aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`} className="font-grotesk font-bold text-xl mb-3 flex items-baseline gap-3" style={{ color: 'var(--text)' }}>
                <span className="text-sm" style={{ color: 'var(--orange)' }}>{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h2>
              <div className="flex flex-col gap-3 text-[15px] leading-[1.75]" style={{ color: 'var(--text2)' }}>
                {s.body.map((p, k) => (typeof p === 'string' ? <p key={k}>{p}</p> : null))}
              </div>
            </section>
          ))}

          <div className="kcard rounded-2xl p-6 mt-4" style={{ background: 'var(--bg2)' }}>
            <p className="font-grotesk font-bold mb-1" style={{ color: 'var(--text)' }}>Questions about these terms?</p>
            <p className="text-sm" style={{ color: 'var(--text3)' }}>
              Email <a href={`mailto:${EMAIL}`} className="font-bold" style={{ color: 'var(--orange)' }}>{EMAIL}</a> or
              visit our <Link to="/contact" className="font-bold" style={{ color: 'var(--orange)' }}>Contact</Link> page.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
