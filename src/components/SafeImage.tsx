import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F0E6] via-[#EFE3D0] to-[#DCC6A4]/55 text-[#70452F] p-6 text-center ${className}`}
      >
        <img
          src="/assets/khuwa/logo-khuwa.png"
          alt=""
          aria-hidden="true"
          className="w-14 h-14 object-contain opacity-90 mb-2.5 drop-shadow-sm"
        />
        <span className="font-display text-sm font-semibold text-[#30221D] max-w-[20ch] line-clamp-2">
          {fallbackLabel || alt}
        </span>
        <span className="mt-1 text-[11px] font-medium text-[#70452F]/80">
          Photo coming soon
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
