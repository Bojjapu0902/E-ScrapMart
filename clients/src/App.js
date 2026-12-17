import React, { Suspense } from 'react';
import 'leaflet/dist/leaflet.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AppProvider }    from './context/AppContext';
import Navbar             from './components/common/Navbar';
import Footer             from './components/common/Footer';
import LoadingSpinner     from './components/common/LoadingSpinner';
import Toast              from './components/common/Toast';

/* Pages */
import HomePage           from './pages/HomePage';
import Homenew           from './pages/Homenew';
import ListingsPage       from './pages/ListingsPage';
import ItemDetailPage     from './pages/ItemDetailPage';
import PostAdPage         from './pages/PostAdPage';
import SavedPage          from './pages/SavedPage';
import LoginPage          from './pages/LoginPage';
import ResetPasswordPage  from './pages/ResetPasswordPage';
import ProfilePage        from './pages/ProfilePage';
import NotFoundPage       from './pages/NotFoundPage';
import AdminPage          from './pages/admin/AdminPage';
import AdminLoginPage     from './pages/admin/AdminLoginPage';
import LandingPage        from './pages/LandingPage';

const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-page">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<LoadingSpinner message="Loading page..." />}>
          <Routes>
            <Route path="/"                       element={<HomePage />}           />
            <Route path="/home-new"               element={<Homenew />}            />
            <Route path="/listings"               element={<ListingsPage />}       />
            <Route path="/listing/:id"            element={<ItemDetailPage />}     />
            <Route path="/post-ad"                element={<PostAdPage />}         />
            <Route path="/saved"                  element={<SavedPage />}          />
            <Route path="/profile"               element={<ProfilePage />}        />
            <Route path="/login"                  element={<LoginPage />}          />
            <Route path="/reset-password/:token"  element={<ResetPasswordPage />} />
            <Route path="*"                       element={<NotFoundPage />}       />
            
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Admin login — must be before /admin/* catch-all */}
            <Route path="/admin" element={<AdminLoginPage />} />
            {/* Admin panel — own layout, no Navbar/Footer */}
            <Route path="/admin/*" element={<AdminPage />} />
            {/* Landing page — own Navbar/Footer, no site Layout wrapper */}
            <Route path="/landing" element={<LandingPage />} />
            {/* Main site */}
            <Route path="*" element={<Layout />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </GoogleOAuthProvider>
  );
}
