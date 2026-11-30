import { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';

interface KhuwaLocationMapProps {
  latitude: number;
  longitude: number;
  businessName: string;
  address: string;
  googleMapsUrl: string;
  heightClass?: string;
}

function KhuwaMarker({
  position,
  businessName,
  address,
  googleMapsUrl,
}: {
  position: { lat: number; lng: number };
  businessName: string;
  address: string;
  googleMapsUrl: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={businessName}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin background="#70452F" borderColor="#30221D" glyphColor="#FFFDF8" scale={1.15} />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#30221D] font-sans">
            <p className="font-display font-semibold text-sm text-[#30221D]">{businessName}</p>
            <p className="text-xs text-[#70452F] mt-0.5">{address}</p>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-[#70452F] hover:text-[#B9824C] underline"
            >
              Directions in Google Maps
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapStatusContent({
  position,
  businessName,
  address,
  googleMapsUrl,
  heightClass,
}: {
  position: { lat: number; lng: number };
  businessName: string;
  address: string;
  googleMapsUrl: string;
  heightClass: string;
}) {
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <MapFallbackCard
        latitude={position.lat}
        longitude={position.lng}
        businessName={businessName}
        address={address}
        googleMapsUrl={googleMapsUrl}
        heightClass={heightClass}
      />
    );
  }

  return (
    <div className={`w-full overflow-hidden rounded-[22px] border border-[#DCC6A4]/60 ${heightClass}`}>
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={position}
        defaultZoom={15}
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <KhuwaMarker
          position={position}
          businessName={businessName}
          address={address}
          googleMapsUrl={googleMapsUrl}
        />
      </GoogleMap>
    </div>
  );
}

function MapFallbackCard({
  latitude,
  longitude,
  businessName,
  address,
  googleMapsUrl,
  heightClass,
}: {
  latitude: number;
  longitude: number;
  businessName: string;
  address: string;
  googleMapsUrl: string;
  heightClass: string;
}) {
  return (
    <div
      className={`w-full rounded-[22px] border border-[#DCC6A4]/70 bg-gradient-to-br from-[#FFFDF8] via-[#F7F0E6] to-[#DCC6A4]/40 flex flex-col items-center justify-center p-8 text-center ${heightClass}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-[#70452F]/10 text-[#70452F] flex items-center justify-center mb-4">
        <MapPin className="w-6 h-6" />
      </div>
      <h3 className="font-display text-xl font-semibold text-[#30221D]">{businessName}</h3>
      <p className="text-sm text-[#70452F] mt-1">{address}</p>
      <p className="text-xs text-[#30221D]/65 mt-2 tabular-nums">
        Coordinates: {latitude.toFixed(6)}, {longitude.toFixed(6)}
      </p>
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
      >
        <Navigation className="w-4 h-4" />
        Open in Google Maps
      </a>
    </div>
  );
}

export function KhuwaLocationMap({
  latitude,
  longitude,
  businessName,
  address,
  googleMapsUrl,
  heightClass = 'h-[360px] lg:h-[420px]',
}: KhuwaLocationMapProps) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
  const position = { lat: latitude, lng: longitude };

  if (!apiKey) {
    return (
      <MapFallbackCard
        latitude={latitude}
        longitude={longitude}
        businessName={businessName}
        address={address}
        googleMapsUrl={googleMapsUrl}
        heightClass={heightClass}
      />
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker']}
      language="en"
      region="NP"
    >
      <MapStatusContent
        position={position}
        businessName={businessName}
        address={address}
        googleMapsUrl={googleMapsUrl}
        heightClass={heightClass}
      />
    </APIProvider>
  );
}
