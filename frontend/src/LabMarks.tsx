import './LabMarks.css'

function Cube({motion,top}:{motion:string,top:string}){
  return <g className={'moving labmark-'+motion}>
    <path fill="var(--jade)" d="M0 4 7 0l7 4v8l-7 4-7-4Z"/>
    <path fill="var(--pine)" d="m7 8 7-4v8l-7 4Z"/>
    <path fill={top} d="M0 4 7 0l7 4-7 4Z"/>
  </g>
}

export default function LabMarks({page}:{page:string}){
  switch(page){
    case 'lab':return <g>
      <g transform="translate(4 14)"><Cube motion="left" top="var(--paper-ink)"/></g>
      <g transform="translate(18 14)"><Cube motion="right" top="var(--paper-ink)"/></g>
      <g transform="translate(11 2)"><Cube motion="cap" top="var(--gold)"/></g>
    </g>
    case 'datacenter':return <g>
      <path fill="var(--pine)" d="M6 7h24v18H6z"/>
      {[4,17].map(y=><g key={y} transform={'translate(0 '+y+')'}>
        <rect x="4" width="28" height="11" rx="2" fill="var(--paper-ink)"/>
        <path d="M19 4v3m4-3v3m4-3v3"/>
        <rect className={'moving labmark-led'+y} x="8" y="3" width="5" height="5" fill="var(--gold)" strokeWidth="1.5"/>
      </g>)}
      <path className="moving labmark-data" d="M24 16h4" stroke="var(--jade)"/>
    </g>
    case 'workshop':return <g>
      <path fill="var(--pine)" d="M14 20h8v8h-8z"/>
      <path fill="var(--paper-ink)" d="M3 5h2V3h26v2h2v16h-2v2H5v-2H3zM9 27h18v3H9z"/>
      <path fill="var(--pen)" d="M7 7h22v12H7z"/>
      <path stroke="var(--jade)" d="m10 10 3 3-3 3"/>
      <path className="moving labmark-command" stroke="var(--paper-ink)" d="m16 15 3-5"/>
      <path className="moving labmark-cursor" stroke="var(--gold)" d="M22 16h4"/>
    </g>
    case 'journey':return <g>
      <g transform="rotate(-22 18 16)">
        <ellipse cx="18" cy="16" rx="17" ry="5"/>
        <circle cx="18" cy="16" r="13" fill="var(--jade)"/>
        <ellipse cx="18" cy="16" rx="6" ry="13" fill="var(--paper-ink)"/>
        <path d="M7 9Q18 13 29 9M1 16a17 5 0 0 0 34 0"/>
        <rect className="moving labmark-packet" x="28" y="16" width="6" height="6" rx="1" fill="var(--gold)"/>
      </g>
    </g>
    default:return null
  }
}
