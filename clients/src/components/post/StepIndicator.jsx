import React from 'react';
import { CheckIcon } from '../common/Icons';

const STEPS = [
  { n: 1, label: 'Category' },
  { n: 2, label: 'Details'  },
  { n: 3, label: 'Photos'   },
  { n: 4, label: 'Contact'  },
  { n: 5, label: 'Preview'  },
];

export default function StepIndicator({ current }) {
  return (
    <div className="flex items-center justify-between relative mb-8">
      {/* Progress track */}
      <div className="absolute left-0 right-0 top-4 h-0.5 bg-gray-200 z-0">
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${((current - 1) / (STEPS.length - 1)) * 100}%` }}
        />
      </div>

      {STEPS.map(s => (
        <div key={s.n} className="flex flex-col items-center gap-1.5 z-10">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${s.n < current ? 'step-done' : s.n === current ? 'step-active shadow-lg' : 'step-inactive'}`}>
            {s.n < current ? <CheckIcon className="w-4 h-4" /> : s.n}
          </div>
          <span className={`text-xs font-medium hidden sm:block transition-colors ${s.n === current ? 'text-primary' : 'text-ink-subtle'}`}>
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}
