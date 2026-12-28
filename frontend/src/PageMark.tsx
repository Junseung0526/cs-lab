import LabMarks from './LabMarks'
import PracticeMarks from './PracticeMarks'
import './PageMark.css'

function Artwork({page}:{page:string}){
 switch(page){
  case 'library':return <g stroke="none">
   <path fill="#102f26" d="M0 6h14v2h8V6h14v22H22v2h-8v-2H0z"/>
   <path fill="#53bc89" d="M2 8h32v18H21v2h-6v-2H2z"/>
   <g stroke="#183d32" strokeWidth="1.5" strokeLinejoin="round">
    <path fill="#ffefba" d="M4 4h9l5 3v18l-5-2H4z"/>
    <path fill="#fff9df" d="M32 4h-9l-5 3v18l5-2h9z"/>
    <path stroke="#a69165" d="M7 10h6l2 1m-8 3h6l2 1m-8 3h4m10-7 2-1h6m-8 5 2-1h6m-8 5 2-1h4"/>
    <g className="moving book-leaf">
     <path fill="#fff9df" d="M32 4h-9l-5 3v18l5-2h9z"/>
     <path stroke="#a69165" d="m21 11 2-1h6m-8 5 2-1h6m-8 5 2-1h4"/>
    </g>
   </g>
   <path className="moving book-tab" fill="#ffb632" stroke="#654421" d="M25 3h5v10l-2.5-2-2.5 2z"/>
  </g>
  case 'home':return <>
   <rect x="3" y="3" width="30" height="26" rx="4" fill="var(--pine)"/>
   <rect x="6" y="6" width="24" height="20" rx="2" fill="var(--paper-ink)" stroke="none"/>
   <g fill="var(--jade)">
    <path className="moving dash-tile" d="M6 16h9v10H6z"/>
    <path className="moving dash-tile" d="M19 6h11v6H19z"/>
    <path className="moving dash-tile" fill="var(--gold)" d="M6 6h9v6H6z"/>
    <path className="moving dash-tile" fill="var(--pine)" d="M19 16h11v10H19z"/>
   </g>
  </>
  case 'map':return <>
   <path fill="var(--jade)" d="m2 7 10-4 12 4 10-4v22l-10 4-12-4-10 4z"/>
   <path fill="var(--paper-ink)" d="m12 3 12 4v22l-12-4z"/>
   <path className="moving map-route" pathLength="1" strokeWidth="2.5" d="M7 21q4-11 10-5t11-4"/>
   <circle cx="7" cy="21" r="2.5" fill="var(--paper-ink)"/>
   <g className="moving map-pin"><path fill="var(--gold)" d="M28 16s-5-5-5-8a5 5 0 0 1 10 0q0 3-5 8Z"/><circle cx="28" cy="8" r="1" fill="var(--pen)"/></g>
  </>
  case 'plan':return <>
   <rect x="4" y="5" width="28" height="24" rx="3" fill="var(--paper-ink)"/>
   <path fill="var(--jade)" d="M4 11V8q0-3 3-3h22q3 0 3 3v3z"/>
   <path d="M11 2v5m14-5v5M9 17h4m-4 6h4"/>
   <path className="moving plan-check" pathLength="1" d="m18 20 3 3 6-7" stroke="var(--pine)" strokeWidth="3.5"/>
  </>
  case 'saved':return <>
   <path fill="var(--jade)" d="M3 24V6h11l4 4h14v15H3Z"/>
   <path className="moving file-slip" fill="var(--paper-ink)" d="M9 4h18v21H9z"/>
   <path fill="var(--gold)" d="m2 14 2 14h28l2-14z"/>
   <path className="moving file-tab" fill="var(--pine)" d="M21 14h7v10l-3.5-3-3.5 3z"/>
  </>
  case 'stats':return <>
   <g fill="var(--jade)">
    <rect className="moving stat-bar" x="4" y="17" width="7" height="10" rx="1"/>
    <rect className="moving stat-bar" x="15" y="10" width="7" height="17" rx="1" fill="var(--pine)"/>
    <rect className="moving stat-bar" x="26" y="3" width="7" height="24" rx="1" fill="var(--gold)"/>
   </g>
   <path d="M2 29h32"/>
  </>
  case 'trends':return <>
   <path fill="var(--jade)" stroke="none" d="m3 23 10-10 7 6L32 6v22H3z"/>
   <path d="M3 28h29"/>
   <path className="moving trend-line" pathLength="1" strokeWidth="3" d="m3 23 10-10 7 6L32 6"/>
   <path className="moving trend-tip" fill="var(--gold)" d="M22 5h11v11z"/>
  </>
  case 'settings':return <g className="moving settings-gear">
   <path fill="var(--jade)" d="M15 2h6l1 4 3 1 4-1 3 5-3 3v4l3 3-3 5-4-1-3 1-1 4h-6l-1-4-3-1-4 1-3-5 3-3v-4l-3-3 3-5 4 1 3-1z"/>
   <circle cx="18" cy="16" r="5" fill="var(--gold)"/>
  </g>
  case 'lab':case 'datacenter':case 'workshop':case 'journey':return <LabMarks page={page}/>
  default:return <PracticeMarks page={page}/>
 }
}

export function PageMark({page}:{page:string}){
 return <svg className="page-mark" data-page={page} aria-hidden="true" viewBox="0 0 36 32"
   fill="none" stroke="var(--pen)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
   <Artwork page={page}/>
 </svg>
}

export function PageTitle({page,title}:{page:string,title:string}){
 return <h1 className="page-title"><PageMark page={page}/>{title}</h1>
}
