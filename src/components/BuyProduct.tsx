import { ArrowLeft, CheckCircle2, Loader2, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { addDoc, collection, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { Link, useParams } from 'react-router-dom';
import { db } from '../firebase';
import { formatINR, parsePrice, whatsappUrl } from '../order';
import { sendOrderEmails } from '../email';

interface Product { title: string; image: string; price: number; orderText: string }

/* WhatsApp brand mark (lucide has no WhatsApp icon) */
function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}

export default function BuyProduct() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus]   = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [name, setName]       = useState('');
  const [mobile, setMobile]   = useState('');
  const [email, setEmail]     = useState('');
  const [sending, setSending] = useState(false);
  const [placed, setPlaced]   = useState<{ id: string; emailed: boolean } | null>(null);
  const [qty, setQty]         = useState(1);
  const [address, setAddress] = useState('');
  const [note, setNote]       = useState('');
  const [error, setError]     = useState('');

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    if (!id) { setStatus('missing'); return; }
    getDoc(doc(db, 'projects', id))
      .then(snap => {
        const d = snap.exists() ? snap.data() : null;
        const price = d ? parsePrice(d.Price) : null;
        if (!d || price === null) { setStatus('missing'); return; }
        setProduct({ title: d.Title || 'Product', image: d.Image || '', price, orderText: d.OrderText || '' });
        setStatus('ready');
      })
      .catch(err => { console.error('Error loading product:', err); setStatus('error'); });
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || sending) return;
    const digits = mobile.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const mail = email.trim();
    if (name.trim().length < 2) { setError('Please enter your name.'); return; }
    if (!/^[6-9]\d{9}$/.test(digits)) { setError('Please enter a valid 10-digit WhatsApp number.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { setError('Please enter a valid email address.'); return; }
    setError('');
    setSending(true);
    const order = {
      productId: id, product: product.title, image: product.image, price: product.price, quantity: qty, total: product.price * qty,
      name: name.trim(), mobile: '+91 ' + digits, email: mail, address: address.trim(), note: note.trim(),
      status: 'new', createdAt: serverTimestamp(),
    };
    try {
      const ref = await addDoc(collection(db, 'orders'), order);
      const orderId = ref.id.slice(0, 6).toUpperCase();
      const sent = await sendOrderEmails({
        order_id: orderId, product: order.product, price: formatINR(order.price), quantity: String(qty),
        total: formatINR(order.total), customer_name: order.name, customer_email: mail, customer_mobile: order.mobile,
        address: order.address || '-', note: order.note || '-', product_text: product.orderText || '',
        first_name: order.name.split(' ')[0], customer_wa: order.mobile.replace(/\D/g, ''), product_image: product.image || '', site_url: window.location.origin,
        order_date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      });
      setPlaced({ id: orderId, emailed: sent.customer });
      window.scrollTo(0, 0);
    } catch (err) {
      console.error('Order failed:', err);
      setError('Your order could not be placed. Please try again, or contact us on WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  const field = 'w-full px-4 py-3 rounded-xl text-[15px] outline-none transition-all duration-200 focus:border-[#FF6A00]';
  const fieldStyle = { background: 'var(--bg3)', border: '2px solid var(--ink)', color: 'var(--text)' };
  const label = 'block text-[11px] font-bold tracking-[2px] mb-2';

  return (
    <section className="min-h-screen pt-28 pb-24 px-5 lg:px-10" style={{ background: 'var(--bg)' }}>
      <div className="max-w-5xl mx-auto">
        <Link to={id ? `/projects/${id}` : '/projects'} className="inline-flex items-center gap-2 text-sm font-semibold mb-8 hover:opacity-70"
          style={{ color: 'var(--text3)' }}>
          <ArrowLeft className="w-4 h-4" /> Back to product
        </Link>

        {status === 'loading' && <div className="rounded-2xl animate-pulse" style={{ height: 420, background: 'var(--bg2)' }} />}

        {(status === 'missing' || status === 'error') && (
          <div className="kcard text-center py-16 px-6 rounded-2xl" style={{ background: 'var(--bg2)' }}>
            <p className="font-grotesk font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>
              {status === 'missing' ? 'This product is not available to order online' : 'Product could not be loaded'}
            </p>
            <p className="text-sm" style={{ color: 'var(--text3)' }}>
              {status === 'missing' ? 'Contact us and we will help you.' : 'Please check your connection and reload the page.'}
            </p>
          </div>
        )}

        {placed && product && (
          <div className="kcard rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto" style={{ background: 'var(--bg2)' }} role="status">
            <CheckCircle2 className="w-16 h-16 mx-auto mb-5" style={{ color: '#25D366' }} />
            <h1 className="font-grotesk font-bold mb-2" style={{ fontSize: 'clamp(26px,4vw,38px)', color: 'var(--text)', lineHeight: 1.15 }}>
              Your order has been placed!
            </h1>
            <p className="text-sm font-bold tracking-[2px] mb-6" style={{ color: 'var(--orange)' }}>ORDER #{placed.id}</p>
            <p className="text-[15px] leading-relaxed mb-2" style={{ color: 'var(--text2)' }}>
              Thank you, {name.trim().split(' ')[0]}. Our team will contact you on WhatsApp as soon as possible to confirm your requirements, delivery and payment.
            </p>
            {placed.emailed && (
              <p className="text-sm mb-2" style={{ color: 'var(--text3)' }}>A confirmation has been sent to <b style={{ color: 'var(--text2)' }}>{email.trim()}</b>.</p>
            )}
            <div className="inline-flex flex-col items-start gap-1 text-left text-sm rounded-xl px-5 py-4 my-6" style={{ background: 'var(--bg3)', color: 'var(--text2)' }}>
              <span><b>{product.title}</b></span>
              <span>{qty} × {formatINR(product.price)} = <b style={{ color: 'var(--orange)' }}>{formatINR(product.price * qty)}</b></span>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/projects" className="kbtn inline-flex items-center gap-2 font-extrabold text-sm"
                style={{ padding: '12px 22px', borderRadius: 14, background: 'var(--orange)', color: 'var(--ink)' }}>
                <ShoppingBag className="w-4 h-4" /> Back to projects
              </Link>
              <a href={whatsappUrl(`Hi, I placed order #${placed.id} for ${product.title} on your website.`)} target="_blank" rel="noopener noreferrer"
                className="kbtn inline-flex items-center gap-2 font-extrabold text-sm"
                style={{ padding: '12px 22px', borderRadius: 14, background: '#fff', color: 'var(--ink)' }}>
                <WhatsAppIcon className="w-4 h-4" /> Questions? Chat with us
              </a>
            </div>
          </div>
        )}

        {status === 'ready' && product && !placed && (
          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-8 items-start">
            {/* order summary */}
            <aside className="kcard rounded-2xl overflow-hidden" style={{ background: 'var(--bg2)' }}>
              {product.image && (
                <div style={{ aspectRatio: '16 / 9', background: '#0d0d0d', borderBottom: '3px solid var(--ink)' }}>
                  <img src={product.image} alt="" referrerPolicy="no-referrer" className="w-full h-full object-contain" />
                </div>
              )}
              <div className="p-6">
                <div className="text-[11px] font-bold tracking-[2px] mb-2" style={{ color: 'var(--orange)' }}>YOUR ORDER</div>
                <h1 className="font-grotesk font-bold text-xl mb-4" style={{ color: 'var(--text)', lineHeight: 1.25 }}>{product.title}</h1>
                <div className="flex items-center justify-between py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-sm" style={{ color: 'var(--text3)' }}>Price</span>
                  <span className="font-bold" style={{ color: 'var(--text)' }}>{formatINR(product.price)}</span>
                </div>
                <div className="flex items-center justify-between py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-sm" style={{ color: 'var(--text3)' }}>Quantity</span>
                  <span className="font-bold" style={{ color: 'var(--text)' }}>× {qty}</span>
                </div>
                <div className="flex items-center justify-between pt-4" style={{ borderTop: '2px solid var(--ink)' }}>
                  <span className="font-bold" style={{ color: 'var(--text)' }}>Total</span>
                  <span className="font-hero" style={{ fontSize: 34, color: 'var(--orange)' }}>{formatINR(product.price * qty)}</span>
                </div>
                {product.orderText && (
                  <p className="text-sm leading-relaxed mt-4 whitespace-pre-line" style={{ color: 'var(--text2)' }}>{product.orderText}</p>
                )}
              </div>
            </aside>

            {/* buyer details */}
            <form onSubmit={submit} className="kcard rounded-2xl p-6 lg:p-8" style={{ background: 'var(--bg2)' }} noValidate>
              <h2 className="font-grotesk font-bold text-2xl mb-1" style={{ color: 'var(--text)' }}>Request your order</h2>
              <p className="text-sm mb-7" style={{ color: 'var(--text3)' }}>
                Fill in your details. We will contact you on WhatsApp to confirm the order, delivery and payment.
              </p>

              <div className="flex flex-col gap-5">
                <div>
                  <label htmlFor="o-product" className={label} style={{ color: 'var(--text3)' }}>PRODUCT</label>
                  <input id="o-product" value={product.title} readOnly className={field} style={{ ...fieldStyle, opacity: 0.8 }} />
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="o-price" className={label} style={{ color: 'var(--text3)' }}>PRICE</label>
                    <input id="o-price" value={formatINR(product.price)} readOnly className={field} style={{ ...fieldStyle, opacity: 0.8 }} />
                  </div>
                  <div>
                    <span className={label} style={{ color: 'var(--text3)' }}>QUANTITY</span>
                    <div className="flex items-center gap-2">
                      <button type="button" aria-label="One less" onClick={() => setQty(q => Math.max(1, q - 1))}
                        className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ ...fieldStyle }}>
                        <Minus className="w-4 h-4" />
                      </button>
                      <output aria-live="polite" className="flex-1 text-center font-bold text-lg" style={{ color: 'var(--text)' }}>{qty}</output>
                      <button type="button" aria-label="One more" onClick={() => setQty(q => Math.min(20, q + 1))}
                        className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ ...fieldStyle }}>
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="o-name" className={label} style={{ color: 'var(--orange)' }}>YOUR NAME</label>
                  <input id="o-name" required autoComplete="name" value={name} onChange={e => setName(e.target.value)}
                    placeholder="Full name" className={field} style={fieldStyle} />
                </div>
                <div>
                  <label htmlFor="o-mobile" className={label} style={{ color: 'var(--orange)' }}>WHATSAPP NUMBER</label>
                  <input id="o-mobile" required type="tel" inputMode="numeric" autoComplete="tel" value={mobile}
                    onChange={e => setMobile(e.target.value)} placeholder="10-digit WhatsApp number" className={field} style={fieldStyle} />
                </div>
                <div>
                  <label htmlFor="o-email" className={label} style={{ color: 'var(--orange)' }}>EMAIL</label>
                  <input id="o-email" required type="email" autoComplete="email" value={email}
                    onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className={field} style={fieldStyle} />
                </div>
                <div>
                  <label htmlFor="o-address" className={label} style={{ color: 'var(--text3)' }}>DELIVERY ADDRESS <span className="font-normal tracking-normal">(optional)</span></label>
                  <textarea id="o-address" rows={2} autoComplete="street-address" value={address} onChange={e => setAddress(e.target.value)}
                    placeholder="House, street, city, PIN" className={`${field} resize-none`} style={fieldStyle} />
                </div>
                <div>
                  <label htmlFor="o-note" className={label} style={{ color: 'var(--text3)' }}>NOTE <span className="font-normal tracking-normal">(optional)</span></label>
                  <input id="o-note" value={note} onChange={e => setNote(e.target.value)}
                    placeholder="Colour, gift, delivery date…" className={field} style={fieldStyle} />
                </div>

                {error && <p role="alert" className="text-sm font-semibold" style={{ color: '#FF5252' }}>{error}</p>}

                <button type="submit" disabled={sending} className="kbtn inline-flex items-center justify-center gap-3 font-extrabold text-base w-full disabled:opacity-70"
                  style={{ padding: '15px 24px', borderRadius: 14, background: 'var(--orange)', color: '#0b0a09' }}>
                  {sending ? <><Loader2 className="w-5 h-5 animate-spin" /> Placing your order…</> : <><ShoppingBag className="w-5 h-5" /> Place order</>}
                </button>
                <p className="flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--text3)' }}>
                  <ShieldCheck className="w-4 h-4" /> No payment now — we confirm everything with you first.
                </p>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
