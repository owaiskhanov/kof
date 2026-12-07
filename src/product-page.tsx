import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Check, Heart, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import DepotOrderButton from '@/components/ui/depot-order-button';

export default function ProductPage() {
  const [wishlisted, setWishlisted] = useState(false);
  const [orderNote, setOrderNote] = useState('');

  return (
    <main className="page-shell">
      <header className="site-header">
        <Link className="brand-logo" to="/" aria-label="King of Fruits home">
          <img src="/brand-assets/glossy-mango-king-fruit-logo.png" alt="King of Fruits" />
        </Link>
        <div className="header-note"><span className="season-dot" /> Mango season, made more thoughtful</div>
        <a className="story-link" href="#our-promise">Our promise <ArrowRight size={15} strokeWidth={1.7} /></a>
      </header>

      <section className="product-card" id="top" aria-labelledby="product-title">
        <aside className="product-rail">
          <span className="rail-vertical">Grocery &amp; Gourmet Food&nbsp; › &nbsp;Fresh Fruits</span>
          <span className="rail-name">ALPHONSO</span>
          <span className="rail-season">THE KING OF MANGOES</span>
        </aside>

        <div className="fruit-stage" aria-label="Fresh Alphonso mangoes">
          <div className="fruit-orbit orbit-one" />
          <div className="fruit-orbit orbit-two" />
          <span className="fruit-spark spark-a"><Sparkles size={19} strokeWidth={1.3} /></span>
          <span className="fruit-spark spark-b"><Sparkles size={14} strokeWidth={1.3} /></span>
          <img className="mango-photo" src="/alphonso-mango-product-cutout.png" alt="A golden Alphonso mango, a ripe whole mango and a cut mango cheek" />
          <div className="fruit-caption"><span className="caption-mark"><Leaf size={14} strokeWidth={1.6} /></span> Grown in India. Loved everywhere.</div>
        </div>

        <div className="product-details">
          <div className="eyebrow"><span className="eyebrow-line" /> KING OF FRUITS, SEASONAL PICK</div>
          <h1 id="product-title">Aam ka<br /><em>Alphonso.</em></h1>
          <p className="product-subtitle">The golden mango, with a promise worth tasting.</p>
          <div className="price-row">
            <div className="price-lockup"><span className="rupee">₹</span><strong>1,200</strong><span className="unit">/ dozen</span></div>
            <span className="price-tag">PER DOZEN</span>
          </div>
          <p className="price-explainer">Around ₹100–₹200 above local market prices. Availability may vary by harvest and location.</p>

          <div className="product-points" aria-label="Product details">
            <div className="point"><span className="point-icon"><ShieldCheck size={17} strokeWidth={1.5} /></span><span><b>Purity comes first</b><small>Our promise is to keep mangoes pure, without carbide shortcuts.</small></span></div>
            <div className="point"><span className="point-icon"><Leaf size={17} strokeWidth={1.5} /></span><span><b>Alphonso, chosen with care</b><small>Celebrating the flavour and fragrance of India's favourite mango.</small></span></div>
            <div className="point"><span className="point-icon"><Heart size={17} strokeWidth={1.5} /></span><span><b>Fair value for Indian homes</b><small>Premium fruit should not feel out of reach.</small></span></div>
          </div>

          <div className="order-row">
            <DepotOrderButton
              label="Order Now"
              doneLabel="Request Received"
              doneMessage="Thanks for your interest. This page is a preview and does not process payments. Contact King of Fruits to confirm current harvest and delivery availability."
              onOrder={() => setOrderNote('Order preview started. No payment has been taken.')}
            />
            <button className={`wishlist-button ${wishlisted ? 'is-saved' : ''}`} type="button" aria-pressed={wishlisted} onClick={() => setWishlisted((saved) => !saved)}>
              <Heart size={17} strokeWidth={1.6} fill={wishlisted ? 'currentColor' : 'none'} />
              <span>{wishlisted ? 'SAVED' : 'ADD TO WISHLIST'}</span>
            </button>
          </div>
          <p className="order-note" aria-live="polite">{orderNote}</p>
          <div className="delivery-note"><span className="delivery-check"><Check size={12} /></span> Harvest and delivery dates confirmed before checkout</div>
        </div>

        <div className="card-pagination" aria-hidden="true"><span className="active" /><span /><span /></div>
      </section>

      <section className="promise-strip" id="our-promise">
        <div className="promise-label"><span className="promise-seal"><ShieldCheck size={22} strokeWidth={1.35} /></span><span><b>Good fruit. Honest promise.</b><small>A better mango choice, one season at a time.</small></span></div>
        <a href="mailto:hello@kingoffruits.in?subject=Alphonso%20mango%20availability">Ask about this season <ArrowRight size={15} strokeWidth={1.7} /></a>
      </section>

      <footer className="page-footer"><span>King of Fruits</span><span>Pure mangoes, for India.</span><a href="#top" aria-label="Back to top"><ArrowDown size={15} /></a></footer>
    </main>
  );
}
