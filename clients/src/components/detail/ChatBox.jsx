import React, { useState, useRef, useEffect } from 'react';

const QUICK_REPLIES = ['Is this available?', 'What is min order qty?', 'Can you deliver?', 'Is price negotiable?'];

export default function ChatBox({ listing }) {
  /* seller is populated by API: listing.seller = { name, … } */
  const seller = listing.seller || {};
  const [messages, setMessages] = useState([
    { from: 'seller', text: `Hi! Yes, the ${listing.title.toLowerCase()} is available. How can I help you?`, time: '10:30 AM' },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = (text) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [
      ...prev,
      { from: 'buyer', text, time: now },
    ]);
    setInput('');
    // Simulate reply
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        { from: 'seller', text: 'Thanks for your message! I will get back to you shortly.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ]);
    }, 1200);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-primary px-4 py-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-accent-yellow flex items-center justify-center font-black text-primary text-sm flex-shrink-0">
          {seller?.name?.[0] || '?'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-white font-semibold text-sm">{seller?.name || 'Seller'}</div>
          <div className="text-white/50 text-xs flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
            Active now
          </div>
        </div>
        <svg className="w-5 h-5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
      </div>

      {/* Messages */}
      <div className="h-48 overflow-y-auto p-4 space-y-3 bg-surface-page">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === 'buyer' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${m.from === 'buyer' ? 'bg-primary text-white rounded-br-sm' : 'bg-white border border-line text-gray-700 rounded-bl-sm shadow-sm'}`}>
              {m.text}
              <div className={`text-xs mt-1 ${m.from === 'buyer' ? 'text-white/50' : 'text-ink-subtle'}`}>{m.time}</div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick replies */}
      <div className="flex gap-2 px-4 py-2 overflow-x-auto scroll-hide border-t border-gray-100 bg-white">
        {QUICK_REPLIES.map(q => (
          <button
            key={q}
            onClick={() => send(q)}
            className="text-xs border border-line px-2.5 py-1.5 rounded-full hover:border-primary hover:text-primary transition whitespace-nowrap flex-shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex border-t border-gray-100 p-3 gap-2 bg-white">
        <input
          type="text"
          placeholder="Type a message..."
          className="flex-1 border border-line rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send(input)}
        />
        <button
          onClick={() => send(input)}
          disabled={!input.trim()}
          className="bg-primary text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-primary-light transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>
    </div>
  );
}
