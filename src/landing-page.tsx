import { Link } from 'react-router-dom';
import { ArrowRight, Check, Heart, Leaf, ShieldCheck, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="landing-page" id="home">
      <header className="landing-nav">
        <Link className="landing-brand" to="/" aria-label="King of Fruits home"><img src="/brand-assets/glossy-mango-king-fruit-logo.png" alt="King of Fruits" /></Link>
        <nav aria-label="Main navigation"><a href="#our-story">Our story</a><a href="#our-promise">Our promise</a><Link className="nav-shop" to="/product">Shop Alphonso <ArrowRight size={15} /></Link></nav>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <div className="landing-eyebrow"><span /> A better mango story</div>
          <h1>Pure mangoes.<br /><em>For India.</em></h1>
          <p>Indian families deserve fruit they can feel good about, without purity becoming a privilege. We are here to make a more thoughtful mango choice accessible at a fair, honest price.</p>
          <div className="landing-actions"><Link className="landing-cta" to="/product">Discover Alphonso <ArrowRight size={16} /></Link><a className="story-cta" href="#our-story">Our story <span>↓</span></a></div>
          <div className="landing-proof"><span><Check size={13} /></span> Purity first <i /> Fair value <i /> Rooted in India</div>
        </div>
        <Link to="/product" className="landing-fruit-card" aria-label="Explore Alphonso mangoes">
          <div className="fruit-card-top"><span>IN SEASON, IN SPIRIT</span><span className="fruit-card-icon"><ArrowRight size={15} /></span></div>
          <div className="landing-fruit-halo" />
          <img src="/alphonso-mango-product-cutout.png" alt="Fresh Indian Alphonso mangoes" />
          <div className="fruit-card-bottom"><span><b>Alphonso</b><small>India's golden mango</small></span><span className="fruit-card-price">₹1,200 <small>/ dozen</small></span></div>
          <div className="landing-sticker"><Sparkles size={15} /><span>Picked with<br />care</span></div>
        </Link>
      </section>

      <section className="landing-values" aria-label="Our values">
        <article><span className="value-icon"><ShieldCheck size={20} strokeWidth={1.5} /></span><div><b>Purity comes first</b><small>A promise we take seriously</small></div></article>
        <article><span className="value-icon"><Heart size={20} strokeWidth={1.5} /></span><div><b>Fair value, always</b><small>Quality without an export-only price</small></div></article>
        <article><span className="value-icon"><Leaf size={20} strokeWidth={1.5} /></span><div><b>Rooted in India</b><small>Better choices, closer to home</small></div></article>
      </section>

      <section className="landing-story" id="our-story">
        <div className="story-number">01 <span /> THE REASON WE BEGAN</div>
        <div className="story-columns"><h2>Why should pure fruit<br />feel out of reach?</h2><div><p>For too many families, buying fruit can feel like choosing between a lower price and peace of mind. Pressure to make produce cheaper can create room for shortcuts, while premium fruit is often treated as something meant for someone else.</p><p>King of Fruits began with a simple belief: people in India deserve access to mangoes grown here, prepared with care, and offered with an honest story behind them.</p><Link to="/product" className="story-product-link">Meet our Alphonso mango <ArrowRight size={15} /></Link></div></div>
        <div className="story-quote"><span>“</span> Keep the mango pure. Keep it within reach.</div>
      </section>

      <section className="landing-promise" id="our-promise">
        <div className="promise-heading"><div className="landing-eyebrow"><span /> Our USP, our commitment</div><h2>Purity should not be<br />a luxury for export.</h2><p>We are working to keep our mangoes pure while keeping them competitively priced for Indian households.</p></div>
        <div className="promise-list">
          <article><span>01</span><div><b>Care over shortcuts</b><p>Our aim is to offer mangoes without carbide-ripening shortcuts.</p></div></article>
          <article><span>02</span><div><b>A fair premium</b><p>At ₹1,200 per dozen, we target around ₹100–₹200 above local market prices.</p></div></article>
          <article><span>03</span><div><b>One step at a time</b><p>Better fruit choices are one way we can care for our families and our food.</p></div></article>
          <Link className="promise-shop-link" to="/product">See the Alphonso product <ArrowRight size={15} /></Link>
        </div>
      </section>

      <footer className="landing-footer"><Link to="/" className="footer-brand"><img src="/brand-assets/glossy-mango-king-fruit-logo.png" alt="" />King of Fruits</Link><span>Pure mangoes, for India.</span><Link to="/product">Alphonso mango <ArrowRight size={13} /></Link></footer>
    </main>
  );
}
