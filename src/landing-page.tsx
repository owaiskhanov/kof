import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Check, Heart, Leaf, ShieldCheck, Sparkles } from 'lucide-react';

const journey = [
  {
    number: '01',
    title: 'Grown on the farm',
    text: 'It starts with mango trees, warm sun, and the patient work of Indian growers.',
    image: '/story-alphonso-orchard.jpg',
    alt: 'Alphonso mango trees in a sunlit Indian orchard',
    tag: 'THE ORCHARD',
  },
  {
    number: '02',
    title: 'Picked with care',
    text: 'Each mango deserves a thoughtful hand, from the branch to the harvest basket.',
    image: '/story-mango-harvest.jpg',
    alt: 'A farmer carefully picking a ripe mango from the tree',
    tag: 'THE HARVEST',
  },
  {
    number: '03',
    title: 'Received at our warehouse',
    text: 'At our warehouse, fruit is handled with care before it continues on its way to you.',
    image: '/story-warehouse-care.jpg',
    alt: 'Workers inspecting mangoes in a produce warehouse',
    tag: 'THE WAREHOUSE',
  },
];

export default function LandingPage() {
  return (
    <main className="landing-page" id="home">
      <section className="immersive-hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <header className="landing-nav">
          <Link className="landing-brand" to="/" aria-label="King of Fruits home"><img src="/brand-assets/glossy-mango-king-fruit-logo.png?v=2" alt="" /><span>King of Fruits<small>PURE MANGOES, FOR INDIA</small></span></Link>
          <nav aria-label="Main navigation"><a href="#farm-to-warehouse">Our journey</a><a href="#our-promise">Our promise</a><Link className="nav-shop" to="/product">Shop Alphonso <ArrowRight size={15} /></Link></nav>
        </header>
        <div className="landing-hero-inner">
          <div className="landing-copy">
            <div className="landing-eyebrow"><span /> A better mango story</div>
            <h1><span>Pure mangoes.</span><em>For India.</em></h1>
            <p>Indian families deserve fruit they can feel good about, without purity becoming a privilege. We are here to make a more thoughtful mango choice accessible at a fair, honest price.</p>
            <div className="landing-actions"><Link className="landing-cta" to="/product">Discover Alphonso <ArrowRight size={16} /></Link><a className="story-cta" href="#farm-to-warehouse">From farm to warehouse <ArrowDown size={14} /></a></div>
            <div className="landing-proof"><span><Check size={13} /></span> Purity first <i /> Fair value <i /> Rooted in India</div>
          </div>
          <Link to="/product" className="landing-fruit-card" aria-label="Explore Alphonso mangoes">
            <div className="fruit-card-top"><span>INDIAN MANGOES, WITH CARE</span><span className="fruit-card-icon"><ArrowRight size={15} /></span></div>
            <div className="landing-fruit-halo" />
            <img className="hero-mango-art" src="/alphonso-mango-hero.png" alt="Fresh Indian Alphonso mangoes" />
            <div className="fruit-card-bottom"><span><b>Alphonso</b><small>India's golden mango</small></span><span className="fruit-card-price">₹1,200 <small>/ dozen</small></span></div>
            <div className="landing-sticker"><Sparkles size={15} /><span>Picked with<br />care</span></div>
          </Link>
        </div>
        <a className="hero-scroll" href="#farm-to-warehouse"><span /> Scroll to explore</a>
      </section>

      <div className="landing-content">
        <section className="landing-values" aria-label="Our values">
          <article><span className="value-icon"><ShieldCheck size={20} strokeWidth={1.5} /></span><div><b>Purity comes first</b><small>A promise we take seriously</small></div></article>
          <article><span className="value-icon"><Heart size={20} strokeWidth={1.5} /></span><div><b>Fair value, always</b><small>Quality without an export-only price</small></div></article>
          <article><span className="value-icon"><Leaf size={20} strokeWidth={1.5} /></span><div><b>Rooted in India</b><small>Better choices, closer to home</small></div></article>
        </section>

        <section className="farm-journey" id="farm-to-warehouse">
          <div className="journey-heading">
            <div><div className="story-number">01 <span /> FROM FARM TO OUR WAREHOUSE</div><h2>A little more care<br />at every step.</h2></div>
            <p>Our Alphonso story follows the fruit from Indian farms to our warehouse, and onward to your home. Each step matters. <small>Story images are illustrative. We will replace these with real farm and warehouse photos as they become available.</small></p>
          </div>
          <div className="journey-grid">{journey.map((step) => (
            <article className="journey-card" key={step.number}>
              <div className="journey-image"><img src={step.image} alt={step.alt} loading="lazy" /><span className="journey-tag">{step.tag}</span><span className="journey-number">{step.number}</span></div>
              <div className="journey-card-copy"><h3>{step.title}</h3><p>{step.text}</p></div>
            </article>
          ))}</div>
          <div className="journey-trail" aria-hidden="true"><span /><span /><span /></div>
        </section>

        <section className="landing-story" id="our-story">
          <div className="story-number">02 <span /> WHY WE BEGAN</div>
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
      </div>

      <footer className="landing-footer"><Link to="/" className="footer-brand"><img src="/brand-assets/glossy-mango-king-fruit-logo.png?v=2" alt="" />King of Fruits</Link><span>Pure mangoes, for India.</span><Link to="/product">Alphonso mango <ArrowRight size={13} /></Link></footer>
    </main>
  );
}
