import GatherTitle from './GatherTitle'
import SubjectArt from './SubjectArt'
import {useEffect,useState} from 'react'
import {ArrowRight,Bookmark,BookOpen,CheckCircle2,ChevronRight,ExternalLink,Highlighter,Search,StickyNote,Trash2} from 'lucide-react'
import Fuse from 'fuse.js'
import {topics,type Topic} from './content'
import {pathFor,groups,group,levels,lookup,latest} from './catalog'
import {useLab} from './store'
import Simulation from './Simulation'
import {simulations} from './simulations'
import {Tutor} from './Practice'
import Diagram from './Diagram'
import './Library.css'

const fuse=new Fuse(topics,{keys:['title','en','definition',{name:'terms',getFn:t=>Object.keys(t.terms)}],threshold:.28,ignoreLocation:true})
function Star({id}:{id:string}){
 const {data,update}=useLab()
 const saved=data.bookmarks.includes(id)
 return <button className="save" aria-label={saved?'즐겨찾기 해제':'즐겨찾기 추가'} aria-pressed={saved} onClick={()=>update({bookmarks:saved?data.bookmarks.filter(v=>v!==id):[id,...data.bookmarks]})}><Bookmark size={19} fill={saved?'currentColor':'none'}/></button>
}
function TopicList({page,id}:{page:string,id?:string}){
 const {data}=useLab()
 const [term,search]=useState('')
 const [cat,set]=useState(id??'')
 const [level,levelSet]=useState(0)
 const [tab,choose]=useState('즐겨찾기')
 const saved=page==='saved'
 const list=(term?fuse.search(term).map(r=>r.item):topics).filter(t=>(!cat||cat===t.category)&&(!level||level===t.level))
 const ids=tab==='즐겨찾기'?data.bookmarks:tab==='최근 조회'?latest(data.recent):Object.keys({...data.notes,...data.highlights}).filter(k=>data.notes[k]||data.highlights[k]?.length)
 const items=saved?ids.map(lookup).filter(t=>!!t):list
 return <div className="stack">
 {saved?<div className="row flex-wrap">{['즐겨찾기','메모와 강조','최근 조회'].map(s=><button key={s} onClick={()=>choose(s)} className={'btn '+(tab===s?'':'secondary')}>{s}</button>)}</div>:
 <div className="filters">
 <label className="field flex-1"><Search size={18}/><input className="outline-none w-full" type="search" placeholder="한글, 영어, 관련 용어 검색" value={term} onChange={e=>search(e.target.value)}/></label>
 <select aria-label="분야" className="field" value={cat} onChange={e=>set(e.target.value)}><option value="">전체 분야</option>{groups.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select>
 <select aria-label="난이도" className="field" value={level} onChange={e=>levelSet(+e.target.value)}>{levels.map((l,i)=><option key={l} value={i}>{l}</option>)}</select>
 </div>}
 <div className="between flex-wrap"><div className="row subject-heading">{cat&&!saved&&<SubjectArt key={cat} id={cat}/>}<b>{cat&&!saved&&group(cat).title+' · '}{items.length}개 개념</b></div><a href="#/map" className="more">로드맵 보기<ChevronRight/></a></div>
 {!items.length&&<p className="panel empty">{saved?'보관한 항목이 없습니다.':'검색어 또는 필터를 바꿔 보세요.'}</p>}
 <div className="lesson-list">{items.map(t=>{
 const {icon:Icon,title,color}=group(t.category)
 return <article className="panel lift relative" key={t.id}><Star id={t.id}/>
 <a className="stack pad" href={'#/topic/'+t.id}>
 <small className="row"><Icon color={color} size={19}/>{title} · {levels[t.level]}{data.completed[t.id]&&<CheckCircle2 color={color} size={17}/>}</small>
 <div><h2>{t.title}</h2><small>{t.en}</small></div>
 <p>{saved&&tab==='메모와 강조'?[data.notes[t.id],...data.highlights[t.id]??[]].filter(Boolean).join(' · '):t.definition}</p>
 {term&&Object.entries(t.terms).filter(([k])=>k.toLowerCase().includes(term.toLowerCase())).map(([k,v])=><small key={k}>{k} · {v}</small>)}
 </a></article>
 })}</div></div>
}
function track(id:string){
 const {update,data}=useLab.getState()
 update({recent:{...data.recent,[id]:Date.now()}})
 let since=Date.now()
 function record(){
 const at=Date.now()
 const seconds=Math.min(60,Math.floor((at-since)/1000))
 if(seconds>0&&since){
 const {data,update}=useLab.getState()
 update({sessions:[...data.sessions,{id,at,seconds}]})
 }
 since=document.hidden?0:at
 }
 const timer=window.setInterval(record,30000)
 document.addEventListener('visibilitychange',record)
 window.addEventListener('pagehide',record)
 return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',record);window.removeEventListener('pagehide',record);record()}
}
const sections = [
 ['intro','개념'],['principle','원리'],['example','예제'],['terms','용어'],['notes','메모']
]
function Contents(){
 return <nav className="chapters" aria-label="강의 목차">
 {sections.map(([target,label])=><button type="button" key={target} onClick={()=>{
 const section=document.getElementById(target)
 section?.focus({preventScroll:true})
 section?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }}>{label}</button>)}
 </nav>
}
function Example({code}:{code:string}){
 const [notice,say]=useState('')
 async function copy(){
 try{await navigator.clipboard.writeText(code);say('복사 완료')}
 catch{say('코드를 선택해 직접 복사하세요.')}
 }
 return <><div className="between"><h2>실무 예제</h2><button className="more" onClick={copy}>코드 복사</button></div>
 {notice&&<small role="status">{notice}</small>}<pre><code>{code}</code></pre></>
}
function Lesson({t}:{t:Topic}){
 const {data,update}=useLab()
 const {id}=t
 const done=!!data.completed[id]
 const [message,notice]=useState('')
 const [view,change]=useState('개념')
 const highlights=data.highlights[id]??[]
 const mark=(part:string)=>update({highlights:{...data.highlights,[id]:highlights.includes(part)?highlights.filter(v=>v!==part):[...highlights,part]}})
 function highlight(){
 const part=window.getSelection()?.toString().trim()
 if(!part||!document.getElementById('reading')?.innerText.includes(part)){notice('본문에서 강조할 문장을 먼저 선택하세요.');return}
 mark(part);notice('')
 }
 function rich(s:string){
 const parts=[s]
 for(const h of highlights.filter(Boolean).sort((a,b)=>b.length-a.length)){
 for(let i=parts.length-1;i>=0;i--){
 if(highlights.includes(parts[i]))continue
 const fragments=parts[i].split(h)
 if(fragments.length>1)parts.splice(i,1,...fragments.flatMap((v,j)=>j?[h,v]:[v]))
 }
 }
 return parts.map((part,i)=>highlights.includes(part)?<mark key={i}>{part}</mark>:part)
 }
 useEffect(()=>track(id),[id])
 const next=pathFor(data).find(topic=>topic.id!==id&&!data.completed[topic.id])
 const related=topics.filter(a=>t.prereqs.includes(a.id)||a.prereqs.includes(id)||a.category===t.category&&a.id!==id).slice(0,5)
 return <div className="stack">
 <div className="between"><a className="row muted" href={'#/library/'+t.category}><BookOpen size={17}/>{group(t.category).title}<ChevronRight size={15}/>{levels[t.level]}</a><div className="row"><Star id={id}/><button aria-pressed={done} className={'btn lesson-complete '+(done?'secondary':'')} onClick={()=>{
 const completed={...data.completed}
 if(done)delete completed[id]
 else completed[id]=Date.now()
 update({completed})
 }}><CheckCircle2 size={17}/>{done?'완료 취소':'학습 완료'}</button></div></div>
 <div><GatherTitle title={t.title} as="h1"/><p className="muted mt-1">{t.en} · 면접 중요도 {['참고','보통','높음'][t.importance-1]}</p></div>
 <div className="filters lesson-tabs">{['개념','퀴즈','면접 연습','학습 도우미'].map(label=><button key={label} className={'btn '+(view===label?'':'secondary')} aria-pressed={view===label} onClick={()=>change(label)}>{label}</button>)}</div>
 {view==='개념'?<div className="lesson">
 <Contents/>
 <article className="stack reading" id="reading">
 <section id="intro" tabIndex={-1} className="panel pad"><p className="lead">{rich(t.definition)}</p><p>{rich(t.explanation)}</p><h2>왜 필요할까요?</h2><p>{rich(t.background)}</p></section>
 <section className="stack" id="principle" tabIndex={-1}><h2>동작 원리</h2>{simulations[id]?<Simulation id={id}/>:<Diagram topic={t}/>}</section>
 <section className="panel pad" id="example" tabIndex={-1}><Example code={t.code}/><p>{rich(t.example)}</p>
 <h2>언제 사용할까요?</h2><p><b>장점</b>　{rich(t.pros)}</p><p><b>제약</b>　{rich(t.cons)}</p>
 <h2>비슷한 기술과의 차이</h2><p>{rich(t.comparison)}</p><h2>흔한 오해 짚기</h2><p>{rich(t.myth)}</p></section>
 <section className="panel pad" id="terms" tabIndex={-1}><h2>핵심 용어</h2>{Object.entries(t.terms).map(([term,desc])=><p key={term}><b>{term}</b>　{rich(desc)}</p>)}<a className="more mt-5" href={t.source} target="_blank" rel="noreferrer">참고 자료 · {new URL(t.source).hostname}<ExternalLink/></a></section>
 <div className="between"><a className="btn secondary" href={'#/cards/'+id}>카드 복습</a><a className="btn" href={'#/quiz/'+id}>이해도 퀴즈<ArrowRight size={17}/></a></div>
 {done&&<a className="panel pad between lift" href={next?'#/topic/'+next.id:'#/stats'}><div><small>{next?'다음 학습':'학습 결과'}</small><h3>{next?.title??'전체 학습 통계'}</h3></div><ArrowRight size={19}/></a>}
 </article>
 <aside className="stack">
 <section className="panel pad stack" id="notes" tabIndex={-1}><h3 className="row"><StickyNote size={18}/>학습 메모</h3>
 <textarea className="field w-full" value={data.notes[id]??''} aria-label="학습 메모" rows={5} maxLength={5000} onChange={e=>update({notes:{...data.notes,[id]:e.target.value}})} placeholder="내 말로 정리해 보세요. 입력하면 자동 저장됩니다."/>
 <button className="btn secondary" onMouseDown={e=>e.preventDefault()} onClick={highlight}><Highlighter size={16}/>선택 문장 강조</button>
 {message&&<small role="status">{message}</small>}{highlights.map(s=><div className="row" key={s}><mark>{s}</mark><button aria-label="강조 삭제" className="ml-auto" onClick={()=>mark(s)}><Trash2 size={15}/></button></div>)}
 </section>
 <div className="panel pad stack"><h3>함께 읽을 개념</h3>{related.map(a=><a key={a.id} className="between" href={'#/topic/'+a.id}>{a.title}{t.prereqs.includes(a.id)?<small>선수</small>:<ChevronRight size={15}/>}</a>)}<a className="more" href={'#/map/'+t.category}>전체 관계 보기<ArrowRight/></a></div>
 </aside>
 </div>:view==='학습 도우미'?<Tutor key={id} topic={t}/>:view==='퀴즈'?<section key="quiz" className="panel pad stack"><h2>{t.quiz}</h2><a className="btn justify-self-start" href={'#/quiz/'+id}>문제 풀기 <ArrowRight size={17}/></a></section>:<section key="interview" className="panel pad stack"><h2>{t.question}</h2><details><summary>모범 답변 보기</summary><p className="mt-3">{t.answer}</p></details><p>꼬리 질문 · {t.follow}</p><a className="btn justify-self-start" href={'#/interview/'+id}>면접 시작하기</a></section>}
 </div>
}
function Lab({id}:{id?:string}){
 const current=id&&Object.hasOwn(simulations,id)?id:'stack'
 useEffect(()=>track(current),[current])
 return <div className="stack">
 <div className="between flex-wrap">
 <select aria-label="시뮬레이션 선택" className="field" value={current} onChange={e=>location.hash='/lab/'+e.target.value}>{Object.entries(simulations).map(([k,name])=><option key={k} value={k}>{name}</option>)}</select>
 <a className="more" href={'#/topic/'+current}>이론 학습<ChevronRight/></a></div>
 <Simulation id={current}/>
 <div className="lesson-list">{Object.entries(simulations).map(([k,name])=><a key={k} className={'panel p-4 row lift '+(current===k?'selected':'')} href={'#/lab/'+k}><span className="text-[var(--accent)]">▷</span>{name}</a>)}</div>
 </div>
}
export default function Library({page,id}:{page:string,id?:string}){
 if(page==='lab')return <Lab id={id}/>
 const t=id&&lookup(id)
 if(page==='topic'&&t)return <Lesson t={t}/>
 return <TopicList page={page} id={groups.some(g=>g.id===id)?id:undefined}/>
}
