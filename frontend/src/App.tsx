import {ReminderClock} from './Reminders'
import {NetworkStatus} from './Install'
import {PageMark,PageTitle} from './PageMark'
import {flushSync} from 'react-dom'
import './Motion.css'
import {lazy,useLayoutEffect, Suspense, useEffect,useRef,useState} from 'react'
import {Bell,Server,Armchair,Globe,LayoutDashboard,Map,Clock3,BookOpen,Boxes, ListChecks,Layers,NotebookPen,Mic,CalendarDays,Bookmark,TrendingUp,Settings,Sun,Moon,Menu,Search,PanelLeft,Flame,X,CornerDownLeft,ChevronRight,ChartNoAxesColumn} from 'lucide-react'
import Fuse from 'fuse.js'
import {Button} from './components/ui/button'
import {topics} from './content'
import {day,useLab} from './store'
import {lookup,group} from './catalog'
import Dashboard from './Dashboard'
const Library=lazy(()=>import('./Library'))
const Practice=lazy(()=>import('./Practice'))
const Trends=lazy(()=>import('./Trends'))
const Personal=lazy(()=>import('./Personal'))
const Roadmap=lazy(()=>import('./Roadmap'))
const InterviewCompare=lazy(()=>import('./InterviewCompare'))
const ReviewSession=lazy(()=>import('./ReviewSession'))
const DataCenter=lazy(()=>import('./DataCenter'))
const Workshop=lazy(()=>import('./Workshop'))
const InternetTrip=lazy(()=>import('./InternetTrip'))
const sections=[
 {label:'학습',items:[['home','대시보드',LayoutDashboard],['map','학습 로드맵',Map],['library','기술 백과사전',BookOpen],['lab','시뮬레이터',Boxes]]},
 {label:'실험실',items:[['datacenter','가상 데이터센터',Server],['workshop','개발자 작업실',Armchair],['journey','인터넷 여행',Globe]]},
 {label:'연습',items:[['quiz','퀴즈',ListChecks],['cards','플래시카드',Layers],['wrong','오답 노트',NotebookPen],['interview','모의 면접',Mic]]},
 {label:'관리',items:[['plan','학습 계획',CalendarDays],['saved','내 보관함',Bookmark],['stats','학습 통계',ChartNoAxesColumn],['trends','기술 트렌드',TrendingUp]]}
] as const
const pages=[...sections.flatMap(s=>[...s.items] as (readonly [string,string,typeof Map])[]),['settings','설정',Settings] as const,['rehearse','면접 답변 비교',Mic] as const,['review','15분 맞춤 복습',Clock3] as const]
const search=new Fuse(topics,{keys:['title','en','definition',{name:'terms',getFn:t=>Object.keys(t.terms)}],threshold:.32,ignoreLocation:true})
function Palette({close}:{close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [q,setQ]=useState('')
 const [pos,select]=useState(0)
 const items=[
 ...pages.filter(([,label])=>label.includes(q)).map(([id,label,Icon])=>({id,label,Icon,detail:'페이지'})),
 ...(q?search.search(q).map(r=>r.item):topics).map(t=>({id:'topic/'+t.id,label:t.title,Icon:group(t.category).icon,detail:t.en}))
 ]
 useEffect(()=>{ref.current?.showModal()},[])
 return <dialog ref={ref} onClose={close} onClick={e=>{if(e.target===ref.current)close()}} className="palette" aria-label="통합 검색">
 <div><label className="row p-4 border-b border-[var(--line)]"><Search/><input autoFocus className="flex-1 min-w-0 outline-none" placeholder="개념, 용어, 메뉴 검색" value={q} onChange={e=>{setQ(e.target.value);select(0)}} onKeyDown={e=>{
 if(e.nativeEvent.isComposing||!items.length)return
 if(e.key==='Enter'){location.hash='/'+items[pos].id;close()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault()
 const n=(pos+(e.key==='ArrowDown'?1:-1)+items.length)%items.length
 select(n)
 ref.current?.querySelectorAll('a')[n]?.scrollIntoView({block:'nearest'})
 }
 }}/><button aria-label="검색 닫기" onClick={close}><X/></button></label>
 <div className="p-2 max-h-[55dvh] overflow-auto">{!items.length&&<p className="empty">검색 결과가 없습니다.</p>}{items.map(({id,label,Icon,detail},i)=><a key={id} className={'row p-3 rounded-lg '+(i===pos?'selected':'')} href={'#/'+id} onClick={close} onMouseMove={()=>select(i)}><Icon size={18}/>{label}<small>{detail}</small>{i===pos&&<CornerDownLeft className="ml-auto" size={16}/>}</a>)}</div></div></dialog>
}
function preference(key:string){
 try{return localStorage.getItem(key)}catch{return null}
}
function remember(key:string,value:string){
 try{localStorage.setItem(key,value)}catch{return}
}
export default function App(){
 const [hash,route]=useState(location.hash)
 const [open,toggle]=useState(false)
 const [mini,collapse]=useState(()=>preference('mini')==='1')
 const [dark,theme]=useState(()=>preference('theme')==='dark')
 const [palette,searching]=useState(false)
 const {data,error,ready}=useLab()
 const [raw,id]=hash.slice(2).split('/')
 const page=(raw==='topic'||pages.some(([p])=>p===raw))?raw:'home'
 const name=pages.find(([p])=>p===page)?.[1]??lookup(id)?.title??'학습'
 useEffect(()=>{
 function change(){route(location.hash);toggle(false);searching(false);window.scrollTo(0,0)}
 function key(e:KeyboardEvent){
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searching(v=>!v)}
 if(e.key==='Escape')toggle(false)
 }
 addEventListener('hashchange',change); addEventListener('keydown',key)
 return ()=>{removeEventListener('hashchange',change);removeEventListener('keydown',key)}
 },[])
 useEffect(()=>{document.title=name+' · CS Lab'},[name])
 useLayoutEffect(()=>{document.documentElement.classList.toggle('dark',dark);remember('theme',dark?'dark':'light')},[dark])
 const days=new Set([...data.sessions,...data.attempts,...data.interviews,...Object.values(data.completed).map(at=>({at}))].map(s=>day(s.at)))
 const [now]=useState(Date.now)
 const date=new Date(now)
 if(!days.has(day(+date)))date.setDate(date.getDate()-1)
 let streak=0
 while(days.has(day(+date))){streak++;date.setDate(date.getDate()-1)}
 const selected=page==='topic'?'library':page==='review'?'wrong':page==='rehearse'?'interview':page
 function switchTheme(button:HTMLButtonElement){
   const toggleTheme=()=>theme(value=>!value)
   if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){
     toggleTheme()
     return
   }
   const box=button.getBoundingClientRect()
   document.documentElement.style.setProperty('--theme-origin',`${box.left+box.width/2}px ${box.top+box.height/2}px`)
   document.startViewTransition(()=>flushSync(toggleTheme))
 }
 const Theme=dark?Sun:Moon
 return <div className={`shell ${open?'open':''} ${mini?'mini':''}`}>
 {open&&<button className="scrim" onClick={()=>toggle(false)} aria-label="메뉴 닫기"/>}
 <aside className="sidebar">
 <a href="#/home" className="brand" aria-label="CS Lab" onClick={()=>toggle(false)}><img src={import.meta.env.BASE_URL+'lab.svg'} alt="" width="34"/><span>CS Lab</span></a>
 <nav>{sections.map(s=><div key={s.label}><div className="navlabel">{s.label}</div>{s.items.map(([p,label])=><a key={p} href={'#/'+p} title={label} onClick={()=>toggle(false)} aria-current={selected===p?'page':undefined}><PageMark page={p}/><span>{label}</span>{p==='wrong'&&Object.values(data.wrong).some(w=>!w.resolved)&&<b>{Object.values(data.wrong).filter(w=>!w.resolved).length}</b>}</a>)}</div>)}</nav>
 <a href="#/settings" className="config" title="설정" aria-current={selected==='settings'?'page':undefined} onClick={()=>toggle(false)}><PageMark page="settings"/><span>설정</span></a>
 </aside>
 <div className="stage">
 <header className="top">
 <Button variant="ghost" size="icon" className="desktop" aria-label="사이드바 전환" onClick={()=>{collapse(!mini);remember('mini',mini?'0':'1')}}><PanelLeft size={19}/></Button>
 <Button variant="ghost" size="icon" className="hamburger" aria-label="메뉴 열기" onClick={()=>toggle(true)}><Menu size={21}/></Button>
 <button className="search" aria-label="통합 검색" onClick={()=>searching(true)}><Search size={18}/><span>개념, 용어, 메뉴 검색</span><kbd>{/Mac/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
 <a href="#/stats" className="streak" title="연속 학습 일수"><Flame size={19} fill="#ff933b" color="#ff842b"/>{streak}일 연속</a>
 <Button size="icon" variant="ghost" aria-label={dark?'라이트 모드':'다크 모드'} onClick={e=>switchTheme(e.currentTarget)}><Theme size={21}/></Button>
 <a href="#/settings" aria-label="앱 설치와 복습 알림" title="앱 설치와 복습 알림" className="avatar"><Bell size={19}/></a>
 </header>
 <NetworkStatus/>
 <ReminderClock/>
 {error&&<p role="alert" className="p-4 bg-red-100 text-red-900">{error}</p>}
 {!ready?(!error&&<p className="empty">학습 기록을 불러오는 중…</p>):<main key={hash}>
 {page==='home'?<Dashboard streak={streak}/>:<>
 {page!=='topic'&&page!=='map'&&<div className="between heading"><PageTitle page={page} title={name}/><a className="crumb" href="#/home">대시보드 <ChevronRight size={14}/></a></div>}
 <Suspense fallback={<p className="empty">불러오는 중…</p>}>
 {['library','topic','lab','saved'].includes(page)?<Library page={page} id={id}/>:page==='map'?<Roadmap id={id}/>:['quiz','cards','wrong','interview'].includes(page)?<Practice page={page} id={id}/>:page==='review'?<ReviewSession id={id}/>:page==='rehearse'?<InterviewCompare id={id}/>:
 page==='datacenter'?<DataCenter/>:page==='workshop'?<Workshop/>:page==='journey'?<InternetTrip/>:page==='trends'?<Trends/>:<Personal page={page}/>}
 </Suspense></>}
 </main>}
 </div>
 {palette&&<Palette close={()=>searching(false)}/>}
 </div>
}
