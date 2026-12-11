'use client';

import Image from 'next/image';
import { MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { clinic } from '@/lib/clinic';

interface StaticMapProps {
  lat: number;
  lng: number;
  zoom?: number;
  mapsUrl: string;
  clinicName: string;
  className?: string;
  /** Optional custom static map image */
  imageUrl?: string;
}

/**
 * Premium static map component - uses a high-quality map image
 * with a link to Google Maps for full interaction.
 * No external API keys needed, fast loading, premium appearance.
 */
export function StaticMap({
  lat,
  lng,
  zoom = 16,
  mapsUrl,
  clinicName,
  className,
  imageUrl,
}: StaticMapProps) {
  // Use a high-quality static map image (can be replaced with actual location image)
  // For now, using a placeholder that will be replaced with actual clinic location image
  const mapImageUrl = imageUrl || `/images/clinic-map-placeholder.svg`;

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {/* Static map image */}
      <div className="absolute inset-0 bg-sage-dark/50" aria-hidden="true" />
      <Image
        src={mapImageUrl}
        alt={`${clinicName} konumu haritası`}
        fill
        className="object-cover opacity-90 transition-opacity duration-500 hover:opacity-100"
        sizes="(max-width: 1024px) 100vw, 50vw"
        onError={(e) => {
          // Fallback to a generated map pattern if image fails
          e.currentTarget.style.display = 'none';
          e.currentTarget.nextElementSibling?.classList.remove('hidden');
        }}
      />

      {/* Fallback map pattern if image fails */}
      <div className="absolute inset-0 hidden bg-gradient-to-br from-sage-dark/30 to-forest/30 flex items-center justify-center">
        <div className="text-center p-8">
          <MapPin className="h-12 w-12 mx-auto mb-4 text-champagne/60" aria-hidden="true" />
          <p className="text-ivory/80 font-medium">Harita yükleniyor...</p>
          <p className="text-muted text-sm mt-1">{clinicName}</p>
        </div>
      </div>

      {/* Overlay with clinic name and link */}
      <div className="relative z-10 absolute inset-0 flex items-end p-6">
        <div className="w-full max-w-md mx-auto">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-5 shadow-strong border border-white/20">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary" aria-hidden="true">
                  <MapPin className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-semibold text-forest">{clinicName}</p>
                  <p className="text-sm text-muted">{clinic.location.full}</p>
                </div>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-champagne text-deep-forest font-semibold rounded-xl hover:bg-champagne-light transition-colors min-h-[44px] whitespace-nowrap flex-shrink-0"
                aria-label={`${clinicName} konumunu Google Haritalar'da aç`}
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Haritada Aç
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Corner link */}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-4 right-4 z-10 inline-flex items-center gap-1.5 px-3 py-2 bg-white/95 backdrop-blur-sm text-sm font-semibold uppercase tracking-[0.12em] text-forest hover:text-champagne transition-colors rounded-xl shadow-soft border border-white/30"
        aria-label="Google Haritalar'da tam ekran görüntüle"
      >
        <MapPin className="h-4 w-4" aria-hidden="true" />
        Haritada Aç
      </a>
    </div>
  );
}