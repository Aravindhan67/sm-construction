import { useEffect, useRef, useState } from 'react';

const TILE_SIZE = 256;
const MIN_ZOOM = 12;
const MAX_ZOOM = 18;
const DEFAULT_ZOOM = 15;

// Verified Kothimangalam, Thirukazhukundram Bypass area coordinates.
const DEFAULT_LAT = 12.60887;
const DEFAULT_LNG = 80.07157;

const latLngToWorld = (lat, lng, zoom) => {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sinLat));
  const x = ((lng + 180) / 360) * scale;
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
};

const worldToLatLng = (x, y, zoom) => {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
};

/**
 * Zero-dependency interactive slippy map with true ONE-FINGER touch pan,
 * pinch-to-zoom, zoom/recenter controls, and Street / Satellite layers.
 * Avoids Google Maps iframe's hardcoded "Use two fingers to move the map" lock.
 */
export default function TouchMap({
  lat = DEFAULT_LAT,
  lng = DEFAULT_LNG,
  label = 'S.M Engineering & Construction',
  mapUrl = '',
}) {
  const wrapRef = useRef(null);
  const [size, setSize] = useState({ w: 600, h: 360 });
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [center, setCenter] = useState({ lat, lng });
  const [layer, setLayer] = useState('street'); // 'street' | 'satellite'

  const dragRef = useRef({
    active: false,
    pointers: new Map(),
    lastMidX: 0,
    lastMidY: 0,
    lastDist: 0,
  });
  const centerRef = useRef(center);
  const zoomRef = useRef(zoom);
  centerRef.current = center;
  zoomRef.current = zoom;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const updateSize = () => {
      setSize({ w: el.clientWidth || 600, h: el.clientHeight || 360 });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const panByPixels = (dx, dy) => {
    const z = zoomRef.current;
    const world = latLngToWorld(centerRef.current.lat, centerRef.current.lng, z);
    const next = worldToLatLng(world.x - dx, world.y - dy, z);
    setCenter({
      lat: Math.max(-85, Math.min(85, next.lat)),
      lng: Math.max(-180, Math.min(180, next.lng)),
    });
  };

  const onPointerDown = (e) => {
    if (e.target.closest('button, a')) return;
    const d = dragRef.current;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    d.active = true;
    const pts = Array.from(d.pointers.values());
    if (pts.length === 1) {
      d.lastMidX = pts[0].x;
      d.lastMidY = pts[0].y;
      d.lastDist = 0;
    } else if (pts.length === 2) {
      d.lastMidX = (pts[0].x + pts[1].x) / 2;
      d.lastMidY = (pts[0].y + pts[1].y) / 2;
      d.lastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active || !d.pointers.has(e.pointerId)) return;
    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(d.pointers.values());

    if (pts.length === 1) {
      const dx = pts[0].x - d.lastMidX;
      const dy = pts[0].y - d.lastMidY;
      d.lastMidX = pts[0].x;
      d.lastMidY = pts[0].y;
      panByPixels(dx, dy);
    } else if (pts.length >= 2) {
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const dx = midX - d.lastMidX;
      const dy = midY - d.lastMidY;
      if (dx || dy) panByPixels(dx, dy);
      if (d.lastDist > 0) {
        if (dist / d.lastDist > 1.38 && zoomRef.current < MAX_ZOOM) {
          setZoom((z) => Math.min(MAX_ZOOM, z + 1));
          d.lastDist = dist;
        } else if (dist / d.lastDist < 0.72 && zoomRef.current > MIN_ZOOM) {
          setZoom((z) => Math.max(MIN_ZOOM, z - 1));
          d.lastDist = dist;
        }
      } else {
        d.lastDist = dist;
      }
      d.lastMidX = midX;
      d.lastMidY = midY;
    }
  };

  const onPointerUp = (e) => {
    const d = dragRef.current;
    d.pointers.delete(e.pointerId);
    const pts = Array.from(d.pointers.values());
    if (pts.length === 0) {
      d.active = false;
      d.lastDist = 0;
    } else if (pts.length === 1) {
      d.lastMidX = pts[0].x;
      d.lastMidY = pts[0].y;
      d.lastDist = 0;
    }
  };

  const maxTile = Math.pow(2, zoom);
  const centerWorld = latLngToWorld(center.lat, center.lng, zoom);
  const topLeftX = centerWorld.x - size.w / 2;
  const topLeftY = centerWorld.y - size.h / 2;

  const startX = Math.floor(topLeftX / TILE_SIZE);
  const endX = Math.floor((topLeftX + size.w) / TILE_SIZE);
  const startY = Math.max(0, Math.floor(topLeftY / TILE_SIZE));
  const endY = Math.min(maxTile - 1, Math.floor((topLeftY + size.h) / TILE_SIZE));

  const tiles = [];
  for (let tx = startX; tx <= endX; tx += 1) {
    for (let ty = startY; ty <= endY; ty += 1) {
      const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
      const url = layer === 'satellite'
        ? `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${wrappedX}`
        : `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`;
      tiles.push({
        key: `${layer}-${zoom}-${tx}-${ty}`,
        url,
        left: Math.round(tx * TILE_SIZE - topLeftX),
        top: Math.round(ty * TILE_SIZE - topLeftY),
      });
    }
  }

  const pinWorld = latLngToWorld(lat, lng, zoom);
  const pinLeft = pinWorld.x - topLeftX;
  const pinTop = pinWorld.y - topLeftY;
  const pinVisible = pinLeft > -40 && pinLeft < size.w + 40 && pinTop > -60 && pinTop < size.h + 40;

  const recenter = () => {
    setCenter({ lat, lng });
    setZoom(DEFAULT_ZOOM);
  };

  return (
    <div
      className="touch-map"
      ref={wrapRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="region"
      aria-label={`Interactive map for ${label}. Drag with one finger to pan.`}
    >
      <div className="touch-map-tiles" aria-hidden="true">
        {tiles.map((t) => (
          <img
            key={t.key}
            src={t.url}
            alt=""
            draggable={false}
            style={{ left: t.left, top: t.top, width: TILE_SIZE, height: TILE_SIZE }}
          />
        ))}
      </div>

      {pinVisible && (
        <div
          className="touch-map-pin"
          style={{ left: pinLeft, top: pinTop }}
          aria-hidden="true"
        >
          <span className="touch-map-pin-label">{label}</span>
          <span className="touch-map-pin-dot" />
        </div>
      )}

      <div className="touch-map-top-left">
        <button
          type="button"
          className={`touch-map-chip ${layer === 'street' ? 'is-active' : ''}`}
          onClick={() => setLayer('street')}
        >
          Map
        </button>
        <button
          type="button"
          className={`touch-map-chip ${layer === 'satellite' ? 'is-active' : ''}`}
          onClick={() => setLayer('satellite')}
        >
          Satellite
        </button>
      </div>

      <div className="touch-map-controls">
        <button
          type="button"
          className="touch-map-ctrl"
          aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 1))}
          disabled={zoom >= MAX_ZOOM}
        >
          +
        </button>
        <button
          type="button"
          className="touch-map-ctrl"
          aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - 1))}
          disabled={zoom <= MIN_ZOOM}
        >
          −
        </button>
        <button
          type="button"
          className="touch-map-ctrl"
          aria-label="Recenter map on office"
          title="Recenter"
          onClick={recenter}
        >
          ⌖
        </button>
      </div>

      <div className="touch-map-footer">
        <span className="touch-map-attr">
          {layer === 'satellite' ? '© Esri' : '© OpenStreetMap'}
        </span>
        {mapUrl && (
          <a className="touch-map-open" href={mapUrl} target="_blank" rel="noreferrer">
            Open in Google Maps ↗
          </a>
        )}
      </div>
    </div>
  );
}
