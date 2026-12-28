import {PageTitle} from './PageMark'
import Experiments from './Experiments'
import Desk from './Desk'
import GatherTitle from './GatherTitle'
import LabSky from './LabSky'
import SubjectArt from './SubjectArt'
import {simulations} from './simulations'
import {TrendingUp,ArrowRight,CalendarDays,ChevronRight,BookOpen,Clock3,Target,Check,Layers,Play,Mic, ListChecks,Boxes, CircleCheck} from 'lucide-react'
import {useState} from 'react'
import {useLab,useReleases,day,counts} from './store'
import {groups,levels,latest,lookup,recommended,group} from './catalog'
import {topics} from './content'
import {projects} from './releases'

export function Progress({value,max}:{value:number,max:number}){
 return <div className="progress" role="progressbar" aria-label="학습 진척도" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max||1}><div style={{width:(value/(max||1)*100)+'%'}}/></div>
}
function TrendPreview(){
 const {all,unread,feed}=useReleases()
 const latest=unread[0]?.release
 const project=projects.find(p=>p.repo===latest?.repo)
 return <a className="panel row mt-3 px-3 py-3 text-sm hover:border-[var(--accent)]" href="#/trends">
   <TrendingUp size={17} className="text-[var(--accent)]"/>
   <strong className="shrink-0">기술 트렌드</strong>
   <span className="min-w-0 truncate muted">{latest?project?.name+' '+latest.tag_name:
     feed===undefined?'확인 중…':all.length?'모두 읽었습니다':'주요 발표 해설'}</span>
   {!!unread.length&&<span className="ml-auto shrink-0 text-xs font-semibold text-[var(--accent)]">안 읽음 {unread.length}</span>}
   <ChevronRight size={16} className={unread.length?'':'ml-auto'}/>
 </a>
}
function Week(){
 const {data}=useLab()
 const [offset,set]=useState(0)
 const [today]=useState(Date.now)
 const [selected,pick]=useState('')
 const start=new Date(today)
 start.setDate(start.getDate()-(start.getDay()+6)%7+offset*7)
 const days=Array.from({length:7},(_,i)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+i))
 const stats=days.map(d=>{
 const key=day(+d)
 const end=new Date(d)
 end.setDate(end.getDate()+1)
 const seconds=data.sessions.reduce((sum,s)=>sum+Math.max(0,Math.min(+end,s.at)-Math.max(+d,s.at-s.seconds*1000))/1000,0)
 const complete=Object.values(data.completed).filter(t=>day(t)===key).length
 const quizzes=data.attempts.filter(t=>day(t.at)===key).length
 const interviews=data.interviews.filter(t=>day(t.at)===key).length
 return {key,seconds:Math.round(seconds),complete,quizzes,interviews,active:!!(seconds||complete||quizzes||interviews)}
 })
 const focus=stats.find(d=>d.key===selected)
 const shown=focus?[focus]:stats
 return <section className="panel week">
 <div className="between"><h2>{offset===0?'이번 주 학습':start.getMonth()+1+'월 '+start.getDate()+'일 주간'}</h2>
 <div className="flex"><button aria-label="이전 주" onClick={()=>{pick('');set(offset-1)}}><ChevronRight className="rotate-180" size={17}/></button><button aria-label="다음 주" disabled={!offset} onClick={()=>{pick('');set(offset+1)}}><ChevronRight size={17}/></button></div></div>
 <div className="days" key={offset}>{stats.map(({key,active},i)=><button key={key} aria-pressed={selected===key} aria-label={key+' 학습 기록'} disabled={+days[i]>today} onClick={()=>pick(selected===key?'':key)} className={key===day(today)?'today':''}>{'월화수목금토일'[i]}<span className={active?'hit':''}>{active?<Check size={17}/>:days[i].getDate()}</span></button>)}</div>
 <div aria-live="polite" className="metrics" key={selected+offset}>{[[Clock3,'학습 시간',Math.floor(shown.reduce((s,v)=>s+v.seconds,0)/60),'분'],[CircleCheck,'완료 개념',shown.reduce((s,v)=>s+v.complete,0),'개'],[Target,'퀴즈 풀이',shown.reduce((s,v)=>s+v.quizzes,0),'회']].map(([Icon,label,value,unit])=><div key={String(label)}><small>{typeof Icon!=='string'&&typeof Icon!=='number'&&<Icon size={14}/>}{String(label)}</small><strong>{String(value)}</strong> {String(unit)}</div>)}</div>
 <div className="between week-footer">
 {focus?<button onClick={()=>pick('')}>{selected.slice(5).replace('-','/')} · {focus.seconds}초 · 면접 {focus.interviews}회 ×</button>:<small>날짜를 눌러 기록 보기</small>}
 <a className="more" href="#/stats">주간 실력 점검 <ArrowRight/></a>
 </div>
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
 <div className="between heading"><PageTitle page="home" title="학습 대시보드"/><a className="row date" href="#/plan"><CalendarDays size={16}/>{now.toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short'})}</a></div>
 <section className="hero" onPointerMove={e=>{
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const box=e.currentTarget.getBoundingClientRect()
   const style=e.currentTarget.style
   style.setProperty('--sky-x',String(2*(e.clientX-box.left)/box.width-1))
   style.setProperty('--sky-y',String(2*(e.clientY-box.top)/box.height-1))
 }} onPointerLeave={e=>{
   e.currentTarget.style.removeProperty('--sky-x')
   e.currentTarget.style.removeProperty('--sky-y')
 }}>
 <LabSky/>
 <div className="lesson-intro">
 <div className="eyebrow">{data.recent[t.id]?'이어서 학습하기':'오늘의 추천 학습'}</div>
 <GatherTitle title={t.title}/>
 <div className="meta">{group(t.category).title}<i/>{levels[t.level]}<i/><Clock3 size={15}/>약 {5+t.level*3}분</div>
 <a className="btn" href={'#/topic/'+t.id}>{data.recent[t.id]?'계속 학습하기':'학습 시작하기'}<ArrowRight size={17}/></a>
 {Object.hasOwn(simulations,t.id)&&<a className="try" href={'#/lab/'+t.id}><Play size={14}/>실습하기</a>}
 </div>
 <Desk/>
 </section>
 <Experiments/>
 <TrendPreview/>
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
 <section className="panel review">
 <div><a href={weak?(weak.kind==='결과 예측'?'#/lab/':'#/quiz/')+weak.id:'#/cards'} className="review-retry">
 <h2>{weak?'다시 풀어볼 문제':'오늘의 복습'}</h2><p>{weak?lookup(weak.id)?.title:due.length?due.length+'개 개념을 복습할 시간이에요.':'오늘 예정된 복습이 없어요.'}</p>
 <span className="more">{weak?weak.kind==='결과 예측'?'실습 다시 풀기':'오답 다시 풀기':due.length?'복습 시작':'플래시카드 연습'} <ArrowRight/></span></a>
 {weak&&<a className="more mt-2" href={'#/review/'+weak.id}>15분 맞춤 복습 <ArrowRight/></a>}
 </div>
 <svg width="68" viewBox="0 0 32 32" className="cards-art" shapeRendering="crispEdges" aria-hidden>
 <path fill="#172e28" d="M2 4h19v3h4v3h5v20H10v-3H6v-3H2z"/>
 <path fill="#ffcf57" d="M4 6h15v16H4z"/><path fill="#172e28" d="M6 7h18v18H6z"/>
 <path fill="#85bea2" d="M8 9h15v16H8z"/><path fill="#172e28" d="M10 10h19v19H10z"/>
 <path fill="#fffbec" d="M12 12h16v16H12z"/><path fill="#258558" d="M14 19h3v2h2v-2h2v-2h2v-2h3v3h-2v2h-2v2h-2v2h-3v-2h-3z"/></svg></section>
 </div>
 </div>
 <section><div className="between sectiontitle"><h2>빠른 시작</h2><a className="more" href="#/rehearse">면접 답변 비교 <ArrowRight/></a></div>
 <div className="quick">{([{id:'quiz',label:'퀴즈 풀기',icon:ListChecks,color:'var(--accent)'},{id:'lab',label:'시뮬레이터 실습',icon:Boxes,color:'var(--accent)'},{id:'interview',label:'모의 면접 시작',icon:Mic,color:'var(--accent)'}]).map(({id,label,icon:Icon,color})=><a key={id} href={'#/'+id} className="panel lift row" style={{'--color':color} as React.CSSProperties}><span className="tile"><Icon/></span>{label}<ChevronRight className="ml-auto" size={17}/></a>)}</div>
 </section>
 <section className="panel pad mt-6"><div className="between"><h2>전체 학습 진도</h2><a href="#/stats" className="more">통계 보기<ChevronRight/></a></div><p className="my-3">{topics.length}개 중 {done}개 완료 · 연속 학습 {streak}일</p><Progress value={done} max={topics.length}/></section>
 <section><div className="sectiontitle"><h2>최근 학습</h2></div>{recent.length?recent.map(item=><a className="panel row p-4 mb-2 lift" key={item.id} href={'#/topic/'+item.id}><BookOpen size={18}/>{item.title}<small className="ml-auto">{day(data.recent[item.id])}</small><Play size={15}/></a>):<a className="row muted" href="#/library"><Layers size={18}/>백과사전에서 첫 개념을 골라보세요.<ChevronRight size={14}/></a>}</section>
 </>
}
