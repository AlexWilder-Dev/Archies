import type { CSSProperties } from 'react'
import { ALT, fillSizes, media, sources, src, srcSet, type PhotoName } from './media'
import { uploadAlt } from './spots'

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
  /** offer the 360px file too; only for a photo shown small, with `sizes` that allows for any cropping */
  small?: boolean
  /** an upright crop of the same photo, shown instead on tall screens */
  tall?: PhotoName
  /** it's cropped to fill the screen, so it's shown wider than the screen where the screen is narrower than the photo (sets `sizes`) */
  fill?: boolean
}

export function Photo({ name, sizes = '(max-width: 760px) 100vw, 50vw', className = '', shape = 'round', eager, priority = eager, alt, position, style, small, tall, fill }: Props) {
  const m = media[name]
  const min = small ? 360 : 720
  if (fill) sizes = fillSizes(name)
  return (
    <div className={`photo ${shape !== 'none' ? `photo--${shape}` : ''} ${className}`} style={{ '--tone': m.tone, ...style } as CSSProperties}>
      {/* AVIF where the browser shows it, WebP otherwise; phones get no larger than the 960 size */}
      <picture>
        {[...(tall ? sources(tall, min, { tall: true, fill }) : []), ...sources(name, min, { fill })].map((s) => (
          <source key={s.type + (s.media ?? '')} type={s.type} media={s.media} srcSet={s.srcSet} sizes={s.sizes ?? sizes} />
        ))}
        <img
          src={src(name, 1440)}
          srcSet={srcSet(name, 'webp', Infinity, min)}
          sizes={sizes}
          width={m.w}
          height={m.h}
          alt={alt ?? (ALT as Record<string, string>)[name] ?? uploadAlt(name) ?? ''}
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
