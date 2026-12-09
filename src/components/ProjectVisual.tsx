import type { ProjectVisual as V } from '../data/content'

/** Decorative, generated preview art for project cards (no real screenshots yet). */
export function ProjectVisual({ kind }: { kind: V }) {
  return (
    <svg aria-hidden viewBox="0 0 400 240" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`pv-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7553B8" stopOpacity=".55" />
          <stop offset=".6" stopColor="#191327" />
          <stop offset="1" stopColor="#D98EAF" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id="pv-line" x1="0" x2="1">
          <stop offset="0" stopColor="#F5B8D0" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
        <pattern id="pv-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#C7B6F2" strokeOpacity=".07" />
        </pattern>
      </defs>
      <rect width="400" height="240" fill={`url(#pv-${kind})`} />
      <rect width="400" height="240" fill="url(#pv-grid)" />
      {kind === 'agv' && <AGVArt />}
      {kind === 'dashboard' && <DashArt />}
      {kind === 'mobile' && <MobileArt />}
      {kind === 'iot' && <IoTArt />}
      {kind === 'web' && <WebArt />}
    </svg>
  )
}

function AGVArt() {
  const d = 'M110,70 H290 A40,40 0 0 1 330,110 V130 A40,40 0 0 1 290,170 H110 A40,40 0 0 1 70,130 V110 A40,40 0 0 1 110,70 Z'
  return (
    <g>
      <path d={d} fill="none" stroke="url(#pv-line)" strokeWidth="2.5" />
      <path d={d} fill="none" stroke="#F5B8D0" strokeOpacity=".25" strokeWidth="10" />
      {[
        [110, 70],
        [330, 120],
        [200, 170],
        [70, 120],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="9" fill="none" stroke="#C7B6F2" strokeOpacity=".7" />
          <circle cx={x} cy={y} r="3" fill="#C7B6F2" />
        </g>
      ))}
      <g>
        <rect x="-14" y="-10" width="28" height="20" rx="5" fill="#2a2140" stroke="#F5B8D0" strokeWidth="1.5" />
        <circle r="4" fill="#A78BFA" />
        <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path={d} />
      </g>
      <text x="200" y="125" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="26" fill="#FFF9FC" fillOpacity=".85">
        AGV
      </text>
    </g>
  )
}

function DashArt() {
  const bars = [52, 70, 44, 88, 64, 96, 76]
  return (
    <g>
      <rect x="40" y="36" width="150" height="70" rx="12" fill="#FFF9FC" fillOpacity=".05" stroke="#FFF9FC" strokeOpacity=".1" />
      <rect x="210" y="36" width="150" height="70" rx="12" fill="#FFF9FC" fillOpacity=".05" stroke="#FFF9FC" strokeOpacity=".1" />
      <text x="56" y="62" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="#C7B6F2">KPI</text>
      <text x="226" y="62" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="#C7B6F2">QoS</text>
      <path d="M56,92 C80,80 100,88 120,74 S160,70 176,60" fill="none" stroke="url(#pv-line)" strokeWidth="2.5">
        <animate attributeName="stroke-dasharray" from="0 300" to="300 0" dur="2.5s" fill="freeze" />
      </path>
      <circle cx="285" cy="80" r="18" fill="none" stroke="#FFF9FC" strokeOpacity=".1" strokeWidth="6" />
      <circle cx="285" cy="80" r="18" fill="none" stroke="#F5B8D0" strokeWidth="6" strokeDasharray="80 113" transform="rotate(-90 285 80)" strokeLinecap="round" />
      {bars.map((h, i) => (
        <rect key={i} x={48 + i * 46} y={206 - h} width="26" height={h} rx="4" fill={i === 5 ? '#F5B8D0' : '#A78BFA'} fillOpacity={i === 5 ? 0.95 : 0.45}>
          <animate attributeName="height" from="0" to={h} dur="1.2s" begin={`${i * 0.08}s`} fill="freeze" />
          <animate attributeName="y" from="206" to={206 - h} dur="1.2s" begin={`${i * 0.08}s`} fill="freeze" />
        </rect>
      ))}
    </g>
  )
}

function MobileArt() {
  return (
    <g>
      <rect x="150" y="22" width="100" height="196" rx="18" fill="#100C1C" stroke="url(#pv-line)" strokeWidth="2" />
      <rect x="185" y="30" width="30" height="5" rx="2.5" fill="#FFF9FC" fillOpacity=".2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x="162" y={50 + i * 32} width="76" height="24" rx="7" fill="#FFF9FC" fillOpacity={i === 1 ? 0.14 : 0.05} />
          <circle cx="174" cy={62 + i * 32} r="5" fill={['#F5B8D0', '#A78BFA', '#C7B6F2', '#D98EAF', '#7553B8'][i]} />
          <rect x="184" y={58 + i * 32} width={30 + ((i * 13) % 20)} height="3.5" rx="1.75" fill="#FFF9FC" fillOpacity=".5" />
          <rect x="184" y={65 + i * 32} width="22" height="3" rx="1.5" fill="#FFF9FC" fillOpacity=".2" />
        </g>
      ))}
      <circle cx="80" cy="80" r="22" fill="#F5B8D0" fillOpacity=".12" />
      <path d="M70,80 h20 M80,70 v20" stroke="#F5B8D0" strokeWidth="2" strokeLinecap="round" />
      <circle cx="320" cy="160" r="30" fill="#A78BFA" fillOpacity=".1" />
    </g>
  )
}

function IoTArt() {
  return (
    <g>
      <rect x="165" y="90" width="70" height="60" rx="8" fill="#2a2140" stroke="url(#pv-line)" strokeWidth="2" />
      <text x="200" y="125" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11" fill="#FFF9FC">ESP32</text>
      {[...Array(6)].map((_, i) => (
        <g key={i}>
          <line x1={172 + i * 11} y1="150" x2={172 + i * 11} y2="160" stroke="#C7B6F2" strokeOpacity=".6" />
          <line x1={172 + i * 11} y1="80" x2={172 + i * 11} y2="90" stroke="#C7B6F2" strokeOpacity=".6" />
        </g>
      ))}
      {[30, 55, 80].map((r, i) => (
        <path key={r} d={`M${200 - r},${80 - r * 0.35} A${r},${r} 0 0 1 ${200 + r},${80 - r * 0.35}`} fill="none" stroke="#F5B8D0" strokeOpacity={0.7 - i * 0.2} strokeWidth="2" strokeLinecap="round">
          <animate attributeName="stroke-opacity" values={`${0.7 - i * 0.2};0.05;${0.7 - i * 0.2}`} dur="2s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
        </path>
      ))}
      {[[60, 190], [100, 205], [300, 195], [340, 180], [80, 160], [320, 150]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="8" fill="#A78BFA" fillOpacity=".25" />
          <path d={`M${x - 3},${y} l2.5,2.5 l4,-5`} stroke="#F5B8D0" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}

function WebArt() {
  return (
    <g>
      <rect x="60" y="40" width="280" height="160" rx="14" fill="#100C1C" stroke="#FFF9FC" strokeOpacity=".12" />
      <rect x="60" y="40" width="280" height="26" rx="14" fill="#FFF9FC" fillOpacity=".05" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={78 + i * 12} cy="53" r="3.5" fill={['#F5B8D0', '#C7B6F2', '#A78BFA'][i]} />
      ))}
      <rect x="120" y="47" width="160" height="12" rx="6" fill="#FFF9FC" fillOpacity=".06" />
      <g transform="translate(200 128)">
        <path d="M0,-38 L30,-26 V2 C30,22 16,34 0,40 C-16,34 -30,22 -30,2 V-26 Z" fill="#7553B8" fillOpacity=".35" stroke="url(#pv-line)" strokeWidth="2" />
        <rect x="-11" y="-4" width="22" height="18" rx="3" fill="#F5B8D0" />
        <path d="M-7,-4 v-6 a7,7 0 0 1 14,0 v6" fill="none" stroke="#F5B8D0" strokeWidth="2.5" />
      </g>
      <text x="86" y="186" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" fill="#C7B6F2" fillOpacity=".7">$2b$10$Xk…hashed</text>
    </g>
  )
}
