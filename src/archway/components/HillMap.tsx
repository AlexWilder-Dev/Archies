import { m as motion, useReducedMotion } from 'framer-motion'

/* A plain line map, not to scale: from Archway station a few minutes up
   Highgate Hill, north-west, to Archie's on the corner of Waterlow Road. */
export function HillMap() {
  // drawn at once for anyone who has asked for less motion
  const still = useReducedMotion()
  const walk = 'M450 372 C 404 340, 368 312, 328 280 C 300 258, 278 238, 258 218'
  return (
    <svg className="map" viewBox="0 0 600 460" role="img" aria-labelledby="hill-map-title hill-map-desc">
      <title id="hill-map-title">From Archway station to Archie’s</title>
      <desc id="hill-map-desc">Leave Archway station and walk a few minutes up Highgate Hill to Archie’s at number 36, on the corner of Waterlow Road.</desc>

      {/* Highgate Hill climbs away from the junction, drawn as two kerbs */}
      <g className="map__street">
        <path d="M540 430 C 420 352, 280 250, 130 120 L 40 40" />
        <path d="M500 450 C 386 372, 248 274, 106 146 L 16 66" />
        {/* the roads at the junction */}
        <path d="M600 360 C 540 380, 490 400, 460 450" />
        <path d="M600 404 C 560 414, 530 430, 514 460" />
      </g>
      <text className="map__label map__label--street" transform="translate(142 238) rotate(37.5)">
        Highgate Hill
      </text>

      {/* the station */}
      <circle className="map__station-ring" cx="468" cy="388" r="20" />
      <text x="468" y="436" textAnchor="middle" className="map__label">
        Archway
      </text>
      <text x="468" y="452" textAnchor="middle" className="map__label map__label--small">
        station
      </text>

      {/* the walk */}
      <motion.path
        className="map__walk"
        d={walk}
        initial={{ pathLength: still ? 1 : 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: '-15%' }}
        transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.2 }}
      />
      <text x="380" y="300" className="map__label map__label--small map__label--walk">
        a few minutes’ walk
      </text>

      {/* Archie's */}
      <circle className="map__pin-ring" cx="250" cy="212" r="15" />
      <circle className="map__pin" cx="250" cy="212" r="7" />
      <text x="274" y="160" className="map__label map__label--place">
        Archie’s
      </text>
      <text x="274" y="177" className="map__label map__label--small">
        36 Highgate Hill
      </text>
      <text x="274" y="192" className="map__label map__label--small">
        corner of Waterlow Road
      </text>

      <g className="map__north" transform="translate(560 50)">
        <path d="M0 -12 L5 4 L0 0 L-5 4Z" />
        <text x="0" y="20" textAnchor="middle" className="map__label map__label--small">
          N
        </text>
      </g>
      <text x="24" y="444" className="map__label map__label--small">
        Not to scale
      </text>
    </svg>
  )
}
