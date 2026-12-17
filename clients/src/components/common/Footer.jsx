import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { motion } from 'framer-motion';
import { staggerContainer, fadeUp, viewportOnce } from '../../utils/animations';

const WA_NUMBER = '919703306497';
const WA_LINK = (msg) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

export default function Footer() {
  const { categories } = useApp();
  const [waOpen, setWaOpen] = useState(false);
  const [waMsg, setWaMsg] = useState('');

  const handleWaSend = () => {
    const text = waMsg.trim() || 'Hello! I need support with - ScrapConnect.';
    window.open(WA_LINK(text), '_blank', 'noopener,noreferrer');
    setWaMsg('');
    setWaOpen(false);
  };

  return (
    <>
    {/* Floating WhatsApp button */}
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {waOpen && (
        <div className="bg-white rounded-2xl shadow-2xl w-[calc(100vw-3rem)] max-w-[18rem] overflow-hidden border border-gray-100">
          <div className="bg-[#25D366] px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.561 4.14 1.535 5.878L.057 23.5a.5.5 0 0 0 .614.614l5.696-1.466A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.9 0-3.677-.522-5.192-1.428l-.372-.222-3.853.991.999-3.758-.242-.386A9.956 9.956 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
            </div>
            <div>
              <p className="text-white font-bold text-sm">- ScrapConnect Support</p>
              <p className="text-white/80 text-xs">Typically replies instantly</p>
            </div>
            <button onClick={() => setWaOpen(false)} className="ml-auto text-white/70 hover:text-white text-lg leading-none">×</button>
          </div>
          <div className="bg-[#ECE5DD] px-4 py-4">
            <div className="bg-white rounded-xl px-3 py-2 text-sm text-gray-700 shadow-sm">
              👋 Hi! How can we help you today?
            </div>
          </div>
          <div className="px-3 py-3 flex gap-2 bg-white">
            <input
              value={waMsg}
              onChange={e => setWaMsg(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleWaSend()}
              placeholder="Type a message…"
              className="flex-1 text-sm border border-gray-200 rounded-full px-3 py-2 outline-none focus:border-[#25D366]"
            />
            <button
              onClick={handleWaSend}
              className="w-9 h-9 bg-[#25D366] rounded-full flex items-center justify-center hover:bg-[#1ebe5d] transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </div>
        </div>
      )}
      <button
        onClick={() => setWaOpen(o => !o)}
        aria-label="Chat on WhatsApp"
        className="w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg hover:bg-[#1ebe5d] hover:scale-110 transition-all duration-200"
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.561 4.14 1.535 5.878L.057 23.5a.5.5 0 0 0 .614.614l5.696-1.466A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.9 0-3.677-.522-5.192-1.428l-.372-.222-3.853.991.999-3.758-.242-.386A9.956 9.956 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
      </button>
    </div>

    <footer className="bg-primary text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-8"
          variants={staggerContainer(0.1, 0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >

          {/* Brand */}
          <motion.div variants={fadeUp} className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-accent-yellow rounded-xl flex items-center justify-center font-black text-primary text-xl">S</div>
              <span className="font-black text-xl">E-Scrap<span className="text-accent-yellow">Bazar</span></span>
            </Link>
            <p className="text-white/60 text-sm leading-relaxed mb-4">
              India's trusted C2C marketplace for scrap materials. Connecting sellers and buyers to promote recycling and sustainability.
            </p>
            {/* <div className="flex gap-2">
              {[
                { label: 'FB',  href: '#' },
                { label: 'IN',  href: '#' },
                { label: 'TW',  href: '#' },
                { label: 'YT',  href: '#' },
              ].map(s => (
                <a key={s.label} href={s.href} className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-xs font-bold hover:bg-accent-yellow hover:text-primary transition">
                  {s.label}
                </a>
              ))}
            </div> */}
          </motion.div>

          {/* Quick links */}
          <motion.div variants={fadeUp}>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-white/50">Quick Links</h4>
            <ul className="space-y-2 text-sm text-white/70">
              {[
                { label: 'Home',        to: '/'         },
                // { label: 'Browse Ads',  to: '/listings' },
                // { label: 'Sell Now',    to: '/post-ad'  },
                { label: 'Saved Ads',   to: '/saved'    },
                { label: 'How It Works',to: '/'         },
              ].map(l => (
                <li key={l.label}>
                  <Link to={l.to} className="hover:text-accent-yellow transition">{l.label}</Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Categories */}
          <motion.div variants={fadeUp}>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-white/50">Categories</h4>
            <ul className="space-y-2 text-sm text-white/70">
              {categories.slice(0, 7).map(c => (
                <li key={c.slug}>
                  <Link to={`/listings?category=${c.slug}`} className="hover:text-accent-yellow transition">
                     {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div variants={fadeUp}>
            <h4 className="font-bold mb-4 text-sm uppercase tracking-wider text-white/50">Contact Us</h4>
            {/* <ul className="space-y-2 text-sm text-white/70 mb-5">
              {['Help Centre', 'Contact Us', 'Privacy Policy', 'Terms of Service', 'Report Abuse', 'Safety Tips'].map(l => (
                <li key={l}><a href="#" className="hover:text-accent-yellow transition">{l}</a></li>
              ))}
            </ul> */}
            <div className="bg-white/10 rounded-xl p-3 mb-3">
              <p className="text-xs text-white/50 mb-1">Customer Support</p>
              <p className="font-bold text-accent-yellow text-sm">1800-123-SCRAP</p>
              <p className="text-xs text-white/50 mt-1">Mon–Sat, 9am–6pm IST</p>
            </div>
            <a
              href={WA_LINK('Hello! I need support with - ScrapConnect.')}
              target="_blank"
              rel="noopener noreferrer"
              style={{height: "48px"}}
              className="flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] transition rounded-xl px-3 py-2 w-full"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white shrink-0"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.561 4.14 1.535 5.878L.057 23.5a.5.5 0 0 0 .614.614l5.696-1.466A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.9 0-3.677-.522-5.192-1.428l-.372-.222-3.853.991.999-3.758-.242-.386A9.956 9.956 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
              <div>
                <p className="text-white font-bold text-xs leading-tight">Chat on WhatsApp</p>
                {/* <p className="text-white/80 text-xs">+91 97033 06497</p> */}
              </div>
            </a>
          </motion.div>
        </motion.div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/40">
          <p>© {new Date().getFullYear()} - ScrapConnect. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {/* <a href="#" className="hover:text-white/70 transition">Privacy</a>
            <a href="#" className="hover:text-white/70 transition">Terms</a>
            <a href="#" className="hover:text-white/70 transition">Cookies</a> */}
          </div>
          <p className="flex items-center gap-1">Made with <span className="text-red-400">♥</span> for a Greener India 🇮🇳</p>
        </div>
      </div>
    </footer>
    </>
  );
}
