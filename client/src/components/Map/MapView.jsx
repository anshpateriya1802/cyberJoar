import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import MarkerPopup from './MarkerPopup';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons for Leaflet + bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom colored marker icons
function createColoredIcon(color) {
  const id = color.replace('#', '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
      <defs>
        <filter id="sh${id}" x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.3)"/>
        </filter>
      </defs>
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.268 21.732 0 14 0z" fill="${color}" filter="url(#sh${id})"/>
      <circle cx="14" cy="14" r="7" fill="rgba(255,255,255,0.9)"/>
      <circle cx="14" cy="14" r="4" fill="${color}"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [28, 40],
    iconAnchor: [14, 40],
    popupAnchor: [0, -40],
  });
}

const MARKER_ICONS = {
  csv: createColoredIcon('#06B6D4'),
  json: createColoredIcon('#8B5CF6'),
  image: createColoredIcon('#F59E0B'),
  manual: createColoredIcon('#10B981'),
};

// Auto-fit bounds component
function FitBounds({ dataPoints }) {
  const map = useMap();
  const prevLengthRef = useRef(0);

  useEffect(() => {
    if (dataPoints.length > 0 && dataPoints.length !== prevLengthRef.current) {
      const bounds = L.latLngBounds(
        dataPoints.map((p) => [p.latitude, p.longitude])
      );
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
      prevLengthRef.current = dataPoints.length;
    }
  }, [dataPoints, map]);

  return null;
}

// World bounds to prevent map repetition
const worldBounds = L.latLngBounds(
  L.latLng(-85, -180),
  L.latLng(85, 180)
);

export default function MapView({ dataPoints = [], loading }) {
  const defaultCenter = [20, 78]; // Center on India
  const defaultZoom = 3;

  return (
    <>
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
        </div>
      )}
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        style={{ width: '100%', height: '100%' }}
        zoomControl={true}
        attributionControl={true}
        minZoom={2}
        maxBounds={worldBounds}
        maxBoundsViscosity={1.0}
        worldCopyJump={false}
      >
        {/* Google Maps-style satellite + road hybrid tiles */}
        <TileLayer
          url="https://mt1.google.com/vt/lyrs=r&x={x}&y={y}&z={z}"
          attribution='&copy; Google Maps'
          maxZoom={20}
          subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
        />
        <FitBounds dataPoints={dataPoints} />
        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={60}
          spiderfyOnMaxZoom
          showCoverageOnHover={false}
        >
          {dataPoints.map((point) => (
            <Marker
              key={point._id}
              position={[point.latitude, point.longitude]}
              icon={MARKER_ICONS[point.source] || MARKER_ICONS.manual}
            >
              <Popup maxWidth={300} minWidth={240}>
                <MarkerPopup point={point} />
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </>
  );
}
