'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import 'leaflet/dist/leaflet.css';
import { clinic } from '@/lib/clinic';

/**
 * Premium interactive map using Leaflet + OpenStreetMap (free, no API key)
 * Loads dynamically to avoid SSR issues
 */
export function InteractiveMap({
  lat,
  lng,
  zoom = 16,
  mapsUrl,
  clinicName,
  className,
}: {
  lat: number;
  lng: number;
  zoom?: number;
  mapsUrl: string;
  clinicName: string;
  className?: string;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const initMap = async () => {
      try {
        // Dynamic import to avoid SSR issues
        const L = await import('leaflet');

        // Fix default marker icon paths
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });

        const map = L.map(mapRef.current!, {
          center: [lat, lng],
          zoom,
          zoomControl: true,
          scrollWheelZoom: false, // Prevent scroll hijacking
          dragging: true,
          touchZoom: true,
          doubleClickZoom: true,
          boxZoom: false,
          keyboard: true,
          attributionControl: true,
        });

        // Add OpenStreetMap tile layer with premium styling
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 19,
          subdomains: 'abcd',
        }).addTo(map);

        // Custom marker with brand colors
        const customIcon = L.divIcon({
          className: 'custom-clinic-marker',
          html: `
            <div class="marker-wrapper">
              <div class="marker-pulse"></div>
              <div class="marker-pulse marker-pulse-2"></div>
              <div class="marker-core">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
            </div>
          `,
          iconSize: [40, 40],
          iconAnchor: [20, 40],
          popupAnchor: [0, -40],
        });

        const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);

        // Custom popup
        const popupContent = `
          <div class="leaflet-custom-popup">
            <div class="popup-header">
              <div class="popup-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <div class="popup-title">${clinicName}</div>
            </div>
            <div class="popup-address">${clinic.location.full}</div>
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="popup-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
              Haritada Aç
            </a>
          </div>
        `;

        marker.bindPopup(popupContent, {
          className: 'clinic-popup',
          closeButton: false,
          autoClose: false,
          closeOnClick: false,
        });

        // Open popup by default
        marker.openPopup();

        mapInstanceRef.current = map;
        setMapLoaded(true);

        // Handle resize
        const handleResize = () => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        };
        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
          if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
          }
        };
      } catch (error) {
        console.error('Map initialization error:', error);
        setMapError(true);
      }
    };

    initMap();
  }, [lat, lng, zoom, mapsUrl, clinicName]);

  // Loading/Error state
  if (!mapLoaded && !mapError) {
    return (
      <div className={cn('relative aspect-video lg:aspect-[16/9] bg-sage-dark/30 flex items-center justify-center', className)}>
        <div className="text-center p-8">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-champagne/60 animate-pulse" aria-hidden="true" />
          <p className="text-ivory/80 font-medium">Harita yükleniyor...</p>
          <p className="text-muted text-sm mt-1">{clinicName}</p>
        </div>
      </div>
    );
  }

  if (mapError) {
    return (
      <div className={cn('relative aspect-video lg:aspect-[16/9] bg-sage-dark/30 flex items-center justify-center', className)}>
        <div className="text-center p-8">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-champagne/60" aria-hidden="true" />
          <p className="text-ivory/80 font-medium">Harita yüklenemedi</p>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-champagne text-deep-forest font-semibold rounded-xl hover:bg-champagne-light transition-colors"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Google Haritalar'da Aç
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      <div
        ref={mapRef}
        className="aspect-video lg:aspect-[16/9] w-full"
        style={{ zIndex: 1 }}
      />
      <style jsx>{`
        .custom-clinic-marker {
          background: transparent !important;
          border: none !important;
        }
        .marker-wrapper {
          position: relative;
          width: 40px;
          height: 40px;
        }
        .marker-pulse {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #C5A77D;
          opacity: 0.3;
          animation: pulse-ring 2s ease-out infinite;
        }
        .marker-pulse-2 {
          animation-delay: 1s;
        }
        .marker-core {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #142E27;
          border: 3px solid #C5A77D;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 2;
          box-shadow: 0 4px 12px rgba(20, 46, 39, 0.4);
        }
        .marker-core svg {
          color: #C5A77D;
        }
        @keyframes pulse-ring {
          0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0.4; }
          100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
        }
        .leaflet-custom-popup {
          padding: 0;
          font-family: var(--font-body), system-ui, sans-serif;
          min-width: 200px;
        }
        .clinic-popup .leaflet-popup-content-wrapper {
          background: #142E27;
          border-radius: 16px;
          box-shadow: 0 12px 28px -4px rgba(20, 46, 39, 0.4), 0 4px 12px -4px rgba(20, 46, 39, 0.2);
          border: 1px solid rgba(197, 167, 125, 0.2);
          padding: 0;
        }
        .clinic-popup .leaflet-popup-content {
          margin: 0;
          padding: 16px;
          color: #F5F2EB;
          width: auto !important;
        }
        .clinic-popup .leaflet-popup-tip {
          background: #142E27;
          border: 1px solid rgba(197, 167, 125, 0.2);
        }
        .popup-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }
        .popup-icon {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: rgba(197, 167, 125, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #C5A77D;
        }
        .popup-title {
          font-family: var(--font-display), Georgia, serif;
          font-weight: 600;
          font-size: 1rem;
          color: #F5F2EB;
        }
        .popup-address {
          font-size: 0.8rem;
          color: #E8F0E9;
          margin-bottom: 12px;
          line-height: 1.4;
        }
        .popup-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #142E27;
          background: #C5A77D;
          padding: 8px 12px;
          border-radius: 10px;
          transition: all 0.2s ease;
        }
        .popup-link:hover {
          background: #D4BA96;
          color: #142E27;
        }
      `}</style>
    </div>
  );
}