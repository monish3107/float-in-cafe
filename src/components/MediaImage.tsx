import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { isMediaRef, resolveMediaUrl } from '../lib/firebase.ts';

type MediaImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src?: string;
};

/**
 * Drop-in <img> component that renders normal URLs immediately and resolves
 * `media://<id>` pointers uploaded through the Admin panel from Firestore + cache.
 */
export function MediaImage({ src, className = '', alt = '', ...rest }: MediaImageProps) {
  const needsResolve = isMediaRef(src);
  const [resolved, setResolved] = useState<string | null>(needsResolve ? null : src || null);

  useEffect(() => {
    if (!src) {
      setResolved(null);
      return;
    }
    if (!isMediaRef(src)) {
      setResolved(src);
      return;
    }
    let active = true;
    resolveMediaUrl(src).then((url) => {
      if (active) setResolved(url);
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!resolved) {
    return (
      <div
        aria-label={alt || 'Loading image'}
        className={`bg-[#0B2044] animate-pulse ${className}`}
      />
    );
  }

  return <img src={resolved} alt={alt} className={className} {...rest} />;
}
