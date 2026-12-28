import type {CSSProperties} from 'react'

export function BookTitle({title}:{title:string}){
 return <h1 className="book-title">
  <svg aria-hidden="true" viewBox="0 0 36 32" width="1.38em" height="1.23em">
   <path fill="#102f26" d="M0 6h14v2h8V6h14v22H22v2h-8v-2H0z"/>
   <path fill="#53bc89" d="M2 8h32v18H21v2h-6v-2H2z"/>
   <g stroke="#183d32" strokeWidth="1.5" strokeLinejoin="round">
    <path fill="#ffefba" d="M4 4h9l5 3v18l-5-2H4z"/>
    <path fill="#fff9df" d="M32 4h-9l-5 3v18l5-2h9z"/>
    <path stroke="#a69165" d="M7 10h6l2 1m-8 3h6l2 1m-8 3h4m10-7 2-1h6m-8 5 2-1h6m-8 5 2-1h4"/>
    <g className="book-leaf">
     <path fill="#fff9df" d="M32 4h-9l-5 3v18l5-2h9z"/>
     <path stroke="#a69165" d="m21 11 2-1h6m-8 5 2-1h6m-8 5 2-1h4"/>
    </g>
   </g>
   <path className="book-tab" fill="#ffb632" stroke="#654421" d="M25 3h5v10l-2.5-2-2.5 2z"/>
  </svg>
  {title}
 </h1>
}

export default function GatherTitle({title,as:Tag='h2'}:{title:string,as?:'h1'|'h2'}){
 if(Tag==='h1')return <h1>{title}</h1>
 return <Tag className="gather-title" aria-label={title}>
  {Array.from(title,(c,i)=>c===' '?' ':<span key={i} aria-hidden="true" style={{
   '--dx':(i%2?-1:1)*(14+i%3*5)+'px','--dy':(i%3-1)*18+'px',animationDelay:Math.min(i*25,180)+'ms'
  } as CSSProperties}>{c}</span>)}
 </Tag>
}
