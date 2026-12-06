'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapProps {
  lat: number;
  lng: number;
  zoom?: number;
  mapsUrl: string;
  clinicName: string;
  className?: string;
}

export function Map({ lat, lng, zoom = 16, mapsUrl, clinicName, className }: MapProps) {
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (mapRef.current) {
      // Force map to invalidate size after render
      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 0);
    }
  }, []);

  return (
    <div className={className} style={{ height: '100%', width: '100%' }}>
      <MapContainer
        ref={mapRef}
        center={[lat, lng]}
        zoom={zoom}
        scrollWheelZoom={false}
        zoomControl={true}
        attributionControl={true}
        className="leaflet-container"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />
        <Marker position={[lat, lng]}>
          <Popup>
            <div className="text-center p-2">
              <p className="font-semibold text-forest">{clinicName}</p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline block mt-1"
              >
                Haritada aç
              </a>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}