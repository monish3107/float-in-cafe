import type { SVGProps } from 'react';

export function LifeRingIcon({ className = 'w-6 h-6', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="5.5" />
      <circle cx="24" cy="24" r="9.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.45" />
      {/* 4 red/accent buoy bands */}
      <path d="M20.5 6.3A18 18 0 0 1 27.5 6.3L26.2 14.5A9.5 9.5 0 0 0 21.8 14.5Z" fill="#DC2626" />
      <path d="M20.5 41.7A18 18 0 0 0 27.5 41.7L26.2 33.5A9.5 9.5 0 0 1 21.8 33.5Z" fill="#DC2626" />
      <path d="M6.3 20.5A18 18 0 0 0 6.3 27.5L14.5 26.2A9.5 9.5 0 0 1 14.5 21.8Z" fill="#DC2626" />
      <path d="M41.7 20.5A18 18 0 0 1 41.7 27.5L33.5 26.2A9.5 9.5 0 0 0 33.5 21.8Z" fill="#DC2626" />
    </svg>
  );
}

export function DropletIcon({ className = 'w-5 h-5', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M12 2.8C12 2.8 5.2 10.6 5.2 15.1C5.2 18.85 8.24 21.8 12 21.8C15.76 21.8 18.8 18.85 18.8 15.1C18.8 10.6 12 2.8 12 2.8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.1 15.6C9.3 17.3 10.5 18.5 12.1 18.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}

export function WaveMarkIcon({ className = 'w-6 h-3', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 12" fill="none" className={className} aria-hidden="true" {...props}>
      <path
        d="M1 6C6 1 12 1 17 6C22 11 28 11 33 6C38 1 43 1 47 6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FloatRingGraphic({ className = 'w-5 h-5', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="14" cy="14" r="9.5" stroke="currentColor" strokeWidth="4" />
      <path
        d="M14 4.5V8.5M14 19.5V23.5M4.5 14H8.5M19.5 14H23.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeOpacity="0.6"
      />
    </svg>
  );
}

export function WaveDivider({
  fill = '#0A1E3F',
  flip = false,
  className = '',
}: {
  fill?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 72"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 md:h-[72px] block"
      >
        <path
          d="M0 32C160 68 320 6 480 28C640 50 800 72 960 36C1120 0 1280 20 1440 42V72H0V32Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

export function MenuCardPlaceholder({
  categoryName,
  className = '',
}: {
  categoryName: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0E2750] via-[#0A1E3F] to-[#06152D] pool-tiles ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(56,189,248,0.16),transparent_60%),radial-gradient(circle_at_75%_80%,rgba(249,115,22,0.12),transparent_60%)]" />
      <LifeRingIcon className="relative w-11 h-11 text-white/90 drop-shadow-[0_4px_14px_rgba(56,189,248,0.28)]" />
      <span className="relative mt-2.5 text-[11px] font-medium tracking-wider uppercase text-sky-200/75 text-center px-3 line-clamp-1">
        {categoryName}
      </span>
    </div>
  );
}

export function VegIndicator({
  isVeg = true,
  className = 'w-3.5 h-3.5',
}: {
  isVeg?: boolean;
  className?: string;
}) {
  const stroke = isVeg ? '#22C55E' : '#EF4444';
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={`shrink-0 ${className}`}
      role="img"
      aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    >
      <rect x="1.25" y="1.25" width="13.5" height="13.5" rx="2.5" stroke={stroke} strokeWidth="1.5" />
      <circle cx="8" cy="8" r="3.6" fill={stroke} />
    </svg>
  );
}

export function SpiceIndicator({ level }: { level?: 'none' | 'mild' | 'medium' | 'hot' }) {
  if (!level || level === 'none') return null;
  const meta = {
    mild: { label: 'Mild', color: 'text-amber-300', flames: 1 },
    medium: { label: 'Medium', color: 'text-orange-400', flames: 2 },
    hot: { label: 'Spicy', color: 'text-rose-400', flames: 3 },
  }[level];

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${meta.color}`}
      aria-label={`Spice level: ${meta.label}`}
    >
      {Array.from({ length: meta.flames }).map((_, i) => (
        <svg key={i} viewBox="0 0 14 14" fill="currentColor" className="w-3 h-3" aria-hidden="true">
          <path d="M7.6 1.2C7.4 3.4 5.4 4.5 4.6 6.2C3.9 7.6 4.2 9.4 5.3 10.6C4.9 9.7 5.2 8.6 6.1 8C5.9 9.4 6.8 10.3 7 11.4C7.2 12.1 6.9 12.8 6.9 12.8C9.6 12.1 11.2 9.6 10.6 6.8C10.2 4.8 8.8 2.8 7.6 1.2Z" />
        </svg>
      ))}
      <span className="ml-0.5">{meta.label}</span>
    </span>
  );
}

