'use client';

import { InteractiveMap } from '@/components/ui/InteractiveMap';

interface MapWrapperProps {
  lat: number;
  lng: number;
  zoom?: number;
  mapsUrl: string;
  clinicName: string;
  className?: string;
}

export function MapWrapper({ lat, lng, zoom = 16, mapsUrl, clinicName, className }: MapWrapperProps) {
  return (
    <InteractiveMap
      lat={lat}
      lng={lng}
      zoom={zoom}
      mapsUrl={mapsUrl}
      clinicName={clinicName}
      className={className}
    />
  );
}