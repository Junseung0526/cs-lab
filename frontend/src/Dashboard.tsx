import SubjectArt from './SubjectArt'
import {simulations} from './simulations'
import {ArrowRight,CalendarDays,ChevronRight,BookOpen,Clock3,Target,Check,Layers,Play,Mic, ListChecks,Boxes, CircleCheck} from 'lucide-react'
import {useState} from 'react'
import {useLab,day,counts} from './store'
import {groups,levels,latest,lookup,recommended,group} from './catalog'
import {topics} from './content'

export function Progress({value,max}:{value:number,max:number}){
 return <div className="progress" role="progressbar" aria-label="학습 진척도" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max||1}><div style={{width:(value/(max||1)*100)+'%'}}/></div>
}
function Week(){
 const {data}=useLab()
 const [offset,set]=useState(0)
 const [today]=useState(Date.now)
 const start=new Date(today)
 start.setDate(start.getDate()-(start.getDay()+6)%7+offset*7)
 const days=Array.from({length:7},(_,i)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+i))
 const stats=days.map(d=>{
 const key=day(+d)
 const seconds=data.sessions.filter(s=>day(s.at)===key).reduce((sum,s)=>sum+s.seconds,0)
 const complete=Object.values(data.completed).filter(t=>day(t)===key).length
 const quizzes=data.attempts.filter(t=>day(t.at)===key).length
 const active=!!(seconds||complete||quizzes||data.interviews.some(t=>day(t.at)===key))
 return {key,seconds,complete,quizzes,active}
 })
 return <section className="panel week">
 <div className="between"><h2>{offset===0?'이번 주 학습':start.getMonth()+1+'월 '+start.getDate()+'일 주간'}</h2>
 <div className="flex"><button aria-label="이전 주" onClick={()=>set(offset-1)}><ChevronRight className="rotate-180" size={17}/></button><button aria-label="다음 주" disabled={!offset} onClick={()=>set(offset+1)}><ChevronRight size={17}/></button></div></div>
 <div className="days">{stats.map(({key,active,seconds,complete,quizzes},i)=><div key={key} title={key+' · '+seconds+'초 · '+complete+'개 완료 · '+quizzes+'회 풀이'} className={key===day(today)?'today':''}>{'월화수목금토일'[i]}<span className={active?'hit':''}>{active?<Check size={17}/>:days[i].getDate()}</span></div>)}</div>
 <div className="metrics">{[[Clock3,'학습 시간',Math.floor(stats.reduce((s,v)=>s+v.seconds,0)/60),'분'],[CircleCheck,'완료 개념',stats.reduce((s,v)=>s+v.complete,0),'개'],[Target,'퀴즈 풀이',stats.reduce((s,v)=>s+v.quizzes,0),'회']].map(([Icon,label,value,unit])=><div key={String(label)}><small>{typeof Icon!=='string'&&typeof Icon!=='number'&&<Icon size={14}/>}{String(label)}</small><strong>{String(value)}</strong> {String(unit)}</div>)}</div>
 </section>
}
export default function Dashboard({streak}:{streak:number}){
 const {data}=useLab()
 const t=recommended(data)
 const done=counts(data)
 const [now]=useState(()=>new Date())
 const weak=data.attempts.findLast(a=>!a.correct&&data.wrong[a.id]&&!data.wrong[a.id].resolved)
 const due=topics.filter(t=>data.reviews[t.id]?.due<=+now)
 const recent=latest(data.recent).map(lookup).filter(t=>!!t).slice(0,4)
 
 return <>
 <div className="between heading"><h1>학습 대시보드</h1><a className="row date" href="#/plan"><CalendarDays size={16}/>{now.toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short'})}</a></div>
 <section className="hero">
 <div className="lesson-intro">
 <div className="eyebrow">{data.recent[t.id]?'이어서 학습하기':'오늘의 추천 학습'}</div>
 <h2>{t.title}</h2>
 <div className="meta">{group(t.category).title}<i/>{levels[t.level]}<i/><Clock3 size={15}/>약 {5+t.level*3}분</div>
 <a className="btn" href={'#/topic/'+t.id}>{data.recent[t.id]?'계속 학습하기':'학습 시작하기'}<ArrowRight size={17}/></a>
 {Object.hasOwn(simulations,t.id)&&<a className="try" href={'#/lab/'+t.id}><Play size={14}/>실습하기</a>}
 </div>
 <a className="art" aria-label={t.title+' 동작 원리'} href={(Object.hasOwn(simulations,t.id)?'#/lab/':'#/topic/')+t.id}><img alt="" src={import.meta.env.BASE_URL+'stack.svg'}/></a>
 </section>
 <div className="dashboard">
 <section><div className="between sectiontitle"><h2>분야별 학습</h2><a className="more" href="#/map">로드맵 보기 <ChevronRight/></a></div>
 <div className="subjects">{groups.map(({id,title})=>{
 const all=topics.filter(t=>t.category===id)
 const n=all.filter(t=>data.completed[t.id]).length
 return <a key={id} href={'#/library/'+id} className="panel subject lift">
 <div className="between"><SubjectArt id={id}/><ChevronRight size={17}/></div><h3>{title}</h3>
 <div className="between numbers"><span>{n} / {all.length} 완료</span><b>{Math.round(n/(all.length||1)*100)}%</b></div>
 <Progress value={n} max={all.length}/></a>
 })}</div>
 </section>
 <div className="rightcol">
 <Week/>
 <a href={weak?(weak.kind==='결과 예측'?'#/lab/':'#/quiz/')+weak.id:'#/cards'} className="panel review lift">
 <div><h2>{weak?'다시 풀어볼 문제':'오늘의 복습'}</h2><p>{weak?lookup(weak.id)?.title:due.length?due.length+'개 개념을 복습할 시간이에요.':'오늘 예정된 복습이 없어요.'}</p>
 <span className="more">{weak?weak.kind==='결과 예측'?'실습 다시 풀기':'오답 다시 풀기':due.length?'복습 시작':'플래시카드 연습'} <ArrowRight/></span></div>
 <svg width="68" viewBox="0 0 32 32" className="cards-art" shapeRendering="crispEdges" aria-hidden>
 <path fill="#172e28" d="M2 4h19v3h4v3h5v20H10v-3H6v-3H2z"/>
 <path fill="#ffcf57" d="M4 6h15v16H4z"/><path fill="#172e28" d="M6 7h18v18H6z"/>
 <path fill="#85bea2" d="M8 9h15v16H8z"/><path fill="#172e28" d="M10 10h19v19H10z"/>
 <path fill="#fffbec" d="M12 12h16v16H12z"/><path fill="#258558" d="M14 19h3v2h2v-2h2v-2h2v-2h3v3h-2v2h-2v2h-2v2h-3v-2h-3z"/></svg></a>
 </div>
 </div>
 <section><div className="between sectiontitle"><h2>빠른 시작</h2></div>
 <div className="quick">{([{id:'quiz',label:'퀴즈 풀기',icon:ListChecks,color:'var(--accent)'},{id:'lab',label:'시뮬레이터 실습',icon:Boxes,color:'var(--accent)'},{id:'interview',label:'모의 면접 시작',icon:Mic,color:'var(--accent)'}]).map(({id,label,icon:Icon,color})=><a key={id} href={'#/'+id} className="panel lift row" style={{'--color':color} as React.CSSProperties}><span className="tile"><Icon/></span>{label}<ChevronRight className="ml-auto" size={17}/></a>)}</div>
 </section>
 <section className="panel pad mt-6"><div className="between"><h2>전체 학습 진도</h2><a href="#/stats" className="more">통계 보기<ChevronRight/></a></div><p className="my-3">{topics.length}개 중 {done}개 완료 · 연속 학습 {streak}일</p><Progress value={done} max={topics.length}/></section>
 <section><div className="sectiontitle"><h2>최근 학습</h2></div>{recent.length?recent.map(item=><a className="panel row p-4 mb-2 lift" key={item.id} href={'#/topic/'+item.id}><BookOpen size={18}/>{item.title}<small className="ml-auto">{day(data.recent[item.id])}</small><Play size={15}/></a>):<a className="row muted" href="#/library"><Layers size={18}/>백과사전에서 첫 개념을 골라보세요.<ChevronRight size={14}/></a>}</section>
 </>
}
