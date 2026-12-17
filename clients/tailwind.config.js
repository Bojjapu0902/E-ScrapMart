/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      /* ── Brand colours ─────────────────────────────── */
      colors: {
        primary: {
          DEFAULT: '#002F34',
          light:   '#004D54',
          dark:    '#001A1E',
          50:      '#e6f0f1',
          100:     '#b3d1d4',
        },
        accent: {
          DEFAULT: '#23E5DB',
          yellow:  '#FFCD1E',
          orange:  '#FF6B35',
        },

        /* Category palette — used for scrap type indicators */
        scrap: {
          metal:   '#6B7280',
          plastic: '#3B82F6',
          paper:   '#F59E0B',
          ewaste:  '#8B5CF6',
          glass:   '#06B6D4',
          wood:    '#78350F',
          rubber:  '#EF4444',
          textile: '#EC4899',
        },

        /* Semantic surface / background tokens */
        surface: {
          DEFAULT: '#ffffff',
          page:    '#f8fafc',
          hover:   '#f1f5f9',
          muted:   '#f8fafc',
        },

        /* Semantic text tokens */
        ink: {
          DEFAULT: '#1e293b',
          muted:   '#64748b',
          subtle:  '#94a3b8',
        },

        /* Semantic border tokens */
        line: {
          DEFAULT: '#e2e8f0',
          strong:  '#cbd5e1',
        },
      },

      /* ── Typography ─────────────────────────────────── */
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }],
      },

      /* ── Shadows ─────────────────────────────────────── */
      boxShadow: {
        card:        '0 2px 8px rgba(0,0,0,0.08)',
        'card-hover':'0 8px 24px rgba(0,0,0,0.14)',
        nav:         '0 2px 12px rgba(0,0,0,0.12)',
        modal:       '0 25px 50px rgba(0,0,0,0.25)',
      },

      /* ── Radii ───────────────────────────────────────── */
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },

      /* ── Backgrounds ─────────────────────────────────── */
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #002F34 0%, #004D54 50%, #006B73 100%)',
      },

      /* ── Sizing ──────────────────────────────────────── */
      minHeight: {
        modal: '520px',
      },
      maxHeight: {
        modal: '90vh',
      },

      /* ── Z-index scale ───────────────────────────────── */
      zIndex: {
        dropdown: '40',
        sticky:   '50',
        modal:    '50',
        toast:    '60',
      },

      /* ── Transitions ─────────────────────────────────── */
      transitionDuration: {
        fast: '150ms',
        base: '200ms',
        slow: '300ms',
        400: '400ms',
        700: '700ms',
      },
    },
  },
  plugins: [],
};
