export default function RobotArtwork({ category = 'companion-dog', color = 'mint', compact = false }) {
  const isQuadruped = category === 'quadruped'

  return (
    <div className={`robot-art robot-art--${color}${compact ? ' robot-art--compact' : ''}`}>
      <span className="robot-art__orb robot-art__orb--one" />
      <span className="robot-art__orb robot-art__orb--two" />
      <span className="robot-art__floor" />
      {isQuadruped ? (
        <svg className="robot-art__figure robot-art__figure--quad" viewBox="0 0 360 300" role="img" aria-label="가상 사족보행 로봇 콘셉트 일러스트">
          <ellipse cx="187" cy="252" rx="112" ry="18" fill="rgba(18,34,32,.16)" />
          <path d="M95 143 122 109 242 103 274 137 258 190 116 194Z" fill="#344950" />
          <path d="m122 109 15-30 98-3 7 27Z" fill="#50636A" />
          <path d="m102 142 30 3-9 24-31-3Z" fill="#D6F07C" />
          <rect x="147" y="126" width="69" height="10" rx="5" fill="#AAB8B6" opacity=".8" />
          <circle cx="238" cy="145" r="8" fill="#D6F07C" />
          <path d="m123 182-8 42m44-33-4 44m75-44 8 42m25-49 14 42" stroke="#33444A" strokeWidth="17" strokeLinecap="round" />
          <path d="m114 223-9 8m48 2-7 9m105-8 10 5m27-17 11 8" stroke="#1D2D31" strokeWidth="14" strokeLinecap="round" />
          <path d="m88 136-12-25 20-9 20 17m162 7 20-20 18 13-21 27" fill="#52666B" />
          <circle cx="99" cy="104" r="5" fill="#D6F07C" />
        </svg>
      ) : (
        <svg className="robot-art__figure" viewBox="0 0 360 300" role="img" aria-label="가상 반려견 로봇 콘셉트 일러스트">
          <ellipse cx="180" cy="251" rx="105" ry="18" fill="rgba(18,34,32,.15)" />
          <path d="M114 147q0-30 30-34h79q28 4 30 33l-7 48H119Z" fill="#E9F0E4" />
          <path d="M132 123q-7-39 14-50 17-8 28 11l-2 41m64 0q8-39-13-50-17-8-28 11l2 41" fill="#F6FAF1" />
          <path d="M145 83q7 25 21 38m61-38q-8 25-22 38" stroke="#A7B5A7" strokeWidth="6" strokeLinecap="round" />
          <rect x="144" y="129" width="77" height="49" rx="24" fill="#263A39" />
          <ellipse cx="165" cy="151" rx="6" ry="8" fill="#D8F485" />
          <ellipse cx="201" cy="151" rx="6" ry="8" fill="#D8F485" />
          <path d="M173 164q10 8 20 0" fill="none" stroke="#D8F485" strokeWidth="3" strokeLinecap="round" />
          <path d="m129 181-7 45m42-32-3 40m72-49 8 43m18-47 15 38" stroke="#E8EFE3" strokeWidth="18" strokeLinecap="round" />
          <path d="m122 225-8 7m48 3-6 8m105-10 10 5m28-16 11 8" stroke="#A7B5A7" strokeWidth="14" strokeLinecap="round" />
          <path d="M251 160q29-13 30 12" fill="none" stroke="#D6F07C" strokeWidth="7" strokeLinecap="round" />
          <circle cx="281" cy="172" r="7" fill="#D6F07C" />
          <circle cx="135" cy="187" r="4" fill="#D6F07C" />
        </svg>
      )}
      <span className="robot-art__caption">{isQuadruped ? 'ATLAS / FIELD SERIES' : 'MOMO / COMPANION SERIES'}</span>
    </div>
  )
}
