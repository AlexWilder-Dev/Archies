import { m as motion } from 'framer-motion'

/* One of the yellow planters that hang over the dining room, trailing
   leaves. It sways a little, the way they do when the door opens. */

const LEAF = 'M0 0 C 5 -6, 13 -6, 15 0 C 13 6, 5 6, 0 0 Z'

interface Vine {
  d: string
  leaves: [number, number, number, number][] // x, y, angle, scale
}

const VINES: Vine[] = [
  {
    d: 'M70 150 C 60 200, 74 250, 58 300 C 46 340, 60 380, 52 420',
    leaves: [
      [66, 176, 120, 1],
      [70, 214, 40, 1.1],
      [64, 252, 150, 1],
      [58, 290, 30, 1.15],
      [52, 330, 140, 1],
      [56, 366, 40, 1],
      [53, 404, 130, 0.9],
    ],
  },
  {
    d: 'M96 152 C 104 210, 92 260, 104 320 C 112 360, 100 400, 108 470',
    leaves: [
      [100, 182, 50, 1],
      [97, 222, 150, 1.1],
      [97, 262, 30, 1],
      [104, 304, 140, 1.15],
      [108, 344, 40, 1],
      [102, 386, 150, 1],
      [104, 426, 40, 0.95],
      [107, 458, 130, 0.85],
    ],
  },
  {
    d: 'M122 150 C 136 190, 128 230, 140 270 C 150 300, 142 330, 148 360',
    leaves: [
      [128, 172, 40, 1],
      [133, 206, 140, 1.05],
      [134, 240, 30, 1],
      [140, 276, 140, 1],
      [145, 312, 40, 0.95],
      [146, 346, 130, 0.85],
    ],
  },
  {
    d: 'M84 154 C 80 190, 88 220, 82 250',
    leaves: [
      [82, 180, 160, 0.9],
      [86, 210, 20, 0.9],
      [83, 240, 150, 0.85],
    ],
  },
]

const GREENS = ['#3f6b38', '#5b8a45', '#2f5530', '#76a052']

export function HangingPlant({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.svg
      className={`plant ${className}`}
      viewBox="0 0 200 480"
      aria-hidden="true"
      focusable="false"
      style={{ originX: '50%', originY: '0%' }}
      // one slow swing as the plant comes into view, then still
      initial={{ rotate: -2 }}
      whileInView={{ rotate: [-2, 1.6, -0.6, -2] }}
      viewport={{ once: true }}
      transition={{ duration: 4.8, ease: 'easeInOut', delay }}
    >
      {/* the strings */}
      <path d="M100 0 L56 112 M100 0 L144 112 M100 0 L100 112" stroke="#6b6254" strokeWidth="1.2" fill="none" />
      {/* the vines, behind the pot's lip */}
      {VINES.map((v, i) => (
        <g key={i}>
          <path d={v.d} stroke="#3c5f33" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          {v.leaves.map(([x, y, a, s], k) => (
            <path key={k} d={LEAF} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} fill={GREENS[(i + k) % GREENS.length]} />
          ))}
        </g>
      ))}
      {/* the yellow pot */}
      <path d="M48 112 H152 L142 160 C 140 166, 136 168, 130 168 H70 C 64 168, 60 166, 58 160 Z" fill="var(--aw-yellow, #edb62a)" />
      <path d="M44 106 H156 V116 H44 Z" fill="#d79f1d" />
      <path d="M62 124 C 64 140, 66 150, 70 160" stroke="rgba(255,255,255,0.35)" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* leaves spilling over the rim */}
      {[
        [60, 108, 200, 1.1],
        [82, 102, 250, 1.2],
        [108, 100, 290, 1.2],
        [132, 104, 320, 1.1],
        [146, 112, 350, 1],
        [72, 112, 160, 1],
      ].map(([x, y, a, s], k) => (
        <path key={k} d={LEAF} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} fill={GREENS[k % GREENS.length]} />
      ))}
    </motion.svg>
  )
}
