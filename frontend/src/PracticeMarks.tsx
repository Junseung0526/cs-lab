import './PracticeMarks.css'

export default function PracticeMarks({page}:{page:string}){
 switch(page){
  case 'quiz': return <>
   <rect x="6" y="4" width="24" height="26" rx="3" fill="var(--pine)"/>
   <path fill="var(--paper-ink)" d="M9 7h18v20H9z"/>
   <path fill="var(--gold)" d="M13 2h10v6H13z"/>
   <path d="M20 14h4m-4 8h4"/>
   <g stroke="var(--pine)" strokeWidth="2.6" strokeDasharray="2">
    <path className="moving pm-check" pathLength="1" d="m12 13 2 2 3-4"/>
    <path className="moving pm-check pm-second" pathLength="1" d="m12 21 2 2 3-4"/>
   </g>
  </>
  case 'cards': return <>
   <path fill="var(--pine)" d="m2 10 19-8 9 19-19 8z"/>
   <path fill="var(--gold)" d="M7 5h22v22H7z"/>
   <g className="moving pm-flip">
    <path fill="var(--paper-ink)" d="m13 3 21 5-5 22-21-5z"/>
    <path fill="var(--jade)" d="m22 9 1 5 5 3-6 1-3 6-1-6-5-3 6-1z"/>
   </g>
  </>
  case 'wrong': return <>
   <rect x="5" y="3" width="22" height="26" rx="2" fill="var(--paper-ink)"/>
   <path fill="var(--jade)" d="M5 3h5v26H5z"/>
   <path d="M3 9h4m-4 7h4m-4 7h4m7-14h8m-8 6h5"/>
   <path className="moving pm-line" stroke="var(--pine)" strokeDasharray="2" pathLength="1" d="M14 23h8"/>
   <g className="moving pm-pencil">
    <path fill="var(--gold)" d="m22 23 1-6L31 7l4 4-8 10z"/>
    <path d="m23 17 4 4m1-11 4 4"/>
   </g>
  </>
  case 'interview': return <>
   <path fill="var(--jade)" d="M12 6l3-3h6l3 3v10l-3 3h-6l-3-3z"/>
   <path d="M12 9h3m-3 5h3m6-5h3m-3 5h3M9 17v2l4 4h10l4-4v-2m-9 6v6m-5 0h10"/>
   <g strokeWidth="2.5">
    <path className="moving pm-voice" stroke="var(--pine)" d="M7 7v6m22-6v6"/>
    <path className="moving pm-voice pm-echo" stroke="var(--gold)" d="M3 5v10M33 5v10"/>
   </g>
  </>
  case 'rehearse': return <>
   <g className="moving pm-answer">
    <path fill="var(--jade)" d="M2 3h22v14H11l-6 5v-5H2z"/>
    <path d="M7 8h12M7 12h5"/>
   </g>
   <g className="moving pm-answer pm-reply">
    <path fill="var(--paper-ink)" d="M14 13h20v13h-4v4l-6-4H14z"/>
    <path d="M19 18h10m-10 4h6"/>
   </g>
  </>
  case 'review': return <>
   <circle cx="18" cy="16" r="14" fill="var(--jade)"/>
   <circle cx="18" cy="16" r="11" fill="var(--paper-ink)"/>
   <path fill="var(--gold)" stroke="none" d="M18 6a10 10 0 0 1 10 10H18z"/>
   <path className="moving pm-quarter" d="M18 16h9"/>
   <path d="M18 9v7"/>
   <circle cx="18" cy="16" r="1" fill="var(--pen)"/>
  </>
  default:return null
 }
}
