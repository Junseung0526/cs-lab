import type {CSSProperties} from 'react'

export default function GatherTitle({title,as:Tag='h2'}:{title:string,as?:'h1'|'h2'}){
 if(Tag==='h1')return <h1>{title}</h1>
 return <Tag className="gather-title" aria-label={title}>
  {Array.from(title,(c,i)=>c===' '?' ':<span key={i} aria-hidden="true" style={{
   '--dx':(i%2?-1:1)*(14+i%3*5)+'px','--dy':(i%3-1)*18+'px',animationDelay:Math.min(i*25,180)+'ms'
  } as CSSProperties}>{c}</span>)}
 </Tag>
}
