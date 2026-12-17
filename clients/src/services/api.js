const BASE =
  process.env.REACT_APP_API_URL ||
  //'http://44.215.22.94:5000/api';
  //'http://localhost:5000/api';
  'https://e-scrapmart.onrender.com/api';

/* ── Token helpers ─────────────────────────────────────────── */
export const getToken  = ()        => localStorage.getItem('sb_token');
export const setToken  = (t)       => localStorage.setItem('sb_token', t);
export const clearToken = ()       => localStorage.removeItem('sb_token');

/* ── Core fetch wrapper ────────────────────────────────────── */
async function request(path, { method = 'GET', body, params } = {}) {
  const url = new URL(`${BASE}${path.startsWith('/') ? path : `/${path}`}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
  }

  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url.toString(), {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) clearToken();
    throw new Error(data.message || 'API error');
  }
  return data;
}

/* ── Auth ─────────────────────────────────────────────────── */
export const authApi = {
  register:       (body) => request('/auth/register',        { method: 'POST', body }),
  login:          (body) => request('/auth/login',           { method: 'POST', body }),
  sendOtp:        (body) => request('/auth/send-otp',        { method: 'POST', body }),
  verifyOtp:      (body) => request('/auth/verify-otp',      { method: 'POST', body }),
  registerPhone:  (body) => request('/auth/register-phone',  { method: 'POST', body }),
  firebaseVerify: (body) => request('/auth/firebase-verify', { method: 'POST', body }),
  googleAuth:     (body) => request('/auth/google',          { method: 'POST', body }),
  forgotPassword:   (body) => request('/auth/forgot-password',    { method: 'POST', body }),
  resetPassword:    (token, body) => request(`/auth/reset-password/${token}`, { method: 'POST', body }),
  sendEmailOtp:     (body) => request('/auth/send-email-otp',     { method: 'POST', body }),
  resetPasswordOtp: (body) => request('/auth/reset-password-otp', { method: 'POST', body }),
  sendLoginOtp:     (body) => request('/auth/send-login-otp',     { method: 'POST', body }),
  verifyLoginOtp:   (body) => request('/auth/verify-login-otp',   { method: 'POST', body }),
  sendRegisterOtp:  (body) => request('/auth/send-register-otp',  { method: 'POST', body }),
  me:             ()     => request('/auth/me'),
};

/* ── Listings (read-only public browsing) ─────────────────── */
export const listingsApi = {
  getAll:   (params)     => request('/listings',             { params }),
  getOne:   (id)         => request(`/listings/${id}`),
  update:   (id, body)   => request(`/listings/${id}`,       { method: 'PUT',    body }),
  remove:   (id)         => request(`/listings/${id}`,       { method: 'DELETE' }),
  incViews: (id)         => request(`/listings/${id}/views`, { method: 'PATCH'  }),
};

/* ── Sell Requests (Add Post form → SellRequest collection) ── */
export const sellRequestsApi = {
  create:    (body)     => request('/sell-requests',       { method: 'POST',  body }),
  getMy:     ()         => request('/sell-requests/my'),
  getRecent: ()         => request('/sell-requests/recent'),
  update:    (id, body) => request(`/sell-requests/${id}`, { method: 'PATCH', body }),
  remove:    (id)       => request(`/sell-requests/${id}`, { method: 'DELETE' }),
};

/* ── Upload ───────────────────────────────────────────────── */
export const uploadApi = {
  // category must be appended BEFORE files so multer reads it first in destination()
  images: async (files, category = 'general') => {
    const formData = new FormData();
    files.forEach(f => formData.append('images', f));
    const headers = {};
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BASE}/upload?category=${encodeURIComponent(category)}`, { method: 'POST', headers, body: formData });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) clearToken();
      throw new Error(data.message || 'Upload failed');
    }
    return data; // { success: true, urls: ['http://localhost:5000/media/metal/abc.jpg'] }
  },
};

/* ── Categories ───────────────────────────────────────────── */
export const categoriesApi = {
  getAll: () => request('/categories'),
  getOne: (slug) => request(`/categories/${slug}`),
};

/* ── Cities ───────────────────────────────────────────────── */
export const citiesApi = {
  getAll: () => request('/cities'),
};

/* ── Stats ────────────────────────────────────────────────── */
export const statsApi = {
  getAll: () => request('/stats'),
};

/* ── Users ────────────────────────────────────────────────── */
export const usersApi = {
  getOne:       (id)   => request(`/users/${id}`),
  updateMe:     (body) => request('/users/me',          { method: 'PUT', body }),
  myListings:   ()     => request('/users/me/listings'),
};

/* ── Service Areas (public) ───────────────────────────────── */
export const serviceAreasApi = {
  getAll: () => request('/service-areas'),
};

/* ── News (public ticker feed) ───────────────────────────── */
export const newsApi = {
  getActive: () => request('/news'),
};

/* ── Admin ────────────────────────────────────────────────── */
export const adminApi = {
  getOverview:      ()         => request('/admin/overview'),
  getListings:      (params)   => request('/admin/listings',        { params }),
  updateListing:    (id, body) => request(`/admin/listings/${id}`,  { method: 'PATCH', body }),
  deleteListing:    (id)       => request(`/admin/listings/${id}`,  { method: 'DELETE' }),
  getSellRequests:     (params)   => request('/admin/sell-requests',      { params }),
  updateSellRequest:   (id, body) => request(`/admin/sell-requests/${id}`, { method: 'PATCH',  body }),
  deleteSellRequest:        (id)       => request(`/admin/sell-requests/${id}`,                { method: 'DELETE' }),
  toggleSellRequestRecent:  (id)       => request(`/admin/sell-requests/${id}/toggle-recent`,   { method: 'PATCH'  }),
  getUsers:         (params)   => request('/admin/users',           { params }),
  createUser:       (body)     => request('/admin/users',            { method: 'POST',  body }),
  updateUser:       (id, body) => request(`/admin/users/${id}`,     { method: 'PATCH',  body }),
  deleteUser:       (id)       => request(`/admin/users/${id}`,     { method: 'DELETE' }),
  getCategories:         ()         => request('/admin/categories'),
  createCategory:        (body)     => request('/admin/categories',                { method: 'POST',   body }),
  updateCategory:        (id, body) => request(`/admin/categories/${id}`,          { method: 'PATCH',  body }),
  deleteCategory:        (id)       => request(`/admin/categories/${id}`,          { method: 'DELETE' }),
  seedDefaultCategories: ()         => request('/admin/categories/seed-defaults',  { method: 'POST'   }),
  getLocations:     ()         => request('/admin/locations'),
  createLocation:   (body)     => request('/admin/locations',        { method: 'POST',   body }),
  updateLocation:   (id, body) => request(`/admin/locations/${id}`,  { method: 'PATCH',  body }),
  deleteLocation:   (id)       => request(`/admin/locations/${id}`,  { method: 'DELETE' }),
  geocode:          (q)        => request('/admin/geocode',          { params: { q } }),
  getServiceAreas:      ()         => request('/admin/service-areas'),
  createServiceArea:    (body)     => request('/admin/service-areas',        { method: 'POST',   body }),
  updateServiceArea:    (id, body) => request(`/admin/service-areas/${id}`,  { method: 'PATCH',  body }),
  deleteServiceArea:    (id)       => request(`/admin/service-areas/${id}`,  { method: 'DELETE' }),
  getNews:              ()         => request('/news/all'),
  createNews:           (body)     => request('/news',        { method: 'POST',   body }),
  updateNews:           (id, body) => request(`/news/${id}`,  { method: 'PATCH',  body }),
  deleteNews:           (id)       => request(`/news/${id}`,  { method: 'DELETE' }),
  getNotifications:     ()         => request('/admin/notifications'),
  markNotificationRead: (id)       => request(`/admin/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: ()     => request('/admin/notifications/read-all',   { method: 'PATCH' }),
};
