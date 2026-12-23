import { useState, type ImgHTMLAttributes } from 'react';
import { store } from '../data/store';

/** Imagen con carga diferida y aparición suave. */
export function Img({ src, className = '', alt = '', ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [loaded, setLoaded] = useState(false);
  const real = store.resolve(src);
  if (!real) return <span className={`img-empty ${className}`} aria-hidden="true" />;
  return (
    <img
      src={real}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={`img-fade ${loaded ? 'is-loaded' : ''} ${className}`}
      {...rest}
    />
  );
}
