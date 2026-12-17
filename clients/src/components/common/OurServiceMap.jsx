import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '../../context/AppContext';

/* ── Fallback when no service areas in DB yet ── */
const FALLBACK = [{ _id: 'fallback', name: 'Kakinada', lat: 16.96, lng: 82.24, radiusKm: 40, district: 'East Godavari', state: 'Andhra Pradesh' }];

/* ── Distinct color per zone (cycles if > 10 zones) ── */
const ZONE_COLORS = [
  '#23E5DB', // cyan
  '#FFCD1E', // yellow
  '#FF6B6B', // coral
  '#A29BFE', // lavender
  '#00CEC9', // teal
  '#FD79A8', // pink
  '#55EFC4', // mint
  '#FDCB6E', // amber
  '#74B9FF', // sky blue
  '#E17055', // burnt orange
];

/* ── Build a colored animated icon for each zone ── */
function makeIcon(color) {
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative;width:0;height:0;">
        <div class="esb-radar-ring" style="animation-delay:0s;border-color:${color}"></div>
        <div class="esb-radar-ring" style="animation-delay:0.85s;border-color:${color}"></div>
        <div class="esb-radar-ring" style="animation-delay:1.7s;border-color:${color}"></div>
        <div style="position:absolute;width:13px;height:13px;background:${color};border-radius:50%;
          top:0;left:0;transform:translate(-50%,-50%);z-index:9999;pointer-events:none;
          box-shadow:0 0 8px 3px ${color}88;"></div>
      </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -16],
  });
}

const MAP_CSS = `
  @keyframes esbRadarExpand {
    0%   { opacity: 0.85; transform: translate(-50%, -50%) scale(0.04); }
    100% { opacity: 0;    transform: translate(-50%, -50%) scale(1); }
  }
  @keyframes esbRingBreathe  { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.85; } }
  @keyframes esbRingBreathe2 { 0%, 100% { opacity: 0.12; } 50% { opacity: 0.45; } }
  .esb-radar-ring {
    position:absolute; width:90px; height:90px; border-radius:50%;
    border:2px solid; top:0; left:0;
    transform:translate(-50%,-50%) scale(0.04);
    animation:esbRadarExpand 2.55s ease-out infinite; pointer-events:none;
  }
  .esb-ring-outer { animation: esbRingBreathe  3.2s ease-in-out infinite; }
  .esb-ring-inner { animation: esbRingBreathe2 3.2s ease-in-out infinite 1.6s; }
`;

/* ── Fit bounds to all areas; single area → fixed zoom ── */
function MapSetup({ areas }) {
  const map = useMap();
  useEffect(() => {
    if (!document.getElementById('esb-map-css')) {
      const tag = document.createElement('style');
      tag.id = 'esb-map-css';
      tag.textContent = MAP_CSS;
      document.head.appendChild(tag);
    }
    if (areas.length === 1) {
      map.setView([areas[0].lat, areas[0].lng], 9, { animate: false });
    } else {
      const bounds = L.latLngBounds(areas.map(a => [a.lat, a.lng]));
      map.fitBounds(bounds.pad(0.35), { animate: false });
    }
    map.invalidateSize();
  }, [map, areas]);
  return null;
}

export default function OurServiceMap() {
  const { serviceAreas } = useApp();
  const areas   = serviceAreas?.length ? serviceAreas : FALLBACK;
  const primary = areas[0];

  /* Stable icon instances — only recreate when areas list changes */
  const icons = useMemo(
    () => areas.map((_, i) => makeIcon(ZONE_COLORS[i % ZONE_COLORS.length])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [areas.length]
  );

  const uniqueStates = [...new Set(areas.map(a => a.state).filter(Boolean))];

  const stats = [
    { emoji: '🗺️', value: `${areas.length} Zone${areas.length !== 1 ? 's' : ''}`, label: 'Area Coverage' },
    { emoji: '📐', value: `${primary.radiusKm} km`,                               label: 'Primary Radius' },
    { emoji: '🏙️', value: primary.district || primary.state || '—',              label: 'District' },
    { emoji: '✅', value: 'Active',                                                label: 'Zone Status' },
  ];

  return (
    <section className="bg-gradient-to-br from-[#001a1f] via-primary to-[#00393f] rounded-3xl overflow-hidden">

      {/* Heading */}
      <div className="px-8 pt-10 pb-7 text-center">
        <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-white/80 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse inline-block" />
          LIVE COVERAGE MAP
        </span>
        <h2 className="text-2xl md:text-3xl font-black text-white mb-2">Our Service Area</h2>
        <p className="text-white/55 text-sm max-w-md mx-auto leading-relaxed">
          {areas.length === 1 ? (
            <>
              {primary.name}{primary.state ? `, ${primary.state}` : ''} &nbsp;·&nbsp; {primary.lat.toFixed(2)}° N &nbsp;{primary.lng.toFixed(2)}° E
              <br />Actively serving within a <span className="text-accent font-bold">{primary.radiusKm} km radius</span>
            </>
          ) : (
            <>
              Covering <span className="text-accent font-bold">{areas.length} zones</span>
              {uniqueStates.length > 0 && <> across {uniqueStates.join(', ')}</>}
            </>
          )}
        </p>
      </div>

      {/* Map card */}
      <div className="mx-4 sm:mx-8 mb-0 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">

        {/* Card header — color-coded zone legend */}
        <div className="bg-white/5 border-b border-white/10 px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {areas.map((area, i) => {
              const color = ZONE_COLORS[i % ZONE_COLORS.length];
              return (
                <div key={area._id} className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: color, boxShadow: `0 0 5px ${color}` }}
                  />
                  <span className="text-white/80 text-xs font-medium">{area.name}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            <span className="flex items-center gap-1.5 text-white/50 text-xs">
              <svg width="20" height="8" viewBox="0 0 20 8">
                <line x1="0" y1="4" x2="20" y2="4" stroke="currentColor" strokeWidth="2" strokeDasharray="5 3" />
              </svg>
              Boundary
            </span>
            <span className="flex items-center gap-1.5 text-white/50 text-xs">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-white/50 border border-white/20" />
              Centre
            </span>
          </div>
        </div>

        {/* Leaflet map */}
        <MapContainer
          center={[primary.lat, primary.lng]}
          zoom={9}
          scrollWheelZoom={false}
          zoomControl={true}
          style={{ width: '100%', height: 420 }}
          className="z-0"
        >
          <MapSetup areas={areas} />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {areas.map((area, i) => {
            const color = ZONE_COLORS[i % ZONE_COLORS.length];
            return (
              <React.Fragment key={area._id}>
                {/* Outer boundary ring */}
                <Circle
                  center={[area.lat, area.lng]}
                  radius={area.radiusKm * 1000}
                  pathOptions={{
                    className:   'esb-ring-outer',
                    color,
                    fillColor:   color,
                    fillOpacity: 0.07,
                    weight:      2.5,
                    dashArray:   '10 6',
                  }}
                />
                {/* Inner half-radius fill */}
                <Circle
                  center={[area.lat, area.lng]}
                  radius={area.radiusKm * 500}
                  pathOptions={{
                    className:   'esb-ring-inner',
                    color,
                    fillColor:   color,
                    fillOpacity: 0.04,
                    weight:      1.5,
                    dashArray:   '4 4',
                  }}
                />
                {/* Animated colored pin */}
                <Marker position={[area.lat, area.lng]} icon={icons[i]}>
                  <Popup>
                    <div style={{ textAlign: 'center', minWidth: 175 }}>
                      <span style={{
                        display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
                        background: color, marginBottom: 6, boxShadow: `0 0 6px ${color}`,
                      }} />
                      <p style={{ fontWeight: 700, color: '#002F34', marginBottom: 2 }}>{area.name}</p>
                      {area.district && <p style={{ color: '#6b7280', fontSize: 12, marginBottom: 2 }}>{area.district}</p>}
                      {area.state    && <p style={{ color: '#6b7280', fontSize: 12, marginBottom: 4 }}>{area.state}, India</p>}
                      <p style={{ color: '#9ca3af', fontSize: 11 }}>{area.lat.toFixed(4)}° N &nbsp;·&nbsp; {area.lng.toFixed(4)}° E</p>
                      <hr style={{ margin: '8px 0', borderColor: '#f3f4f6' }} />
                      <p style={{ color, fontSize: 12, fontWeight: 700 }}>{area.radiusKm} km service radius</p>
                    </div>
                  </Popup>
                </Marker>
              </React.Fragment>
            );
          })}
        </MapContainer>

        {/* Stats strip */}
        {/* <div className="grid grid-cols-2 sm:grid-cols-4 bg-white/5 border-t border-white/10">
          {stats.map(({ emoji, value, label }, i) => (
            <div key={label} className={`py-4 px-4 text-center ${i < stats.length - 1 ? 'border-r border-white/10' : ''}`}>
              <div className="text-xl mb-1">{emoji}</div>
              <div className="font-black text-accent text-sm">{value}</div>
              <div className="text-xs text-white/40 mt-0.5">{label}</div>
            </div>
          ))}
        </div> */}
      </div>

      <div className="h-8" />
    </section>
  );
}
