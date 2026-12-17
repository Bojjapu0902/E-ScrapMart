import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

/* ─── Injected keyframes ─────────────────────────────────────── */
const INJECT_CSS = `
  @keyframes lp-ticker { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
  @keyframes lp-float  { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-10px)} }
  @keyframes lp-pulse2 { 0%,100%{opacity:1} 50%{opacity:.4} }
  .lp-ticker { animation: lp-ticker 28s linear infinite; white-space:nowrap; }
  .lp-float  { animation: lp-float 5.5s ease-in-out infinite; }
  .lp-dot-pulse { animation: lp-pulse2 1.8s ease-in-out infinite; }
`;

/* ─── Motion shortcuts ───────────────────────────────────────── */
const vp   = { once: true, amount: 0.12 };
const fUp  = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } } };
const stag = (d = 0.1) => ({ hidden: {}, visible: { transition: { staggerChildren: d } } });

/* ─── Data ───────────────────────────────────────────────────── */
const TICKER = [
  '♻ Responsible E-Recycling', '🌱 Save The Planet', '💚 Green Kakinada Initiative',
  '⚡ Instant Cash Payment',   '🚛 Free Doorstep Pickup',  '✅ Verified Pickup Team',
  '📱 All Electronics Accepted','💰 Best Market Rates',
];

const INITIATIVES = [
  {
    n:'01', emoji:'🚛', title:'Free Doorstep Pickup',
    short:'We drive to your home — zero cost, zero hassle.',
    desc:'Schedule a pickup at your convenience. Our verified team arrives at your address, handles all the heavy lifting, and pays you on the spot. Serving all areas within 40 km of Kakinada.',
    tags:['Free of Cost','On-Time','Verified Team','Cash on Pickup'],
    bg:'linear-gradient(145deg,#002F34,#004D54)', tc:'#23E5DB',
  },
  {
    n:'02', emoji:'♻️', title:'E-Waste Collection Drives',
    short:'Community events for bulk e-waste collection.',
    desc:'We run regular drives at apartment complexes, offices and residential communities, making it easy to offload e-waste in bulk and ensure it is safely recycled.',
    tags:['Community','Bulk Collection','Eco-Certified','Safe Disposal'],
    bg:'linear-gradient(145deg,#064E3B,#065F46)', tc:'#4ADE80',
  },
  {
    n:'03', emoji:'💰', title:'Fair & Transparent Pricing',
    short:'Weekly-updated rates. No surprise deductions.',
    desc:'Our prices are refreshed weekly based on live scrap market data. What you see is what you get — no last-minute price drops, no hidden deductions at the door.',
    tags:['Market-Based Rates','No Surprises','Upfront Estimate'],
    bg:'linear-gradient(145deg,#1e3a5f,#1E40AF)', tc:'#93C5FD',
  },
  {
    n:'04', emoji:'🌿', title:'Responsible E-Recycling',
    short:'100% of collected appliances safely processed.',
    desc:'Every item collected is routed to certified recyclers or refurbishers. We divert tonnes of hazardous e-waste from landfills each year, making Kakinada greener.',
    tags:['Zero Landfill','Certified Partners','Eco-Friendly'],
    bg:'linear-gradient(145deg,#3B0764,#5B21B6)', tc:'#C4B5FD',
  },
];

const IMPACT = [
  { emoji:'📱', title:'Collect Old Electronics',
    desc:"Mobile phones, laptops and gadgets — responsibly collected, data-wiped and recycled.",
    bg:'linear-gradient(145deg,#3B0764,#5B21B6)', tag:'Mobile & IT' },
  { emoji:'♻️', title:'Recycle E-Waste Safely',
    desc:"Every kg collected prevents toxic materials from entering Kakinada's soil and waterways.",
    bg:'linear-gradient(145deg,#002F34,#004D54)', tag:'Environment' },
  { emoji:'🌱', title:'Green Kakinada Drive',
    desc:'Partnering with local communities for cleaner, greener scrap management across the region.',
    bg:'linear-gradient(145deg,#064E3B,#065F46)', tag:'Community' },
];

const ECO = [
  { emoji:'🧊', title:'Large Appliances',
    desc:'Fridges, ACs, washing machines — safe metal recovery and eco disposal.',
    g:'linear-gradient(135deg,#EFF6FF,#BFDBFE)', a:'#3B82F6', price:'₹800–₹8,000' },
  { emoji:'💻', title:'Computers & IT',
    desc:'Laptops, desktops, printers, servers — data wiped and components recovered.',
    g:'linear-gradient(135deg,#FAF5FF,#E9D5FF)', a:'#8B5CF6', price:'₹500–₹12,000' },
  { emoji:'📺', title:'Entertainment Devices',
    desc:'TVs, consoles, audio systems — safe panel disposal and material recovery.',
    g:'linear-gradient(135deg,#FFF7ED,#FED7AA)', a:'#F97316', price:'₹200–₹15,000' },
];

const TESTIMONIALS = [
  { n:'Ravi Kumar',      role:'Kakinada · Refrigerator',    i:'RK', a:'#23E5DB',
    text:'"Listed my old refrigerator and within 24 hours the team called and fixed a pickup. Got paid ₹3,200 on the spot via UPI. Absolutely hassle-free!"' },
  { n:'Sunitha Prasad',  role:'Samalkot · Air Conditioner',  i:'SP', a:'#FFCD1E',
    text:'"Sold my broken AC at a great rate. The team was professional, came on time, payment was immediate. No bargaining, no drama — just smooth!"' },
  { n:'Venkat Mohan',    role:'Rajahmundry · 3 Laptops',     i:'VM', a:'#23E5DB',
    text:'"Had 3 old laptops. Listed all of them and got ₹14,000 combined. The guys even helped carry them downstairs. Highly recommended!"' },
];

const FOOTER = {
  Support: ['FAQ','Contact Us','Report a Bug','Request a Feature'],
  About:   ['Company','Careers','Blog','Privacy Policy'],
  Help:    ['Help Center','Information','Videos','Community'],
  Product: ['For Sellers','Admin Portal','Pricing','API'],
};

/* ─── Small helpers ──────────────────────────────────────────── */
function Stars({ n = 5 }) {
  return (
    <div style={{ display:'flex', gap:2 }}>
      {Array.from({ length: n }).map((_,i) => (
        <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill="#FFCD1E">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  );
}

function Chevron({ open }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round"
      style={{ transition:'transform .25s', transform: open ? 'rotate(180deg)' : 'none', flexShrink:0 }}>
      <path d="M6 9l6 6 6-6"/>
    </svg>
  );
}

/* ════════════════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [openIdx, setOpenIdx] = useState(0);
  const cssRef = useRef(false);

  useEffect(() => {
    if (cssRef.current) return;
    const s = document.createElement('style');
    s.textContent = INJECT_CSS;
    document.head.appendChild(s);
    cssRef.current = true;
  }, []);

  const item = INITIATIVES[openIdx];

  return (
    <div className="overflow-x-hidden" style={{ fontFamily:"'Inter',system-ui,sans-serif", color:'#1e293b' }}>

      {/* ══════════════ NAVBAR ══════════════ */}
      <nav className="sticky top-0 z-50"
        style={{ background:'rgba(0,47,52,0.96)', backdropFilter:'blur(16px)', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between" style={{ height:64 }}>

          <Link to="/" className="flex items-center gap-2.5 no-underline">
            <div className="rounded-xl flex items-center justify-center font-black text-lg"
              style={{ width:36, height:36, background:'linear-gradient(135deg,#23E5DB,#FFCD1E)', color:'#002F34' }}>♻</div>
            <span className="font-black text-lg text-white" style={{ letterSpacing:'-0.3px' }}>
              E-Scrap<span style={{ color:'#FFCD1E' }}>Bazar</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {[['#categories','Categories'],['#how-it-works','How It Works'],['#rates','Rates'],['#about','About']].map(([h,l]) => (
              <a key={l} href={h} className="text-sm font-medium no-underline transition-colors duration-200"
                style={{ color:'rgba(255,255,255,0.7)' }}
                onMouseEnter={e => e.currentTarget.style.color='#fff'}
                onMouseLeave={e => e.currentTarget.style.color='rgba(255,255,255,0.7)'}>
                {l}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login" className="hidden sm:block text-sm font-medium no-underline"
              style={{ color:'rgba(255,255,255,0.65)' }}>Sign In</Link>
            <Link to="/post-ad" className="font-black text-sm no-underline rounded-xl transition-all"
              style={{ background:'#FFCD1E', color:'#002F34', padding:'0.45rem 1.125rem' }}>
              Sell Now
            </Link>
          </div>
        </div>
      </nav>


      {/* ══════════════ HERO ══════════════ */}
      <section className="relative overflow-hidden"
        style={{ background:'linear-gradient(135deg,#002F34 0%,#004D54 52%,#006B73 100%)', padding:'6rem 1.5rem 5rem' }}>

        {/* Background textures */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity:.052 }}>
          <defs><pattern id="lp-h-dots" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="white"/>
          </pattern></defs>
          <rect width="100%" height="100%" fill="url(#lp-h-dots)"/>
        </svg>
        <div className="absolute pointer-events-none rounded-full"
          style={{ top:-80, left:-80, width:340, height:340, background:'rgba(35,229,219,0.12)', filter:'blur(60px)' }}/>
        <div className="absolute pointer-events-none rounded-full"
          style={{ bottom:-60, right:-60, width:300, height:300, background:'rgba(255,205,30,0.10)', filter:'blur(60px)' }}/>

        <div className="relative max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          {/* LEFT — copy */}
          <motion.div variants={stag(0.1)} initial="hidden" animate="visible">

            <motion.div variants={fUp} className="inline-flex items-center gap-2 rounded-full mb-6"
              style={{ background:'rgba(35,229,219,0.12)', border:'1px solid rgba(35,229,219,0.25)', padding:'0.3rem 1rem' }}>
              <span className="lp-dot-pulse rounded-full"
                style={{ width:8, height:8, background:'#4ade80', display:'inline-block', flexShrink:0 }}/>
              <span className="text-xs font-bold" style={{ color:'#23E5DB' }}>Kakinada's #1 E-Waste Platform</span>
            </motion.div>

            <motion.h1 variants={fUp} className="font-black text-white leading-tight mb-4"
              style={{ fontSize:'clamp(2rem,4.5vw,3.4rem)', letterSpacing:'-1px' }}>
              Efficient Scrap<br/>
              Collection Services<br/>
              <span style={{ color:'#FFCD1E' }}>Near You</span>
            </motion.h1>

            <motion.p variants={fUp} className="leading-relaxed mb-8"
              style={{ color:'rgba(255,255,255,0.65)', fontSize:'1rem', maxWidth:440 }}>
              Kakinada's trusted platform for selling old appliances. We pick up from your doorstep and pay on the spot — cash or UPI, no middlemen, no delays.
            </motion.p>

            <motion.div variants={fUp} className="flex flex-wrap items-center gap-3 mb-10">
              <Link to="/post-ad" className="inline-flex items-center gap-2 font-black text-sm no-underline rounded-xl"
                style={{ background:'#FFCD1E', color:'#002F34', padding:'0.8rem 1.875rem', boxShadow:'0 4px 20px rgba(255,205,30,0.32)' }}>
                Get Started
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/>
                </svg>
              </Link>
              <a href="#how-it-works" className="font-semibold text-sm no-underline rounded-xl"
                style={{ color:'rgba(255,255,255,0.75)', border:'1.5px solid rgba(255,255,255,0.22)', padding:'0.75rem 1.375rem' }}>
                How It Works
              </a>
            </motion.div>

            <motion.div variants={fUp} className="flex gap-8 flex-wrap">
              {[['500+','Active Listings'],['200+','Happy Sellers'],['40 km','Service Radius']].map(([v,l]) => (
                <div key={l}>
                  <div className="font-black leading-none mb-0.5" style={{ fontSize:'1.5rem', color:'#FFCD1E' }}>{v}</div>
                  <div className="font-medium" style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.42)' }}>{l}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* RIGHT — floating card cluster */}
          <motion.div className="lp-float relative flex justify-center items-center"
            initial={{ opacity:0, x:40 }} animate={{ opacity:1, x:0 }} transition={{ duration:0.65, delay:0.2 }}
            style={{ height:440 }}>

            {/* Central card */}
            <div className="absolute rounded-3xl text-center"
              style={{ width:192, top:'50%', left:'50%', transform:'translate(-50%,-50%)',
                background:'linear-gradient(145deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))',
                backdropFilter:'blur(12px)', border:'1px solid rgba(255,255,255,0.14)',
                padding:'1.875rem 1.5rem', boxShadow:'0 24px 60px rgba(0,0,0,0.42)' }}>
              <div style={{ fontSize:'3.5rem', marginBottom:'0.625rem' }}>♻</div>
              <div className="font-black leading-none mb-1" style={{ fontSize:'1.75rem', color:'#FFCD1E' }}>1,000+</div>
              <div className="font-semibold" style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.58)' }}>Appliances Collected</div>
              <div style={{ height:1, background:'rgba(255,255,255,0.1)', margin:'0.75rem 0' }}/>
              <div style={{ fontSize:'0.65rem', color:'rgba(255,255,255,0.32)', fontWeight:500 }}>Since 2022 · Kakinada</div>
            </div>

            {/* Floating mini-cards */}
            {[
              { emoji:'🧊', label:'Refrigerators',    price:'₹1,500–₹5,000',  c:'#3B82F6', pos:{ top:'6%',  left:'-2%'  } },
              { emoji:'❄️', label:'Air Conditioners', price:'₹2,000–₹8,000',  c:'#0EA5E9', pos:{ top:'3%',  right:'-4%' } },
              { emoji:'💻', label:'Laptops',           price:'₹2,000–₹12,000', c:'#8B5CF6', pos:{ bottom:'6%',left:'-5%'  } },
              { emoji:'📱', label:'Mobile Phones',     price:'₹500–₹10,000',   c:'#EC4899', pos:{ bottom:'8%',right:'-3%' } },
            ].map(({ emoji, label, price, c, pos }) => (
              <div key={label} className="absolute bg-white rounded-2xl"
                style={{ ...pos, padding:'0.875rem 1rem', boxShadow:'0 12px 32px rgba(0,0,0,0.22)', minWidth:126, zIndex:2 }}>
                <div style={{ fontSize:'1.5rem', marginBottom:4 }}>{emoji}</div>
                <div className="font-black text-sm" style={{ color:'#002F34', marginBottom:2 }}>{label}</div>
                <div className="font-bold" style={{ fontSize:'0.65rem', color:c }}>{price}</div>
              </div>
            ))}

            {/* Payment badge */}
            <div className="absolute flex items-center gap-2 rounded-full"
              style={{ bottom:'-2%', left:'50%', transform:'translateX(-50%)',
                background:'#FFCD1E', padding:'0.375rem 1rem',
                boxShadow:'0 8px 24px rgba(255,205,30,0.36)', zIndex:3, whiteSpace:'nowrap' }}>
              <span>💰</span>
              <span className="font-black" style={{ fontSize:'0.72rem', color:'#002F34' }}>Cash or UPI · Instant</span>
            </div>
          </motion.div>
        </div>
      </section>


      {/* ══════════════ TICKER ══════════════ */}
      <div className="overflow-hidden"
        style={{ background:'#001A1E', borderTop:'1px solid rgba(255,255,255,0.05)', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
        <div className="lp-ticker inline-flex items-center" style={{ padding:'0.875rem 0' }}>
          {[...TICKER, ...TICKER].map((t, i) => (
            <React.Fragment key={i}>
              <span className="font-semibold" style={{ color:'rgba(255,255,255,0.65)', fontSize:'0.8rem', padding:'0 2.5rem' }}>{t}</span>
              <span style={{ color:'#23E5DB', fontSize:'0.55rem', flexShrink:0 }}>◆</span>
            </React.Fragment>
          ))}
        </div>
      </div>


      {/* ══════════════ TRANSFORMING SCRAP INTO VALUE ══════════════ */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">

          {/* LEFT — bento grid */}
          <motion.div variants={fUp} initial="hidden" whileInView="visible" viewport={vp}>
            <div className="inline-flex items-center gap-2 rounded-full mb-5"
              style={{ background:'rgba(0,47,52,0.07)', border:'1px solid rgba(0,47,52,0.12)', padding:'0.3rem 0.875rem' }}>
              <span className="rounded-full" style={{ width:6, height:6, background:'#002F34', display:'inline-block' }}/>
              <span className="font-bold" style={{ fontSize:'0.72rem', color:'#002F34', letterSpacing:'0.04em' }}>Explore Our Solutions</span>
            </div>

            {/* Bento 2-col, left cell spans 2 rows */}
            <div style={{ display:'grid', gridTemplateColumns:'1.35fr 1fr', gridTemplateRows:'185px 185px', gap:'0.75rem' }}>

              <div className="rounded-2xl flex flex-col items-center justify-center text-white"
                style={{ background:'linear-gradient(145deg,#002F34,#004D54)', padding:'1.5rem', gridRow:'1 / 3' }}>
                <div style={{ fontSize:'3.25rem', marginBottom:'0.75rem' }}>🏭</div>
                <div className="font-black text-center leading-snug mb-1" style={{ fontSize:'0.95rem' }}>E-Waste Collection Centre</div>
                <div style={{ fontSize:'0.68rem', color:'rgba(255,255,255,0.48)', marginTop:4 }}>Kakinada City</div>
                <div className="flex gap-1 flex-wrap justify-center mt-4">
                  {['Certified','Safe Disposal'].map(t => (
                    <span key={t} className="font-bold"
                      style={{ fontSize:'0.6rem', background:'rgba(35,229,219,0.15)', color:'#23E5DB', border:'1px solid rgba(35,229,219,0.22)', borderRadius:999, padding:'0.15rem 0.5rem' }}>{t}</span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl flex flex-col items-center justify-center"
                style={{ background:'linear-gradient(135deg,#EFF6FF,#BFDBFE)', padding:'1rem' }}>
                <div style={{ fontSize:'2rem', marginBottom:'0.375rem' }}>💻</div>
                <div className="font-bold text-center" style={{ fontSize:'0.78rem', color:'#1D4ED8' }}>Computers & IT</div>
                <div className="font-black" style={{ fontSize:'0.65rem', color:'#3B82F6', marginTop:3 }}>₹1,000–₹12,000</div>
              </div>

              <div className="rounded-2xl flex flex-col items-center justify-center"
                style={{ background:'linear-gradient(135deg,#F0FDF4,#BBF7D0)', padding:'1rem' }}>
                <div style={{ fontSize:'2rem', marginBottom:'0.375rem' }}>🚛</div>
                <div className="font-bold text-center" style={{ fontSize:'0.78rem', color:'#15803D' }}>Doorstep Pickup</div>
                <div className="font-black" style={{ fontSize:'0.65rem', color:'#16A34A', marginTop:3 }}>Free · 40 km radius</div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT — two text blocks */}
          <motion.div variants={stag(0.12)} initial="hidden" whileInView="visible" viewport={vp} className="pt-6">

            <motion.div variants={fUp} className="mb-10">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <div style={{ width:28, height:2, background:'#23E5DB' }}/>
                    <span className="font-bold uppercase tracking-widest" style={{ fontSize:'0.68rem', color:'#23E5DB', letterSpacing:'0.1em' }}>Our Process</span>
                  </div>
                  <h3 className="font-black leading-snug mb-3" style={{ fontSize:'1.5rem', color:'#002F34' }}>
                    How We Make<br/>It Happen
                  </h3>
                  <p className="leading-relaxed" style={{ fontSize:'0.875rem', color:'#64748b' }}>
                    You list, we review, we pickup, we pay. No middlemen, no complicated negotiations. A transparent process that puts money in your hands in under 24 hours.
                  </p>
                </div>
                <div className="flex-shrink-0 rounded-2xl flex items-center justify-center"
                  style={{ width:76, height:76, background:'linear-gradient(135deg,#002F34,#004D54)', fontSize:'2rem' }}>🔄</div>
              </div>
            </motion.div>

            <div style={{ height:1, background:'#e2e8f0', marginBottom:'2.5rem' }}/>

            <motion.div variants={fUp}>
              <div className="font-black leading-none mb-2" style={{ fontSize:'3.25rem', color:'#002F34' }}>1,000+</div>
              <h3 className="font-black mb-2" style={{ fontSize:'1.25rem', color:'#002F34' }}>Appliances Collected</h3>
              <p className="leading-relaxed mb-5" style={{ fontSize:'0.875rem', color:'#64748b' }}>
                Our team has successfully collected and recycled over a thousand appliances from homes across Kakinada — diverting tonnes of hazardous e-waste from landfills every year.
              </p>
              <div className="flex gap-6 flex-wrap">
                {[['200+','Sellers Served'],['40km','Service Zone'],['24h','Review Time']].map(([v,l]) => (
                  <div key={l}>
                    <div className="font-black" style={{ fontSize:'1.125rem', color:'#002F34' }}>{v}</div>
                    <div style={{ fontSize:'0.68rem', color:'#94a3b8', fontWeight:500 }}>{l}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>


      {/* ══════════════ INITIATIVES / ACCORDION ══════════════ */}
      <section id="how-it-works" className="py-20 px-6" style={{ background:'#f8fafc' }}>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">

          {/* LEFT — heading + dynamic visual */}
          <motion.div variants={fUp} initial="hidden" whileInView="visible" viewport={vp}>
            <div className="inline-flex items-center gap-2 rounded-full mb-4"
              style={{ background:'rgba(35,229,219,0.1)', border:'1px solid rgba(35,229,219,0.22)', padding:'0.3rem 0.875rem' }}>
              <span className="lp-dot-pulse rounded-full" style={{ width:6, height:6, background:'#23E5DB', display:'inline-block' }}/>
              <span className="font-bold" style={{ fontSize:'0.72rem', color:'#23E5DB' }}>What We Do</span>
            </div>
            <h2 className="font-black leading-tight mb-3"
              style={{ fontSize:'clamp(1.6rem,3vw,2.25rem)', color:'#002F34', letterSpacing:'-0.5px' }}>
              Our Services<br/>for 2024
            </h2>
            <p className="leading-relaxed mb-7" style={{ fontSize:'0.9rem', color:'#64748b', maxWidth:380 }}>
              From free doorstep pickups to responsible recycling drives — we make selling old appliances completely effortless.
            </p>

            {/* Dynamic card tied to active accordion */}
            <div className="rounded-2xl overflow-hidden" key={openIdx} style={{ background:item.bg, padding:'1.5rem', transition:'background .4s' }}>
              <div style={{ fontSize:'2.75rem', marginBottom:'0.75rem' }}>{item.emoji}</div>
              <div className="font-black text-white mb-2" style={{ fontSize:'1rem' }}>{item.title}</div>
              <p style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.52)', lineHeight:1.65, marginBottom:'1rem' }}>{item.desc}</p>
              <div className="flex gap-2 flex-wrap">
                {item.tags.map(t => (
                  <span key={t} className="font-bold"
                    style={{ fontSize:'0.62rem', background:`${item.tc}18`, color:item.tc, border:`1px solid ${item.tc}28`, borderRadius:999, padding:'0.2rem 0.6rem' }}>{t}</span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* RIGHT — accordion list */}
          <motion.div variants={stag(0.08)} initial="hidden" whileInView="visible" viewport={vp}>
            {INITIATIVES.map((s, i) => (
              <motion.div key={i} variants={fUp} style={{ borderBottom:'1px solid #e2e8f0', cursor:'pointer' }} onClick={() => setOpenIdx(i)}>
                <div className="flex items-center justify-between gap-4" style={{ padding:'1.25rem 0' }}>
                  <div className="flex items-center gap-4">
                    <span className="font-black" style={{ fontSize:'0.62rem', color: openIdx===i ? '#23E5DB':'#94a3b8', letterSpacing:'0.08em', minWidth:24 }}>{s.n}</span>
                    <div>
                      <div className="font-black" style={{ fontSize:'0.95rem', color: openIdx===i ? '#002F34':'#1e293b' }}>{s.title}</div>
                      {openIdx !== i && <div style={{ fontSize:'0.78rem', color:'#94a3b8', marginTop:2 }}>{s.short}</div>}
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex items-center justify-center rounded-full transition-all duration-200"
                    style={{ width:32, height:32, background: openIdx===i ? '#002F34':'#f1f5f9', color: openIdx===i ? '#fff':'#94a3b8' }}>
                    <Chevron open={openIdx === i}/>
                  </div>
                </div>
                {openIdx === i && (
                  <p style={{ fontSize:'0.84rem', color:'#64748b', lineHeight:1.75, paddingBottom:'1.25rem', paddingLeft:44 }}>
                    {s.desc}
                  </p>
                )}
              </motion.div>
            ))}

            <div style={{ paddingTop:'1.5rem' }}>
              <Link to="/post-ad" className="inline-flex items-center gap-2 font-black text-sm no-underline rounded-xl"
                style={{ background:'#FFCD1E', color:'#002F34', padding:'0.75rem 1.75rem', boxShadow:'0 4px 16px rgba(255,205,30,0.25)' }}>
                List Your Appliance
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/>
                </svg>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>


      {/* ══════════════ IMPACT — dark ══════════════ */}
      <section id="about" className="py-20 px-6" style={{ background:'#001A1E' }}>
        <div className="max-w-6xl mx-auto">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <motion.div variants={stag(0.1)} initial="hidden" whileInView="visible" viewport={vp}>
              <motion.div variants={fUp} className="inline-flex items-center gap-2 rounded-full mb-3"
                style={{ background:'rgba(35,229,219,0.1)', border:'1px solid rgba(35,229,219,0.22)', padding:'0.3rem 0.875rem' }}>
                <span className="rounded-full" style={{ width:6, height:6, background:'#23E5DB', display:'inline-block' }}/>
                <span className="font-bold" style={{ fontSize:'0.72rem', color:'#23E5DB' }}>Our Impact</span>
              </motion.div>
              <motion.h2 variants={fUp} className="font-black text-white leading-tight"
                style={{ fontSize:'clamp(1.6rem,3vw,2.25rem)', letterSpacing:'-0.5px' }}>
                Make Our City<br/><span style={{ color:'#23E5DB' }}>Cleaner &amp; Greener!</span>
              </motion.h2>
            </motion.div>
            <motion.p variants={fUp} initial="hidden" whileInView="visible" viewport={vp}
              className="leading-relaxed md:text-right"
              style={{ fontSize:'0.875rem', color:'rgba(255,255,255,0.42)', maxWidth:360 }}>
              Every appliance collected is a step toward a cleaner Kakinada. Join hundreds of families making a real difference.
            </motion.p>
          </div>

          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-5"
            variants={stag(0.1)} initial="hidden" whileInView="visible" viewport={vp}>
            {IMPACT.map((card, i) => (
              <motion.div key={i} variants={fUp} className="rounded-2xl relative overflow-hidden"
                style={{ background:card.bg, padding:'2rem 1.5rem', minHeight:280 }}
                whileHover={{ y:-6 }} transition={{ duration:0.22 }}>
                <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity:.055 }}>
                  <defs><pattern id={`lp-id${i}`} width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1.5" fill="white"/>
                  </pattern></defs>
                  <rect width="100%" height="100%" fill={`url(#lp-id${i})`}/>
                </svg>
                <div className="relative z-10">
                  <span className="font-bold" style={{ fontSize:'0.62rem', background:'rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.72)', borderRadius:999, padding:'0.2rem 0.625rem', display:'inline-block', marginBottom:'1.25rem', letterSpacing:'0.04em' }}>{card.tag}</span>
                  <div style={{ fontSize:'2.75rem', marginBottom:'0.875rem' }}>{card.emoji}</div>
                  <h3 className="font-black text-white leading-snug mb-2" style={{ fontSize:'1.05rem' }}>{card.title}</h3>
                  <p style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.48)', lineHeight:1.65, marginBottom:'1.5rem' }}>{card.desc}</p>
                  <a href="#" className="inline-flex items-center gap-1 font-bold no-underline"
                    style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.65)' }}>
                    Read More
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/>
                    </svg>
                  </a>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>


      {/* ══════════════ ECO-FRIENDLY CATEGORIES ══════════════ */}
      <section id="categories" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">

          <motion.div variants={fUp} initial="hidden" whileInView="visible" viewport={vp} className="text-center mb-12">
            <h2 className="font-black leading-tight mb-3"
              style={{ fontSize:'clamp(1.5rem,3vw,2.25rem)', color:'#1e293b', letterSpacing:'-0.5px' }}>
              Responsible Scrap Collection Through{' '}
              <span className="inline-block rounded-lg px-2"
                style={{ background:'rgba(35,229,219,0.15)', color:'#002F34' }}>Eco-Friendly</span>
              {' '}Recycling
            </h2>
            <p className="mx-auto" style={{ fontSize:'0.9rem', color:'#64748b', maxWidth:480, lineHeight:1.75, marginTop:'0.75rem' }}>
              Every category is handled by specialists who ensure safe processing and maximum material recovery
            </p>
          </motion.div>

          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-5"
            variants={stag(0.1)} initial="hidden" whileInView="visible" viewport={vp}>
            {ECO.map((c, i) => (
              <motion.div key={i} variants={fUp} className="rounded-2xl text-center cursor-pointer"
                style={{ background:c.g, padding:'2.25rem 1.5rem' }}
                whileHover={{ y:-5, boxShadow:'0 16px 40px rgba(0,0,0,0.1)' }} transition={{ duration:0.22 }}>
                <div className="rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ width:60, height:60, background:`${c.a}18`, border:`1px solid ${c.a}28`, fontSize:'1.75rem' }}>
                  {c.emoji}
                </div>
                <h3 className="font-black mb-1" style={{ fontSize:'1rem', color:'#1e293b' }}>{c.title}</h3>
                <div className="font-black mb-3" style={{ fontSize:'0.8rem', color:c.a }}>{c.price}</div>
                <p className="leading-relaxed mb-4" style={{ fontSize:'0.82rem', color:'#64748b' }}>{c.desc}</p>
                <a href="#" className="inline-flex items-center gap-1 font-bold no-underline" style={{ fontSize:'0.78rem', color:c.a }}>
                  Sell These →
                </a>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>


      {/* ══════════════ RATES (anchor target) ══════════════ */}
      <section id="rates" className="py-16 px-6" style={{ background:'#001A1E' }}>
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fUp} initial="hidden" whileInView="visible" viewport={vp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 rounded-full mb-3"
              style={{ background:'rgba(255,205,30,0.1)', border:'1px solid rgba(255,205,30,0.25)', padding:'0.3rem 0.875rem' }}>
              <span className="lp-dot-pulse rounded-full" style={{ width:6, height:6, background:'#FFCD1E', display:'inline-block' }}/>
              <span className="font-bold" style={{ fontSize:'0.72rem', color:'#FFCD1E' }}>Updated Weekly</span>
            </div>
            <h2 className="font-black text-white mb-2" style={{ fontSize:'clamp(1.5rem,3vw,2rem)', letterSpacing:'-0.5px' }}>Estimated Pickup Rates</h2>
            <p style={{ fontSize:'0.875rem', color:'rgba(255,255,255,0.42)', maxWidth:440, margin:'0 auto', lineHeight:1.7 }}>
              Fair market prices — final amount confirmed at pickup after inspection
            </p>
          </motion.div>

          <motion.div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3"
            variants={stag(0.07)} initial="hidden" whileInView="visible" viewport={vp}>
            {[
              { e:'🧊', n:'Refrigerator',    r:'₹1,500–₹5,000',  s:'Single / Double door' },
              { e:'❄️', n:'Air Conditioner', r:'₹2,000–₹8,000',  s:'Split / Window' },
              { e:'🫧', n:'Washing Machine', r:'₹800–₹3,000',    s:'Top / Front load' },
              { e:'💻', n:'Laptop',          r:'₹2,000–₹12,000', s:'All brands' },
              { e:'📱', n:'Mobile Phone',    r:'₹500–₹10,000',   s:'Android & iPhone' },
              { e:'📺', n:'Television',      r:'₹1,000–₹15,000', s:'LED / Smart TV' },
            ].map(({ e,n,r,s }) => (
              <motion.div key={n} variants={fUp} className="rounded-2xl text-center"
                style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', padding:'1.25rem 0.875rem' }}
                whileHover={{ background:'rgba(255,255,255,0.09)', borderColor:'rgba(35,229,219,0.3)', y:-4 }}
                transition={{ duration:0.2 }}>
                <div style={{ fontSize:'1.75rem', marginBottom:'0.5rem' }}>{e}</div>
                <div className="font-bold text-white mb-1" style={{ fontSize:'0.75rem' }}>{n}</div>
                <div className="font-black" style={{ fontSize:'0.8rem', color:'#FFCD1E', marginBottom:'0.25rem' }}>{r}</div>
                <div style={{ fontSize:'0.65rem', color:'rgba(255,255,255,0.35)' }}>{s}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>


      {/* ══════════════ TESTIMONIALS ══════════════ */}
      <section className="py-20 px-6" style={{ background:'#f8fafc' }}>
        <div className="max-w-6xl mx-auto">

          <motion.div variants={fUp} initial="hidden" whileInView="visible" viewport={vp} className="text-center mb-12">
            <div className="inline-flex items-center gap-1 rounded-full mb-4"
              style={{ background:'rgba(255,205,30,0.1)', border:'1px solid rgba(255,205,30,0.28)', padding:'0.35rem 1rem' }}>
              <Stars/>
            </div>
            <h2 className="font-black leading-tight mb-3"
              style={{ fontSize:'clamp(1.5rem,3vw,2.25rem)', color:'#1e293b', letterSpacing:'-0.5px' }}>
              Get to Know What<br/>Our Sellers Think
            </h2>
            <p style={{ fontSize:'0.9rem', color:'#64748b', maxWidth:400, margin:'0 auto', lineHeight:1.7 }}>
              Real stories from real sellers across Kakinada and surrounding regions
            </p>
          </motion.div>

          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-5"
            variants={stag(0.1)} initial="hidden" whileInView="visible" viewport={vp}>
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} variants={fUp} className="bg-white rounded-2xl"
                style={{ border:'1.5px solid #e2e8f0', padding:'1.5rem' }}
                whileHover={{ y:-4, boxShadow:'0 12px 40px rgba(0,0,0,0.1)' }} transition={{ duration:0.22 }}>
                <Stars n={t.stars || 5}/>
                <p className="leading-relaxed my-4 italic" style={{ fontSize:'0.875rem', color:'#64748b' }}>{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="rounded-full flex items-center justify-center flex-shrink-0 font-black"
                    style={{ width:40, height:40, background:`linear-gradient(135deg,${t.a},#FFCD1E)`, fontSize:'0.875rem', color:'#002F34' }}>
                    {t.i}
                  </div>
                  <div>
                    <div className="font-bold" style={{ fontSize:'0.875rem', color:'#1e293b' }}>{t.n}</div>
                    <div style={{ fontSize:'0.72rem', color:'#94a3b8' }}>{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>


      {/* ══════════════ CTA BANNER ══════════════ */}
      <div className="px-6 pb-20">
        <motion.div variants={fUp} initial="hidden" whileInView="visible" viewport={vp}
          className="max-w-6xl mx-auto rounded-3xl relative overflow-hidden text-center"
          style={{ background:'linear-gradient(135deg,#001A1E,#002F34)', padding:'4.5rem 2rem' }}>
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity:.05 }}>
            <defs><pattern id="lp-cta-d" width="28" height="28" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="white"/>
            </pattern></defs>
            <rect width="100%" height="100%" fill="url(#lp-cta-d)"/>
          </svg>
          <div className="relative z-10 max-w-xl mx-auto">
            <p className="font-bold uppercase tracking-widest mb-3" style={{ fontSize:'0.75rem', color:'#23E5DB', letterSpacing:'0.1em' }}>
              Ready to earn from your old appliances?
            </p>
            <h2 className="font-black text-white leading-tight mb-3"
              style={{ fontSize:'clamp(1.5rem,4vw,2.5rem)', letterSpacing:'-0.5px' }}>
              Turn Your Clutter<br/>Into Cash Today
            </h2>
            <p className="mb-8 leading-relaxed" style={{ fontSize:'0.95rem', color:'rgba(255,255,255,0.48)' }}>
              Join 200+ satisfied sellers in Kakinada. Free listing, doorstep pickup, instant payment. It really is that simple.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/post-ad" className="inline-flex items-center gap-2 font-black text-sm no-underline rounded-xl"
                style={{ background:'#FFCD1E', color:'#002F34', padding:'0.9rem 2rem', boxShadow:'0 4px 24px rgba(255,205,30,0.32)' }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/>
                </svg>
                List Your Appliance — Free
              </Link>
              <a href="#how-it-works" className="font-semibold text-sm no-underline rounded-xl"
                style={{ color:'rgba(255,255,255,0.7)', border:'1.5px solid rgba(255,255,255,0.2)', padding:'0.875rem 1.75rem' }}>
                Learn More
              </a>
            </div>
            <p className="mt-4" style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.3)' }}>
              No fees · No paperwork · Cash or UPI on pickup day
            </p>
          </div>
        </motion.div>
      </div>


      {/* ══════════════ FOOTER ══════════════ */}
      <footer style={{ background:'#001A1E', borderTop:'1px solid rgba(255,255,255,0.07)', padding:'3.5rem 1.5rem 2rem' }}>
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8">

          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 no-underline mb-3">
              <div className="rounded-xl flex items-center justify-center font-black text-lg"
                style={{ width:34, height:34, background:'linear-gradient(135deg,#23E5DB,#FFCD1E)', color:'#002F34' }}>♻</div>
              <span className="font-black text-white" style={{ fontSize:'1.05rem' }}>
                E-Scrap<span style={{ color:'#FFCD1E' }}>Bazar</span>
              </span>
            </Link>
            <p style={{ fontSize:'0.82rem', color:'rgba(255,255,255,0.38)', lineHeight:1.75 }}>
              Kakinada's trusted doorstep e-waste pickup service. Sell old appliances — get paid instantly.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER).map(([title, links]) => (
            <div key={title}>
              <p className="font-bold mb-4" style={{ fontSize:'0.82rem', color:'#fff' }}>{title}</p>
              <div className="flex flex-col gap-2.5">
                {links.map(l => (
                  <a key={l} href="#" className="no-underline"
                    style={{ fontSize:'0.8rem', color:'rgba(255,255,255,0.38)' }}
                    onMouseEnter={e => e.currentTarget.style.color='#fff'}
                    onMouseLeave={e => e.currentTarget.style.color='rgba(255,255,255,0.38)'}>
                    {l}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 mt-10 pt-6"
          style={{ borderTop:'1px solid rgba(255,255,255,0.07)', fontSize:'0.75rem', color:'rgba(255,255,255,0.3)' }}>
          <span>© {new Date().getFullYear()} - ScrapConnect. All rights reserved.</span>
          <span style={{ color:'#23E5DB', fontWeight:600 }}>♻ Responsibly recycling e-waste for a greener Kakinada</span>
          <span>Made with ♥ for a Greener India 🇮🇳</span>
        </div>
      </footer>

    </div>
  );
}