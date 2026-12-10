import { AnimatePresence, m, type Transition } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

/*
 * Easter egg: the black Scottish terrier from the Archway photos hides
 * below the bottom edge of the Archie's sign on the main page, until
 * somebody taps the sign five times in a second. The dog stands in for
 * the I, says woof, and goes back down.
 */

// black fur, a lighter grey for the brows and the shine, and the darkest black
const FUR = '#24232a'
const DEEP = '#141317'
const SHEEN = '#46454d'
const INK = '#0b0b0d'
const fur = (w: number) => ({ fill: FUR, stroke: FUR, strokeWidth: w, strokeLinejoin: 'round' as const })

const snap: Transition = { type: 'spring', stiffness: 520, damping: 46, mass: 1 }

/** Five taps inside a second, and someone pops up to say hello. */
export function useKnock(times = 5, within = 1000, stay = 5000) {
  const taps = useRef<number[]>([])
  const [up, setUp] = useState(false)
  useEffect(() => {
    if (!up) return
    const t = window.setTimeout(() => setUp(false), stay)
    return () => window.clearTimeout(t)
  }, [up, stay])
  const knock = () => {
    const now = performance.now()
    taps.current = [...taps.current.filter((t) => now - t < within), now]
    if (taps.current.length >= times) {
      taps.current = []
      setUp(true)
    }
  }
  return { up, knock }
}

export function Scottie({ up }: { up: boolean }) {
  return (
    <span className="scottie" aria-hidden="true">
      <m.span className="scottie__pop" initial={false} animate={{ y: up ? '0%' : '105%' }} transition={snap}>
        <svg viewBox="0 0 160 150" className={up ? 'is-up' : ''}>
          <path
            d="M80 106 L42 106 L32 113 L35 119 L27 126 L31 132 L25 140 L28 150 L132 150 L135 140 L129 132 L133 126 L125 119 L128 113 L118 106 Z"
            fill={DEEP}
            stroke={DEEP}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* tall pointed ears, wispy at the edges */}
          <g className="scottie__ear scottie__ear--l">
            <path d="M52 56 L46 49 L49 46 L44 38 L48 35 L45 26 L49 24 L48 15 L51 13 L54 2 L62 16 L68 27 L75 42 Z" {...fur(2.5)} />
            <path d="M56 45 L55 20 L61 30 L67 41 Z" fill="#4a3c44" />
          </g>
          <g className="scottie__ear scottie__ear--r">
            <path d="M108 56 L114 49 L111 46 L116 38 L112 35 L115 26 L111 24 L112 15 L109 13 L106 2 L98 16 L92 27 L85 42 Z" {...fur(2.5)} />
            <path d="M104 45 L105 20 L99 30 L93 41 Z" fill="#4a3c44" />
          </g>
          {/* the head, shaggy at the cheeks and down into the beard */}
          <path
            d="M80 34 L68 35 L58 40 L51 48 L48 57 L43 61 L47 65 L41 71 L46 74 L40 81 L46 84 L41 91 L47 94 L43 102 L50 104 L45 112 L53 113 L49 122 L57 120 L55 130 L63 126 L63 136 L70 130 L72 140 L80 133 L88 140 L90 130 L97 136 L97 126 L105 130 L103 120 L111 122 L107 113 L115 112 L110 104 L117 102 L113 94 L119 91 L114 84 L120 81 L114 74 L119 71 L113 65 L117 61 L112 57 L109 48 L102 40 L92 35 Z"
            {...fur(3)}
          />
          <path
            d="M70 40 l-2 6 M77 38 l-1 6 M83 38 l1 6 M90 40 l2 6 M49 84 l5 2 M111 84 l-5 2 M61 112 l-2 9 M68 117 l-1 9 M92 117 l1 9 M99 112 l2 9"
            stroke={SHEEN}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="80" cy="96" rx="15" ry="13" fill="#2b2a30" />
          <g className="scottie__eye">
            <ellipse cx="64" cy="78" rx="5" ry="5.2" fill={INK} />
            <circle cx="65.6" cy="76.4" r="1.6" fill="#fff" />
          </g>
          <g className="scottie__eye">
            <ellipse cx="96" cy="78" rx="5" ry="5.2" fill={INK} />
            <circle cx="97.6" cy="76.4" r="1.6" fill="#fff" />
          </g>
          {/* the big eyebrows */}
          <g fill={SHEEN} stroke={SHEEN} strokeWidth="1.5" strokeLinejoin="round">
            <path d="M77 71 L76 61 L72 65 L70 55 L66 62 L62 52 L59 61 L54 54 L53 63 L46 60 L50 69 L61 73 Z" />
            <path d="M83 71 L84 61 L88 65 L90 55 L94 62 L98 52 L101 61 L106 54 L107 63 L114 60 L110 69 L99 73 Z" />
          </g>
          <path d="M70 88 Q80 83 90 88 Q89 97 80 99 Q71 97 70 88 Z" fill={INK} />
          <ellipse cx="76" cy="88.5" rx="3" ry="1.5" fill="#fff" opacity=".45" />
          <path d="M75 104 Q80 102 85 104 Q87 115 80 118 Q73 115 75 104 Z" fill="#ec7f95" />
          <path d="M80 105 V112" stroke="#c95d74" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M68 103 Q74 107 80 104 Q86 107 92 103" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
          <g {...fur(2)}>
            <ellipse cx="46" cy="141" rx="15" ry="9" />
            <ellipse cx="114" cy="141" rx="15" ry="9" />
          </g>
          <path
            d="M40 138 v5 M46 137 v6 M52 138 v5 M108 138 v5 M114 137 v6 M120 138 v5"
            stroke={SHEEN}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </m.span>
    </span>
  )
}

/** The "woof!" */
export function ScottieWoof({ up }: { up: boolean }) {
  return (
    <AnimatePresence>
      {up && (
        <m.span
          className="scottie__woof"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.6, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0, transition: { ...snap, delay: 0.35 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        >
          woof!
        </m.span>
      )}
    </AnimatePresence>
  )
}
