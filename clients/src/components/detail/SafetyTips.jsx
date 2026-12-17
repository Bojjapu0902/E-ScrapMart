import React, { useState } from 'react';

const TIPS = [
  'Meet in safe, public locations for handover',
  'Inspect and weigh the material before payment',
  "Don't transfer money before physically verifying the goods",
  'Use - ScrapConnect chat for all communication',
  'Report any suspicious listings or behaviour',
];

export default function SafetyTips() {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
      <button
        className="flex items-center justify-between w-full"
        onClick={() => setOpen(o => !o)}
      >
        <h4 className="font-semibold text-yellow-800 flex items-center gap-2 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          Safety Tips
        </h4>
        <svg className={`w-4 h-4 text-yellow-600 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <ul className="mt-3 space-y-1.5 animate-fadeIn">
          {TIPS.map(t => (
            <li key={t} className="text-xs text-yellow-700 flex items-start gap-1.5">
              <span className="mt-0.5 flex-shrink-0">•</span>
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
