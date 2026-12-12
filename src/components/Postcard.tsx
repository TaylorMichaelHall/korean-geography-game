// A small landscape for each stop on the opening trip.
export function Postcard({ stop }: { stop: number }) {
  const seoul = stop === 0
  const busan = stop === 1
  return (
    <svg className="postcard" viewBox="0 0 460 174" aria-hidden="true">
      <path fill="#f8dfb6" d="M0 0h460v174H0z"/>
      <circle cx={seoul ? 322 : 118} cy="64" r="37" fill="#ef7545"/>
      <path stroke="#fff5d9" strokeWidth="5" strokeLinecap="round" d="M0 42h79m-34-9h72m177 39h99m-21-9h88M170 19h59"/>
      <path fill="none" stroke="#385261" strokeWidth="2" d="M133 53q6-2 10 4 3-6 10-6m-39 12q6-2 9 3 3-5 9-5m37-24q4-1 7 3 2-4 7-4"/>
      <path fill="#bcbb95" d="M0 86l40-23 34 20 34-9 42 20 38-17 30 5 31-16 54 30 55-15 23 6 48-28 31 14v92H0"/>
      <path fill="#7c9c8d" d="M0 98l72-13 29 17 53-12 46 11 31-14 92 13 73-10 64-17v87H0"/>
      {stop === 2 ? <>
        <path fill="#436f61" d="M0 136q121-28 193-82l17-3 10-12 51 1 19 20q60 48 170 62v28H0"/>
        <path fill="#eee4c5" d="M177 65l16-11 17-3 10-12 51 1 19 20 16 12-37-14 6 11-34-16-22 12 4-9z"/>
        <path fill="#234e46" d="M0 113q90 13 176 5t155-17 129 3v37H0"/>
      </> : <>
        {seoul && <g fill="#263f47">
          <path d="M220 83l2-43h5l2 43zM217 44l-2-9h19l-2 9zm2-11h11v-3h-11zm4-5V9h3v19z"/>
          <path fill="#ed7847" d="M223 16h3v5h-3z"/>
          <path fill="#416c64" d="M94 114q46-12 85-32t76 0 91 35z"/>
        </g>}
        {Array.from({length: 36}, (_, i) => {
          const h = 10 + (i * 23 % 32) + (busan && i > 19 ? (i % 5) * 9 : 0)
          return <g key={i} transform={`translate(${i*13} ${126-h})`}>
            <rect width="15" height={h} fill={['#527778','#315463','#71918b','#3c6470'][i%4]}/>
            <path stroke="#f7d59c" strokeDasharray="2 5" d={`M4 4v${h-5}m6 0V4`}/>
          </g>
        })}
      </>}
      <path fill="#699999" d="M0 125h460v49H0z"/>
      <path stroke="#ffe3ad" strokeWidth="2" d="M21 145h60m81 17h59m71-28h53m-35 7h57m-71 8h30m-46 9h72m-46 9h34M89 139h47m259 19h60"/>
      {stop !== 2 && <g stroke="#223d4c" fill="none">
        <path strokeWidth="5" d="M0 128h460m-423 0v15m65-15v19m65-19v17m65-17v22m65-22v14m65-14v19m65-19v15"/>
        {busan ? <path strokeWidth="3" d="M100 146V57m260 89V57M0 123Q76 114 100 65q130 115 260 0 40 54 100 58"/> :
          <path strokeWidth="2" d="M37 128q33-20 65 0t65 0q33-20 65 0t65 0q33-20 65 0t65 0"/>}
      </g>}
      <path fill="#1c4145" d="M0 146l16-5 18 3 36 13 41 4 49 13H0zm460-9-34 12-17 1-18 13-60 11h129z"/>
      {seoul && <g transform="translate(42 96)">
        <path fill="#a3452e" d="M11 33h59v31H11zM21 15h40v14H21z"/>
        <path fill="#172f3d" d="M41-10l3 9Q65 12 76 7l-8 10H14L6 7Q18 12 38-1zM19 19h44Q74 31 85 26L75 38H7L-3 26Q8 31 19 19zM18 43h9v17h-9zm17 0h12v17H35zm20 0h9v17h-9z"/>
        <path stroke="#e6b567" strokeWidth="2" d="M15 39h53M20 18h42"/>
      </g>}
    </svg>
  )
}
