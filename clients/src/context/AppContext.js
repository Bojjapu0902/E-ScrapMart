import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { authApi, categoriesApi, citiesApi, statsApi, serviceAreasApi, getToken, setToken, clearToken } from '../services/api';

/* ── Initial state ─────────────────────────────────────────── */
const initialState = {
  /* Reference data – loaded from DB once on mount */
  categories:    [],
  cities:        [],
  stats:         [],
  serviceAreas:  [],
  dataReady:     false,

  /* Auth */
  currentUser:   null,
  isLoggedIn:    false,

  /* UI state */
  savedListings:   [],
  recentlyViewed:  [],
  searchQuery:     '',
  activeCategory:  'all',
  activeCity:      'all',
  notifications:   [],
  showLoginModal:  false,
};

/* ── Reducer ───────────────────────────────────────────────── */
function appReducer(state, action) {
  switch (action.type) {

    case 'SET_REF_DATA':
      return {
        ...state,
        categories:   action.payload.categories   || state.categories,
        cities:       action.payload.cities        || state.cities,
        stats:        action.payload.stats         || state.stats,
        serviceAreas: action.payload.serviceAreas  || state.serviceAreas,
        dataReady:    true,
      };

    case 'SET_SERVICE_AREAS':
      return { ...state, serviceAreas: action.payload };

    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };

    case 'SET_CATEGORY':
      return { ...state, activeCategory: action.payload };

    case 'SET_CITY':
      return { ...state, activeCity: action.payload };

    case 'TOGGLE_SAVE': {
      const id = action.payload;
      const already = state.savedListings.includes(id);
      return {
        ...state,
        savedListings: already
          ? state.savedListings.filter(x => x !== id)
          : [...state.savedListings, id],
      };
    }

    case 'ADD_RECENTLY_VIEWED': {
      const updated = [action.payload, ...state.recentlyViewed.filter(x => x !== action.payload)].slice(0, 10);
      return { ...state, recentlyViewed: updated };
    }

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [{ id: Date.now(), ...action.payload }, ...state.notifications].slice(0, 20),
      };

    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notifications: [] };

    case 'OPEN_LOGIN_MODAL':
      return { ...state, showLoginModal: true };

    case 'CLOSE_LOGIN_MODAL':
      return { ...state, showLoginModal: false };

    case 'LOGIN':
      return { ...state, isLoggedIn: true, currentUser: action.payload, showLoginModal: false };

    case 'LOGOUT':
      return { ...state, isLoggedIn: false, currentUser: null };

    default:
      return state;
  }
}

/* ── Context ───────────────────────────────────────────────── */
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [savedListings,   setSavedListings]   = useLocalStorage('sb_saved',  []);
  const [recentlyViewed,  setRecentlyViewed]  = useLocalStorage('sb_recent', []);
  const [storedUser,      setStoredUser]      = useLocalStorage('sb_user',   null);

  const [state, dispatch] = useReducer(appReducer, {
    ...initialState,
    savedListings,
    recentlyViewed,
    currentUser: storedUser,
    isLoggedIn:  !!storedUser,
  });

  /* ── Bootstrap: load categories, cities, stats from DB ── */
  useEffect(() => {
    Promise.all([
      categoriesApi.getAll(),
      citiesApi.getAll(),
      statsApi.getAll(),
      serviceAreasApi.getAll(),
    ]).then(([catRes, cityRes, statsRes, saRes]) => {
      dispatch({
        type: 'SET_REF_DATA',
        payload: {
          categories:   catRes.categories      || [],
          cities:       cityRes                || { cities: [], states: [] },
          stats:        statsRes.stats         || [],
          serviceAreas: saRes.serviceAreas     || [],
        },
      });
    }).catch(err => {
      console.warn('Failed to load reference data from API:', err.message);
      dispatch({ type: 'SET_REF_DATA', payload: {} }); // mark ready even on failure
    });
  }, []);

  /* ── Save / bookmark helpers ── */
  const toggleSave = useCallback((id) => {
    dispatch({ type: 'TOGGLE_SAVE', payload: id });
    const already = state.savedListings.includes(id);
    setSavedListings(already
      ? state.savedListings.filter(x => x !== id)
      : [...state.savedListings, id]
    );
  }, [state.savedListings, setSavedListings]);

  const addRecentlyViewed = useCallback((id) => {
    dispatch({ type: 'ADD_RECENTLY_VIEWED', payload: id });
    const updated = [id, ...recentlyViewed.filter(x => x !== id)].slice(0, 10);
    setRecentlyViewed(updated);
  }, [recentlyViewed, setRecentlyViewed]);

  /* ── Verify stored token on startup; auto-logout if expired ── */
  useEffect(() => {
    if (getToken() && storedUser) {
      authApi.me().catch(() => {
        clearToken();
        setStoredUser(null);
        dispatch({ type: 'LOGOUT' });
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Auth helpers ── */
  const login = useCallback((user, token) => {
    if (token) setToken(token);
    setStoredUser(user);
    dispatch({ type: 'LOGIN', payload: user });
  }, [setStoredUser]);

  const logout = useCallback(() => {
    clearToken();
    setStoredUser(null);
    dispatch({ type: 'LOGOUT' });
  }, [setStoredUser]);

  const openLoginModal  = useCallback(() => dispatch({ type: 'OPEN_LOGIN_MODAL' }),  []);
  const closeLoginModal = useCallback(() => dispatch({ type: 'CLOSE_LOGIN_MODAL' }), []);

  const value = {
    ...state,
    dispatch,
    toggleSave,
    addRecentlyViewed,
    login,
    logout,
    isSaved: (id) => state.savedListings.includes(id),
    openLoginModal,
    closeLoginModal,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
