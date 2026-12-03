import type { CSSProperties } from 'react'
import { ALT, media, sources, src, srcSet, type PhotoName } from './media'

interface Props {
  name: PhotoName
  sizes?: string
  className?: string
  shape?: 'arch' | 'round' | 'none'
  eager?: boolean
  /** fetched first (defaults to eager); for the one photo that fills the first screen */
  priority?: boolean
  alt?: string
  position?: string
  style?: CSSProperties
}

export function Photo({ name, sizes = '(max-width: 760px) 100vw, 50vw', className = '', shape = 'round', eager, priority = eager, alt, position, style }: Props) {
  const m = media[name]
  return (
    <div className={`photo ${shape !== 'none' ? `photo--${shape}` : ''} ${className}`} style={{ '--tone': m.tone, ...style } as CSSProperties}>
      {/* AVIF where the browser shows it, WebP otherwise; phones get no larger than the 960 size */}
      <picture>
        {sources(name).map((s) => (
          <source key={s.type + (s.media ?? '')} type={s.type} media={s.media} srcSet={s.srcSet} sizes={sizes} />
        ))}
        <img
          src={src(name, 1440)}
          srcSet={srcSet(name)}
          sizes={sizes}
          width={m.w}
          height={m.h}
          alt={alt ?? ALT[name]}
          loading={eager ? 'eager' : 'lazy'}
          // the photo that fills the first screen is fetched before anything else
          {...(priority ? { fetchpriority: 'high' } : {})}
          // and painted with the page rather than after it
          decoding={priority ? 'auto' : 'async'}
          style={position ? { objectPosition: position } : undefined}
        />
      </picture>
    </div>
  )
}
