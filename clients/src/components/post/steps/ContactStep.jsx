import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { useApp } from '../../../context/AppContext';

const IN_BOUNDS = { latMin: 6.5, latMax: 37.1, lonMin: 67.0, lonMax: 97.4 };
const inIndia = (lat, lon) =>
  lat >= IN_BOUNDS.latMin && lat <= IN_BOUNDS.latMax &&
  lon >= IN_BOUNDS.lonMin && lon <= IN_BOUNDS.lonMax;

//const KAKINADA = { lat: 16.9891, lon: 82.2475 };
//const SERVICE_RADIUS_KM = 40;
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
//const withinServiceArea = (lat, lon) =>
//  haversineKm(KAKINADA.lat, KAKINADA.lon, lat, lon) <= SERVICE_RADIUS_KM;
const isWithinAnyServiceArea = (lat, lon, serviceAreas) => {
  if (!serviceAreas || serviceAreas.length === 0) return false;

  return serviceAreas.some(area => {
    if (!area.isActive) return false;

    const distance = haversineKm(
      Number(area.lat),
      Number(area.lng),
      Number(lat),
      Number(lon)
    );

    return distance <= Number(area.radiusKm);
  });
};

export default function ContactStep({ form, onChange }) {
  const { cities: citiesData, serviceAreas } = useApp();
  const cityList = (citiesData?.cities || []).slice().sort();

  const [detecting,  setDetecting]  = useState(false);
  const [gpsError,   setGpsError]   = useState('');
  const [mapReady,   setMapReady]   = useState(false);
  const [coords,     setCoords]     = useState(
    form.lat && form.lng ? { lat: form.lat, lon: form.lng } : null
  );
  const [outOfArea,  setOutOfArea]  = useState(false);

  /* Push coords to both local map state and parent form */
  const applyCoords = (lat, lon) => {
    setCoords({ lat, lon });
    onChange('lat', lat);
    onChange('lng', lon);
  };

  const mapContainerRef = useRef(null);
  const mapInstanceRef  = useRef(null);
  const markerRef       = useRef(null);
  const iconRef         = useRef(null);
  const debounceRef     = useRef(null);

  /* Initialize Leaflet after paint so container has real dimensions */
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const tid = setTimeout(() => {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const map = L.map(mapContainerRef.current, { zoomControl: true, scrollWheelZoom: false })
        .setView([20.5937, 78.9629], 5);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18,
      }).addTo(map);

      iconRef.current = L.divIcon({
        className: '',
        html: `<div style="width:22px;height:22px;background:#002F34;border:3px solid #FFCD1E;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.35)"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      mapInstanceRef.current = map;
      map.invalidateSize();
      setMapReady(true);
    }, 80);

    return () => {
      clearTimeout(tid);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  /* Auto-geocode city on mount if coords not yet set */
  useEffect(() => {
    if (!mapReady || coords) return;
    if (form.city) {
      (async () => {
        try {
          const res  = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(form.city + ', India')}&format=json&limit=1&countrycodes=in`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          if (data[0]) {
            const lat = parseFloat(data[0].lat), lon = parseFloat(data[0].lon);
            applyCoords(lat, lon);
            if (!isWithinAnyServiceArea(lat, lon)) setOutOfArea(true);
          }
        } catch {}
      })();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady]);

  /* Move marker + pan whenever coords change (also fires on mapReady) */
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady || !coords) return;

    const latlng = [coords.lat, coords.lon];
    if (!markerRef.current) {
      markerRef.current = L.marker(latlng, { icon: iconRef.current }).addTo(mapInstanceRef.current);
    } else {
      markerRef.current.setLatLng(latlng);
    }
    mapInstanceRef.current.setView(latlng, 13, { animate: true });
  }, [coords, mapReady]);

  /* GPS detection */
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setDetecting(true);
    setGpsError('');
    setOutOfArea(false);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        /* Reject coordinates outside India — caused by VPN or IP-based fallback */
        if (!inIndia(latitude, longitude)) {
          setDetecting(false);
          setGpsError(
            'GPS returned a location outside India. This usually means a VPN is active or your browser is using IP-based location. Please turn off VPN and try again, or enter your location manually.'
          );
          return;
        }
        /* Check service area */
        if (!isWithinAnyServiceArea(latitude, longitude, serviceAreas)) {
          setOutOfArea(true);
          return;
        }
        try {
          const res  = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const addr = data.address || {};

          const detectedCity = addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
          const detectedArea = [addr.road || addr.suburb || addr.neighbourhood, addr.city || addr.town || addr.village]
            .filter(Boolean).join(', ');

          const matchedCity = cityList.find(c =>
            detectedCity.toLowerCase().includes(c.toLowerCase()) ||
            c.toLowerCase().includes(detectedCity.toLowerCase())
          );
          if (matchedCity) onChange('city', matchedCity);
          else if (detectedCity) onChange('city', detectedCity);
          if (detectedArea) onChange('area', detectedArea);
          applyCoords(latitude, longitude);
        } catch {
          applyCoords(latitude, longitude);
        } finally {
          setDetecting(false);
        }
      },
      (err) => {
        setDetecting(false);
        if (err.code === 1)      setGpsError('Location access denied. Please allow it in your browser settings.');
        else if (err.code === 2) setGpsError('Location unavailable. Check your device GPS.');
        else                     setGpsError('Location request timed out. Try again.');
      },
      { timeout: 10000, maximumAge: 0, enableHighAccuracy: true }
    );
  };

  /* City dropdown → geocode selected city and pan map */
  const handleCityChange = async (city) => {
    onChange('city', city);
    setOutOfArea(false);
    if (!city) return;
    try {
      const res  = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city + ', India')}&format=json&limit=1&countrycodes=in`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      if (data[0]) {
        const lat = parseFloat(data[0].lat), lon = parseFloat(data[0].lon);
        applyCoords(lat, lon);
        if (!isWithinAnyServiceArea(lat, lon)) { setOutOfArea(true); return; }
      }
    } catch {}
  };

  /* Area text input → debounced geocode */
  const handleAreaChange = (area) => {
    onChange('area', area);
    clearTimeout(debounceRef.current);
    if (area.trim().length > 2) {
      const q = form.city ? `${area}, ${form.city}, India` : `${area}, India`;
      debounceRef.current = setTimeout(async () => {
        try {
          const res  = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          if (data[0]) {
            const lat = parseFloat(data[0].lat), lon = parseFloat(data[0].lon);
            applyCoords(lat, lon);
            if (!isWithinAnyServiceArea(lat, lon)) { setOutOfArea(true); return; }
            setOutOfArea(false);
          }
        } catch {}
      }, 600);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-0.5">Contact &amp; Location</h2>
        <p className="text-ink-muted text-sm">Help buyers know where you are and how to reach you</p>
      </div>

      {/* Name */}
      <div>
        <label className="form-label">Your Name *</label>
        <input type="text" className="form-input" placeholder="Full name"
          value={form.name} onChange={e => onChange('name', e.target.value)} />
      </div>

      {/* Phone */}
      <div>
        <label className="form-label">Mobile Number *</label>
        <div className="flex">
          <span className="bg-surface-page border border-line border-r-0 rounded-l-xl px-3 flex items-center text-ink-muted text-sm font-medium">+91</span>
          <input
            type="tel" maxLength={10}
            className="flex-1 border border-line rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={e => onChange('phone', e.target.value.replace(/\D/, ''))}
          />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="form-label">Email (Optional)</label>
        <input type="email" className="form-input" placeholder="your@email.com"
          value={form.email} onChange={e => onChange('email', e.target.value)} />
      </div>

      {/* ── Pickup Location ── */}
      <div className="space-y-3">
        <div>
          <label className="form-label">Pickup Location</label>
          <p className="text-[12px] text-ink-muted -mt-1">We currently serve:
{serviceAreas?.filter(a => a.isActive).map((a, i) => (
  <span key={a._id}>
    <b>{a.name}</b> ({a.radiusKm} km)
    {i < serviceAreas.length - 1 ? ', ' : ''}
  </span>
))} Use GPS or fill in below.</p>
        </div>

        {/* GPS button */}
        <button
          type="button"
          onClick={detectLocation}
          disabled={detecting}
          className="w-full flex items-center justify-center gap-2 border-2 border-primary text-primary font-semibold py-2.5 rounded-xl hover:bg-primary/5 transition text-sm disabled:opacity-50"
        >
          {detecting ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Detecting your location…
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Use My Current Location (GPS)
            </>
          )}
        </button>

        {/* GPS error */}
        {gpsError && (
          <p className="text-[12px] text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2 flex items-start gap-2">
            <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {gpsError}
          </p>
        )}

        {/* Out-of-service-area banner */}
        {outOfArea && (
          <div className="rounded-2xl overflow-hidden border border-amber-200">
            <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-3 flex items-center gap-2.5">
              <span className="text-2xl">📍</span>
              <div>
                <p className="text-white font-bold text-sm leading-tight">Outside our service area</p>
                <p className="text-white/85 text-xs mt-0.5">We couldn't find your location in our coverage zone</p>
              </div>
            </div>
            <div className="bg-amber-50 px-4 py-3 space-y-2.5">
              <p className="text-amber-900 text-xs leading-relaxed">
                Our pickup service currently operates in{' '}
                {serviceAreas?.filter(a => a.isActive).map((a, i) => (
                  <span key={a._id}>
                    <span className="font-bold">{a.name}</span> ({a.radiusKm} km)
                    {i < serviceAreas.length - 1 ? ', ' : ''}
                  </span>
                ))} — and surrounding areas.
              </p>
              <div className="flex items-center gap-1.5 bg-white border border-amber-200 rounded-xl px-3 py-2">
                <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xs text-amber-800">
                  We're expanding soon! You can still submit — we'll notify you when we reach your area.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOutOfArea(false)}
                className="w-full text-xs font-semibold text-amber-700 hover:text-amber-900 transition text-center underline underline-offset-2"
              >
                Continue anyway →
              </button>
            </div>
          </div>
        )}

        {/* Leaflet map */}
        <div className="relative">
          <div
            ref={mapContainerRef}
            style={{ height: 200, borderRadius: 16, overflow: 'hidden', zIndex:"9" }}
          />
          {!mapReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-2xl">
              <svg className="w-5 h-5 text-gray-300 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          )}
          {mapReady && !coords && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50/80 backdrop-blur-sm rounded-2xl gap-1 pointer-events-none">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-[12px] font-medium text-gray-500">Set your location</p>
              <p className="text-[11px] text-gray-400">Use GPS or select a city below</p>
            </div>
          )}
        </div>

        {/* Full Address + Pincode */}
        <div className="space-y-3">
          <div>
            <label className="form-label">Full Address *</label>
            <input
              type="text" className="form-input"
              placeholder="Door no., Street, Landmark"
              value={form.address}
              onChange={e => onChange('address', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">City *</label>
              <select className="form-select" value={form.city} onChange={e => handleCityChange(e.target.value)}>
                <option value="">Select city</option>
                {cityList.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">PIN Code *</label>
              <input
                type="text" inputMode="numeric" maxLength={6} className="form-input"
                placeholder="6-digit PIN code"
                value={form.pincode}
                onChange={e => onChange('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>
          </div>
          <div>
            <label className="form-label">Area / Locality *</label>
            <input
              type="text" className="form-input"
              placeholder="e.g. Dharavi, Andheri"
              value={form.area}
              onChange={e => handleAreaChange(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Pickup preference */}
      <div>
        <label className="form-label">Pickup Preference</label>
        <div className="flex flex-wrap gap-2">
          {['Pickup Only',// 'Delivery Available', 'Both'
          ].map(p => (
            <button
              key={p} type="button"
              onClick={() => onChange('pickup', p)}
              className={`px-4 py-2 rounded-xl border-2 text-sm font-medium transition ${form.pickup === p ? 'border-primary bg-primary/5 text-primary' : 'border-line text-gray-600 hover:border-primary/40'}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Privacy note */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 text-xs text-blue-700 flex items-start gap-2">
        <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        <span><strong>Privacy Protected:</strong> Your phone number is hidden until a verified buyer taps "Show Number". Your data is never sold or shared.</span>
      </div>
    </div>
  );
}
