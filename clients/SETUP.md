# ScrapBazaar – Setup Instructions

## 1. Install dependencies

Open a terminal in this folder and run:

```bash
npm install
```

This installs React 18, React Router DOM v6, Tailwind CSS, PostCSS, and Autoprefixer.

## 2. Start the dev server

```bash
npm start
```

App will open at **http://localhost:3000**

## 3. Project Structure

```
src/
├── App.js                        ← Router + AppProvider wrapper
├── index.js                      ← React DOM entry
├── index.css                     ← Tailwind directives + global styles
│
├── context/
│   └── AppContext.js             ← Global state (listings, saved, search, dispatch)
│
├── hooks/
│   └── useLocalStorage.js       ← Persist saved/recent to localStorage
│
├── data/                         ← JSON "database"
│   ├── listings.json            ← 16 scrap listings
│   ├── categories.json          ← 8 categories with subcategories
│   ├── users.json               ← 13 seller profiles
│   ├── cities.json              ← 22 Indian cities + states
│   └── stats.json               ← Platform stats
│
├── components/
│   ├── common/
│   │   ├── Navbar.jsx           ← Sticky header, search, category nav, mobile menu
│   │   ├── Footer.jsx           ← Links, categories, support info
│   │   ├── ListingCard.jsx      ← Reusable card (grid + list layouts)
│   │   ├── StarRating.jsx       ← ★ rating display
│   │   ├── Badge.jsx            ← Featured/Verified/Hot badges
│   │   ├── Modal.jsx            ← Reusable modal overlay
│   │   └── LoadingSpinner.jsx   ← Loading state
│   │
│   ├── home/
│   │   ├── HeroSection.jsx      ← Search hero with location picker
│   │   ├── StatsBar.jsx         ← Platform stats strip
│   │   ├── CategoryGrid.jsx     ← 8-column category buttons
│   │   ├── FeaturedListings.jsx ← Reusable listing grid section
│   │   ├── HowItWorks.jsx       ← 4-step explainer
│   │   └── CTABanner.jsx        ← Post-ad call to action
│   │
│   ├── listings/
│   │   ├── FilterSidebar.jsx    ← Category, city, price, condition filters
│   │   └── ListingsToolbar.jsx  ← Sort, view toggle, category chips
│   │
│   ├── detail/
│   │   ├── ImageGallery.jsx     ← Image viewer with zoom + fullscreen
│   │   ├── SellerCard.jsx       ← Seller info + phone reveal + chat CTA
│   │   ├── ChatBox.jsx          ← Real-time-like in-page chat
│   │   ├── SafetyTips.jsx       ← Collapsible safety accordion
│   │   └── RelatedListings.jsx  ← Same-category suggestions
│   │
│   └── post/
│       ├── StepIndicator.jsx    ← Animated 5-step progress bar
│       └── steps/
│           ├── CategoryStep.jsx ← Visual category picker
│           ├── DetailsStep.jsx  ← Title, description, price, condition
│           ├── MediaStep.jsx    ← Photo upload with preview, reorder
│           ├── ContactStep.jsx  ← Name, phone, city, pickup preference
│           └── PreviewStep.jsx  ← Live ad preview before publish
│
└── pages/
    ├── HomePage.jsx             ← Hero + Categories + Featured + HowItWorks + CTA
    ├── ListingsPage.jsx         ← Filter + Sort + Grid/List + Pagination
    ├── ItemDetailPage.jsx       ← Gallery + Details + Chat + Seller + Related
    ├── PostAdPage.jsx           ← 5-step wizard + success screen
    ├── SavedPage.jsx            ← User's bookmarked listings
    └── NotFoundPage.jsx         ← 404 page
```

## 4. Key Features

- ✅ React Router DOM v6 — client-side routing
- ✅ React Context API — global state management
- ✅ localStorage persistence — saved listings + recently viewed
- ✅ Live search & multi-filter — category, city, price, condition, verified
- ✅ Grid / List view toggle
- ✅ Pagination (12 per page)
- ✅ Image gallery with zoom & fullscreen
- ✅ In-page chat simulation with quick replies
- ✅ Phone number reveal (privacy protected)
- ✅ Save / unsave listings (persisted)
- ✅ 5-step ad posting wizard with validation + live preview
- ✅ New listings added to global state instantly (dispatch)
- ✅ Responsive — mobile-first design
- ✅ Tailwind CSS v3 with custom brand tokens
