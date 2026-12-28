import {useState,useEffect} from 'react'
import {Play,Pause,RotateCcw,ChevronRight,ChevronLeft} from 'lucide-react'
import type {Topic} from './content'
import flows from './data/flows.json'
import ConceptScene from './ConceptScene'
const captions:Record<string,string[]>=flows
export default function Diagram({topic,startStep=0}:{topic:Topic,startStep?:number}){
 const labels=captions[topic.id]??topic.steps.map((_,i)=>String(i+1)+'단계')
 const [index,set]=useState(Math.max(0,Math.min(startStep,topic.steps.length-1)))
 const [play,run]=useState(false)
 const [rate,speed]=useState(1)
 const end=topic.steps.length-1
 function go(to:number){run(false);set(to)}
 useEffect(()=>{
 if(!play)return
 const timer=setTimeout(()=>{
 set(index+1)
 if(index+1===end)run(false)
 },2800/rate)
 return ()=>clearTimeout(timer)
 },[index,rate,play,end])
 return <div className="panel pad stack diagram">
 {Object.hasOwn(captions,topic.id) && <ConceptScene id={topic.id} step={index} caption={topic.steps[index]}/>}
 <svg className="diagram-steps" viewBox={`0 0 ${labels.length*154} 116`} aria-label={labels.join(' → ')} role="group">
 {labels.map((label,i)=><g key={i} className="concept" transform={`translate(${i*154+77} 55)`} role="button" tabIndex={0} aria-label={label} aria-pressed={index===i} onClick={()=>go(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(i)}}}>
 {i>0&&<><path d="M-93 0h32m-6 -5 6 5 -6 5" stroke={i<=index?'var(--accent)':'var(--muted)'} fill="none" strokeWidth="2"/>
 {index===i&&<circle key={index} className="packet" cx="-65" cy="0" r="4" fill="var(--accent)"/>}</>}
 <rect x="-57" y="-40" width="114" height="80" rx="14" stroke={i<=index?'var(--accent)':'var(--line)'} strokeWidth="1.5" fill={i===index?'var(--accent)':'var(--base)'}/>
 <g fill={i===index?'var(--paper)':'var(--ink)'} textAnchor="middle" fontWeight="600"><text y="-8" fontSize="14">{i+1}</text><text y="18" fontSize="15">{label}</text></g>
 </g>)}
 </svg>
 <p aria-live="polite" aria-atomic="true"><b>{index+1} / {end+1}　</b>{topic.steps[index]}</p>
 <div className="row flex-wrap scene-controls"><button className="btn" onClick={()=>{if(index===end)set(0);run(!play)}}>{play?<Pause size={15}/>:<Play size={15}/>}{play?'멈춤':'재생'}</button>
 <button className="btn secondary" disabled={!index} aria-label="이전 단계" onClick={()=>go(index-1)}><ChevronLeft size={16}/></button>
 <button className="btn secondary" disabled={index===end} aria-label="다음 단계" onClick={()=>go(index+1)}><ChevronRight size={16}/></button>
 <button className="btn secondary" aria-label="초기화" onClick={()=>go(0)}><RotateCcw size={16}/></button>
 <select className="field" value={rate} aria-label="재생 속도" onChange={e=>speed(+e.target.value)}>{[.5,1,1.5,2].map(n=><option key={n} value={n}>{n}×</option>)}</select></div></div>
}
