import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { listingsApi } from '../services/api';
import ListingCard      from '../components/common/ListingCard';
import FilterSidebar    from '../components/listings/FilterSidebar';
import ListingsToolbar  from '../components/listings/ListingsToolbar';
import LoadingSpinner   from '../components/common/LoadingSpinner';
import { ChevronRight, CloseIcon, ArrowLeft, ArrowRight } from '../components/common/Icons';
import { motion, AnimatePresence } from 'framer-motion';
import { staggerContainer, viewportOnce } from '../utils/animations';

const DEFAULT_FILTERS = {
  category: 'all',
  city:     'all',
  minPrice: '',
  maxPrice: '',
  condition:'',
  verified: false,
};

const PAGE_SIZE = 12;

export default function ListingsPage() {
  const { searchQuery, activeCategory, dispatch } = useApp();
  const [params]              = useSearchParams();
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category: params.get('category') || activeCategory || 'all',
  });
  const [sort,        setSort]    = useState('newest');
  const [view,        setView]    = useState('grid');
  const [page,        setPage]    = useState(1);
  const [sidebarOpen, setSidebar] = useState(false);
  const [listings,    setListings]= useState([]);
  const [total,       setTotal]   = useState(0);
  const [totalPages,  setTotalPages] = useState(0);
  const [loading,     setLoading] = useState(false);

  const setActiveCategory = (cat) => {
    setFilters(f => ({ ...f, category: cat }));
    setPage(1);
  };

  const reset = () => {
    setFilters(DEFAULT_FILTERS);
    dispatch({ type: 'SET_SEARCH', payload: '' });
    setPage(1);
  };

  /* ── Fetch from API whenever filters/sort/page/search change ── */
  const fetchListings = useCallback(() => {
    setLoading(true);
    const apiParams = {
      page,
      limit:    PAGE_SIZE,
      sort,
      search:   searchQuery   || undefined,
      category: filters.category !== 'all' ? filters.category : undefined,
      city:     filters.city     !== 'all' ? filters.city     : undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      condition:filters.condition || undefined,
      verified: filters.verified ? 'true' : undefined,
    };

    listingsApi.getAll(apiParams)
      .then(res => {
        setListings(res.listings   || []);
        setTotal(res.total         || 0);
        setTotalPages(res.pages    || 0);
      })
      .catch(() => { setListings([]); setTotal(0); })
      .finally(() => setLoading(false));
  }, [filters, sort, page, searchQuery]);

  useEffect(() => { fetchListings(); }, [fetchListings]);
  useEffect(() => { setPage(1); }, [filters, sort, searchQuery]);

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-ink-muted mb-5">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-ink font-medium">Browse Listings</span>
        {searchQuery && <><ChevronRight className="w-3.5 h-3.5" /><span className="text-primary">"{searchQuery}"</span></>}
      </div>

      {/* Search bar */}
      <div className="mb-5">
        <div className="flex bg-white border border-line rounded-2xl overflow-hidden shadow-sm">
          <svg className="w-5 h-5 text-ink-subtle ml-4 self-center flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search listings..."
            className="flex-1 px-4 py-3.5 text-sm border-0 outline-none"
            value={searchQuery}
            onChange={e => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
          />
          {searchQuery && (
            <button onClick={() => dispatch({ type: 'SET_SEARCH', payload: '' })} className="px-4 text-ink-subtle hover:text-ink transition"><CloseIcon className="w-4 h-4" /></button>
          )}
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar – desktop */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-20">
            <FilterSidebar filters={filters} setFilters={setFilters} onReset={reset} />
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden" onClick={() => setSidebar(false)}>
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative w-80 bg-white h-full overflow-y-auto p-4 ml-auto shadow-xl animate-slideDown" onClick={e => e.stopPropagation()}>
              <FilterSidebar filters={filters} setFilters={setFilters} onReset={reset} isMobile onClose={() => setSidebar(false)} />
            </div>
          </div>
        )}

        {/* Main */}
        <div className="flex-1 min-w-0">
          <ListingsToolbar
            count={listings.length}
            total={total}
            sort={sort}
            setSort={setSort}
            view={view}
            setView={setView}
            onFilterToggle={() => setSidebar(o => !o)}
            activeCategory={filters.category}
            setActiveCategory={setActiveCategory}
          />

          {loading ? (
            <LoadingSpinner message="Finding listings..." />
          ) : listings.length === 0 ? (
            <motion.div
              className="text-center py-20"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="font-bold text-xl text-gray-700 mb-2">No listings found</h3>
              <p className="text-ink-muted text-sm mb-5">Try adjusting your filters or search terms</p>
              <button onClick={reset} className="btn-primary mx-auto">Clear All Filters</button>
            </motion.div>
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${page}-${filters.category}-${sort}`}
                  className={view === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
                    : 'space-y-3'
                  }
                  variants={staggerContainer(0.06, 0.05)}
                  initial="hidden"
                  animate="visible"
                >
                  {listings.map(l => (
                    <motion.div
                      key={l._id}
                      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }}
                    >
                      <ListingCard listing={l} layout={view} />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary disabled:opacity-40 flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Prev</button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-lg text-sm font-semibold transition ${page === p ? 'bg-primary text-white' : 'bg-white border border-line text-gray-600 hover:border-primary'}`}
                    >
                      {p}
                    </button>
                  ))}
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary disabled:opacity-40 flex items-center gap-1">Next <ArrowRight className="w-4 h-4" /></button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
