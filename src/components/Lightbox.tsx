import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { store } from '../data/store';
import type { MediaItem } from '../data/types';
import { embedUrl } from '../lib/media';
import { EASE } from '../lib/motion';
import { Icon } from './Icon';
import { MediaThumb } from './MediaThumb';

type Item = Pick<MediaItem, 'kind' | 'url' | 'caption'>;

/**
 * Vista ampliada de fotos y videos: transición direccional entre elementos,
 * tira de miniaturas, teclado (← → Esc) y deslizamiento en celulares.
 * Ábrela dentro de <AnimatePresence> para que también se anime al cerrar.
 */
export function Lightbox({ items, index, onClose, onIndex }: { items: Item[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const item = items[index];
  const [dir, setDir] = useState(0);
  const touch = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const go = useCallback(
    (d: number) => {
      setDir(d);
      onIndex((index + d + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );
  const jump = (i: number) => {
    setDir(i > index ? 1 : -1);
    onIndex(i);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  useEffect(() => {
    strip.current?.querySelector('.is-active')?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [index]);

  if (!item) return null;
  const embed = item.kind === 'video' ? embedUrl(item.url) : null;

  return createPortal(
    <motion.div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Galería"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="lb-top">
        <span className="lb-count">{String(index + 1).padStart(2, '0')} <i /> {String(items.length).padStart(2, '0')}</span>
        <button className="lb-close" onClick={onClose} aria-label="Cerrar"><Icon name="close" size={24} stroke={1.2} /></button>
      </div>
      {items.length > 1 && (
        <>
          <button className="lb-nav lb-prev" onClick={() => go(-1)} aria-label="Anterior"><Icon name="chevronLeft" size={28} stroke={1} /></button>
          <button className="lb-nav lb-next" onClick={() => go(1)} aria-label="Siguiente"><Icon name="chevronRight" size={28} stroke={1} /></button>
        </>
      )}
      <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.figure
            key={index}
            className="lb-figure"
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 80, scale: 0.98 }),
              center: { opacity: 1, x: 0, scale: 1 },
              exit: (d: number) => ({ opacity: 0, x: d * -80, scale: 0.98 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.7, ease: EASE }}
          >
            {item.kind === 'image' && <img src={store.resolve(item.url)} alt={item.caption} />}
            {item.kind === 'video' && embed && <iframe src={embed} title={item.caption || 'Video'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
            {item.kind === 'video' && !embed && <video src={store.resolve(item.url)} controls autoPlay playsInline />}
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </motion.figure>
        </AnimatePresence>
      </div>
      {items.length > 1 && (
        <div className="lb-strip" ref={strip}>
          {items.map((it, i) => (
            <button key={i} className={`lb-thumb ${i === index ? 'is-active' : ''}`} onClick={() => jump(i)} aria-label={`Ver elemento ${i + 1}`}>
              <MediaThumb item={it} />
            </button>
          ))}
        </div>
      )}
    </motion.div>,
    document.body,
  );
}
