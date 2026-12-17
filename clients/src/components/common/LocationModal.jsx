import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { useApp } from '../../context/AppContext';

/* India's geographic bounding box — anything outside this is a VPN/IP location */
const IN_BOUNDS = { latMin: 6.5, latMax: 37.1, lonMin: 67.0, lonMax: 97.4 };
const inIndia = (lat, lon) =>
  lat >= IN_BOUNDS.latMin && lat <= IN_BOUNDS.latMax &&
  lon >= IN_BOUNDS.lonMin && lon <= IN_BOUNDS.lonMax;

/* ── Service area: Kakinada + 40 km radius ───────────────────── */
const KAKINADA = { lat: 16.9891, lon: 82.2475 };
const SERVICE_RADIUS_KM = 40;

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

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

    console.log("Checking:", area.name);
    console.log("Distance:", distance);
    console.log("Radius:", area.radiusKm);

    return distance <= Number(area.radiusKm);
  });
};

export default function LocationModal({ onClose, onSave }) {
  const { serviceAreas } = useApp();
  const activeAreas = (serviceAreas || []).filter(a => a.isActive);

  const [address,   setAddress]   = useState('');
  const [coords,    setCoords]    = useState(null);
  const [detecting,  setDetecting]  = useState(false);
  const [searching,  setSearching]  = useState(false);
  const [gpsError,   setGpsError]   = useState('');
  const [outOfArea,  setOutOfArea]  = useState(false);
  const [mapReady,  setMapReady]  = useState(false);
  const inputRef        = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef  = useRef(null);
  const markerRef       = useRef(null);
  const iconRef         = useRef(null);
  const debounceRef     = useRef(null);

  /* Load saved location on open */
  useEffect(() => {
    const saved       = localStorage.getItem('sb_location');
    const savedCoords = localStorage.getItem('sb_location_coords');
    if (saved) setAddress(saved);
    if (savedCoords) {
      try { setCoords(JSON.parse(savedCoords)); } catch {}
    }
    setTimeout(() => inputRef.current?.focus(), 150);
  }, []);

  /* Initialize Leaflet after a brief delay so the modal layout is painted first */
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const tid = setTimeout(() => {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        scrollWheelZoom: false,
        attributionControl: true,
      }).setView([20.5937, 78.9629], 5);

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
      map.invalidateSize();   // recalculate after CSS is applied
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

  /* Place / move marker when coords change (also fires when mapReady flips true) */
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady || !coords) return;

    const latlng = [coords.lat, coords.lon];
    if (!markerRef.current) {
      markerRef.current = L.marker(latlng, { icon: iconRef.current })
        .addTo(mapInstanceRef.current);
    } else {
      markerRef.current.setLatLng(latlng);
    }
    mapInstanceRef.current.setView(latlng, 14, { animate: true });
  }, [coords, mapReady]);

  /* Live search as user types — debounced 600 ms */
  const handleAddressChange = (e) => {
    const v = e.target.value;
    setAddress(v);
    clearTimeout(debounceRef.current);
    if (v.trim().length > 2) {
      debounceRef.current = setTimeout(async () => {
        try {
          const res  = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(v)}&format=json&limit=1&countrycodes=in`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          if (data[0]) setCoords({ lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) });
        } catch {}
      }, 600);
    }
  };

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
            'GPS returned a location outside India. This usually means a VPN is active. Please turn off VPN and try again, or search your location manually.'
          );
          return;
        }

        /* Check if within Kakinada 40 km service zone */
        if (!isWithinAnyServiceArea(latitude, longitude, activeAreas)) {
          setDetecting(false);
          setOutOfArea(true);
          return;
        }

        try {
          const res  = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          );
          const data = await res.json();
          const addr  = data.address || {};
          const parts = [
            addr.road || addr.suburb || addr.neighbourhood,
            addr.city || addr.town || addr.village || addr.county || addr.state_district,
            addr.state,
          ].filter(Boolean);
          setAddress(parts.join(', ') || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          setCoords({ lat: latitude, lon: longitude });
        } catch {
          setAddress('Could not reverse-geocode location');
        } finally {
          setDetecting(false);
        }
      },
      (err) => {
        setDetecting(false);
        if (err.code === 1)
          setGpsError('Location access denied. Please allow it in your browser settings.');
        else if (err.code === 2)
          setGpsError('Location unavailable. Check your device GPS.');
        else
          setGpsError('Location request timed out. Try again.');
      },
      { timeout: 10000, maximumAge: 0, enableHighAccuracy: true }
    );
  };

  /* Explicit Search button */
  const searchAddress = async () => {
    if (!address.trim()) return;
    setSearching(true);
    try {
      const res  = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=in`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      if (data[0]) {
        const short = data[0].display_name.split(',').slice(0, 3).join(',').trim();
        setCoords({ lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) });
        setAddress(short);
      }
    } catch {}
    setSearching(false);
  };

  const handleSave = () => {
    const trimmed = address.trim();
    if (!trimmed) return;
    localStorage.setItem('sb_location', trimmed);
    if (coords) localStorage.setItem('sb_location_coords', JSON.stringify(coords));
    onSave(trimmed, coords);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center px-0 sm:px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg">
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
            <h2 className="font-black text-gray-900 text-base">Set Your Location</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Map — overflow visible so Leaflet tiles are not clipped */}
        <div className="relative" style={{ height: 220 }}>
          <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
          {!mapReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <svg className="w-5 h-5 text-gray-300 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          )}
          {mapReady && !coords && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm text-[11px] text-gray-500 px-3 py-1.5 rounded-full shadow pointer-events-none whitespace-nowrap">
              Use GPS or type a location to pin it on the map
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="px-5 pt-4 pb-6 space-y-3">

          {/* GPS button */}
          <button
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

          {/* Out-of-area banner */}
          {outOfArea && (
            <div className="rounded-2xl overflow-hidden border border-amber-200 animate-fadeIn">
              {/* Coloured top strip */}
              <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-3 flex items-center gap-2.5">
                <span className="text-2xl">📍</span>
                <div>
                  <p className="text-white font-bold text-sm leading-tight">Outside our service area</p>
                  <p className="text-white/85 text-xs mt-0.5">We couldn't reach your location</p>
                </div>
              </div>

              {/* Body */}
              <div className="bg-amber-50 px-4 py-3 space-y-2.5">
                <p className="text-amber-900 text-xs leading-relaxed">
                  {activeAreas.length > 0 ? (
                      <>
                        Our pickup service currently operates in{' '}
                        {activeAreas.map((a, i) => (
                          <span key={a._id}>
                            <span className="font-bold">{a.name}</span>
                            {a.radiusKm ? <> ({a.radiusKm}&nbsp;km)</> : null}
                            {i < activeAreas.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                        {' '}— and surrounding areas.
                      </>
                    ) : (
                      <>
                        Service areas are being updated. Please try again shortly.
                      </>
                    )}
                </p>

                <div className="flex items-center gap-1.5 bg-white border border-amber-200 rounded-xl px-3 py-2">
                  <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs text-amber-800">
                    We're expanding soon! Search your area manually below — we'll let you know when we arrive.
                  </p>
                </div>

                <button
                  onClick={() => setOutOfArea(false)}
                  className="w-full text-xs font-semibold text-amber-700 hover:text-amber-900 transition text-center underline underline-offset-2"
                >
                  Search my location manually instead →
                </button>
              </div>
            </div>
          )}

          {/* Generic GPS error */}
          {gpsError && (
            <p className="text-[12px] text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2 flex items-start gap-2">
              <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {gpsError}
            </p>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">or enter address</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Address input — live map update as you type */}
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={address}
              onChange={handleAddressChange}
              onKeyDown={e => e.key === 'Enter' && searchAddress()}
              placeholder="e.g. Banjara Hills, Hyderabad"
              className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-800 outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition placeholder:text-gray-400"
            />
            <button
              onClick={searchAddress}
              disabled={searching || !address.trim()}
              className="bg-primary text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition disabled:opacity-50 flex items-center gap-1.5 flex-shrink-0"
            >
              {searching ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              )}
              Search
            </button>
          </div>

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={!address.trim()}
            className="w-full bg-accent-yellow text-primary font-black py-3 rounded-xl hover:brightness-95 transition text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save Location
          </button>
        </div>
      </div>
    </div>
  );
}
