import { store } from '../data/store';
import type { MediaItem } from '../data/types';
import { embedUrl, youtubeThumb } from '../lib/media';
import { Img } from './Img';
import { Icon } from './Icon';

/** Miniatura de foto o video (archivo subido o enlace de YouTube/Vimeo). */
export function MediaThumb({ item, className = '' }: { item: Pick<MediaItem, 'kind' | 'url' | 'caption'>; className?: string }) {
  if (item.kind === 'video') {
    const thumb = youtubeThumb(item.url);
    return (
      <span className={`media-thumb is-video ${className}`}>
        {thumb ? (
          <Img src={thumb} alt={item.caption} />
        ) : embedUrl(item.url) ? (
          <span className="img-empty" />
        ) : (
          <video src={`${store.resolve(item.url)}#t=2`} preload="metadata" muted playsInline />
        )}
        <span className="play-badge"><Icon name="play" size={20} /></span>
      </span>
    );
  }
  return (
    <span className={`media-thumb ${className}`}>
      <Img src={item.url} alt={item.caption} />
    </span>
  );
}
