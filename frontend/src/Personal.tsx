import {dayNumber,weeklySkills} from './weekly'
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowUp, ArrowDown, Download, Upload, CheckCircle2, Circle } from 'lucide-react'
import { groups, levels, pathFor, lookup } from './catalog'
import { topics } from './content'
import { day, schema, useLab, restoreBackup } from './store'
import './Personal.css'

const percent = (n:number,total:number) => total ? Math.round(n/total * 100)+'%' : '기록 없음'
const dateLabel = (at:number) => new Date(at).toLocaleDateString('ko-KR', {month:'short', day:'numeric'})
function addDays(at:number, count:number) {
  const d = new Date(at)
  d.setDate(d.getDate()+count)
  return d.getTime()
}
function durationText(seconds:number) {
  const hours=Math.floor(seconds/3600)
  const minutes=Math.floor(seconds%3600/60)
  return [hours && hours+'시간',minutes && minutes+'분',seconds%60 && seconds%60+'초'].filter(Boolean).join(' ') || '0분'
}

function Stats() {
  const {data} = useLab()
  const [monthly,setMonthly] = useState(false)
  const [now] = useState(() => Date.now())
  const [month,setMonth] = useState(() => day(now).slice(0,7))
  const {missed,recovered,explained}=weeklySkills(data,now)
  const totals = new Map<string,number>()
  let seconds=0
  for (const s of data.sessions) {
    const end = new Date(s.at)
    const midnight = end.setHours(0,0,0,0)
    // 세션의 at은 시작 시각이 아니라 마지막 기록 시각이다.
    const after = Math.min(s.seconds, Math.floor((s.at-midnight)/1000))
    const date = day(s.at)
    totals.set(date, (totals.get(date) ?? 0) + after)
    if (after<s.seconds) {
      const previous=day(midnight-1)
      totals.set(previous,(totals.get(previous) ?? 0)+s.seconds-after)
    }
    seconds+=s.seconds
  }
  const start = monthly ? new Date(month+'-01T12:00') : new Date(addDays(now,-6))
  const length = monthly ? new Date(start.getFullYear(),start.getMonth()+1,0).getDate() : 7
  const points = Array.from({length},(_,i) => {
    const at = addDays(start.getTime(),i)
    return {label:dateLabel(at), seconds:totals.get(day(at)) ?? 0}
  })
  const minutes = points.some(p => p.seconds>=60)
  const chart = points.map(p => ({...p,time:minutes?p.seconds/60:p.seconds}))
  const periodSeconds = points.reduce((sum,p)=>sum+p.seconds,0)
  const correct = data.attempts.filter(a=>a.correct).length
  const mistakes = topics.filter(t => data.wrong[t.id] && !data.wrong[t.id].resolved)
    .map(t => ({t, count:data.attempts.filter(a => a.id===t.id && !a.correct).length}))
    .sort((a,b) => b.count-a.count)
  const first=pathFor(data).find(t=>!data.completed[t.id]) ?? topics[0]
  return <>
    <section className="panel pad stack">
      <div className="between"><h2>주간 실력 점검</h2><small>최근 7일 · {dateLabel(addDays(now,-6))} – {dateLabel(now)}</small></div>
      <div className="skill-week">
        <div><h3>틀린 개념 · {missed.size}</h3>
          {!missed.size&&<p>이번 주 오답이 없습니다.</p>}
          {[...missed].map(id=><a key={id} href={(data.wrong[id]&&!data.wrong[id].resolved?'#/review/':'#/quiz/')+id}>{lookup(id)?.title} ↗</a>)}
        </div>
        <div><h3>다른 날 다시 맞힌 개념 · {recovered.size}</h3>
          {!recovered.size&&<p>마지막 오답 다음 날부터 다시 맞히면 표시됩니다.</p>}
          {[...recovered].map(id=><a key={id} href={'#/topic/'+id}>{lookup(id)?.title} ↗</a>)}
        </div>
        <div><h3>면접에서 설명한 개념</h3>
          <p>원리, 예시, 한계에 대한 최근 자가 점검</p>
          {[...explained].map(([id,score])=><a key={id} href={'#/rehearse/'+id}>{lookup(id)?.title}　{score}</a>)}
          <a href="#/rehearse">면접 답변 비교하기 →</a>
        </div>
      </div>
    </section>
    <div className="ps-summary">
      {[
        ['누적 학습 시간',durationText(seconds)],
        ['퀴즈 정답률',percent(correct,data.attempts.length)],
        ['미해결 오답 주제',mistakes.length+'개'],
      ].map(([title,value]) => <div key={title} className="panel pad"><small>{title}</small><strong>{value}</strong></div>)}
    </div>
    <section className="panel pad stack">
      <div className="between"><h2>일별 학습 시간</h2>
        <div className="row">{['주간','월간'].map((name,i) => <button key={name} className={(i===1)===monthly?'btn':'btn secondary'}
          aria-pressed={(i===1)===monthly} onClick={() => setMonthly(i===1)}>{name}</button>)}</div></div>
      <div className="row">
        {monthly && <input className="field" type="month" aria-label="조회 월" min="1970-01" pattern="[0-9]{4}-(0[1-9]|1[0-2])" max={day(now).slice(0,7)} value={month}
          onChange={e=>{if(e.target.value && e.target.validity.valid) setMonth(e.target.value)}}/>}
        <p className="ps-period" key={monthly?month:"week"}>{monthly ? month : '최근 7일'} · 합계 {durationText(periodSeconds)} · 활동일 {points.filter(p=>p.seconds).length}일</p>
      </div>
      {periodSeconds ? <div className="ps-chart">
        <ResponsiveContainer width="100%" height={225}>
          <BarChart data={chart}>
            <XAxis dataKey="label" minTickGap={14} axisLine={false} tickLine={false}/>
            <YAxis width={46} unit={minutes?'분':'초'} axisLine={false} tickLine={false}/>
            <Tooltip formatter={(_,__,item)=>[durationText(item.payload.seconds),'학습 시간']}
              contentStyle={{background:'var(--paper)',border:'1px solid var(--line)'}} cursor={{fill:'var(--soft)'}}/>
            <Bar animationDuration={420} animationEasing="ease-out" dataKey="time" fill="var(--accent)" radius={[5,5,0,0]} maxBarSize={58}/>
          </BarChart>
        </ResponsiveContainer>
        <details><summary>일별 학습 시간 표 보기</summary>{chart.map(c=><p key={c.label}>{c.label} · {durationText(c.seconds)}</p>)}</details>
      </div> : <div className="ps-empty">
        <h3>{seconds ? '선택한 기간에는 학습 기록이 없어요' : first.title+'부터 시작해 보세요'}</h3>
        <p>개념을 읽거나 시뮬레이터를 사용하면 화면이 보이는 동안의 시간을 기록해요.</p>
        <a href={'#/topic/'+first.id}>{first.title} 학습하기 →</a>
      </div>}
    </section>
    <section className="panel pad stack">
      <h2>분야별 진도와 이해도</h2><p>스스로 채점한 문항을 포함한 누적 퀴즈 정답률이에요. 미해결 오답이 많은 개념부터 다시 풀 수 있어요.</p>
      {groups.map(g => {
        const lessons = topics.filter(t => t.category===g.id)
        const taken = data.attempts.filter(a => lessons.some(t => t.id===a.id))
        const done = lessons.filter(t => data.completed[t.id]).length
        const wins = taken.filter(a=>a.correct).length
        const weak=mistakes.find(({t})=>t.category===g.id)?.t
        const target=weak ?? lessons.find(t=>data.completed[t.id] && !taken.some(a=>a.id===t.id)) ??
          lessons.find(t=>!taken.some(a=>a.id===t.id)) ?? lessons[0]
        return <div className="ps-group" key={g.id}>
          <strong>{g.title}</strong>
          <progress aria-label={g.title+' 진도'} style={{accentColor:g.color}} value={done} max={lessons.length || 1}/>
          <span>{done} / {lessons.length}개 완료</span><span>{taken.length ? wins+' / '+taken.length+' 정답 · ' : ''}{percent(wins,taken.length)}</span>
          {target && <a className="ps-training" href={'#/quiz/'+target.id} aria-label={g.title+' · '+target.title+' 문제 풀기'}>
            {weak?'보충 문제':'개념 점검'} →
          </a>}
        </div>
      })}
    </section>
    <section className="panel pad stack">
      <h2>우선 복습할 개념</h2>
      {!mistakes.length && <p>{data.attempts.length?'미해결 오답이 없어요. ':'퀴즈에서 틀린 주제를 오답 횟수 순서로 모아드려요. '}
        <a className="ps-training" href="#/quiz">맞춤 퀴즈 풀기 →</a></p>}
      {mistakes.slice(0,5).map(({t,count}) => <a className="between" key={t.id} href={'#/quiz/'+t.id}>
        <b>{t.title}</b><span>{count}회 오답 · 보충 문제 →</span>
      </a>)}
    </section>
  </>
}

function Goals() {
  const {data,update} = useLab()
  const {plan} = data
  const [today] = useState(() => day(Date.now()))
  const [message,setMessage] = useState('')
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    const start = Date.now()
    const date = String(fields.get('date'))
    const duration = date ? dayNumber(new Date(date+'T12:00').getTime()) - dayNumber(start)+1 : 84
    if (duration < 1 || duration>728) {
      setMessage('목표일은 오늘부터 104주 이내로 정해 주세요.')
      return
    }
    const next = schema.shape.plan.safeParse({
      role:String(fields.get('role')).trim(), priority:String(fields.get('priority')), level:Number(fields.get('level')),
      date, minutes:Number(fields.get('minutes')), start, weeks:Math.ceil(duration/7), order:[]
    })
    if (!next.success || !next.data.role) {
      setMessage('목표 직무와 학습 조건을 확인해 주세요.')
      return
    }
    const keys=['role','priority','level','date','minutes'] as const
    if (keys.every(k=>plan[k]===next.data[k]) && day(plan.start)===today) {
      setMessage('같은 조건의 학습 계획이 있어 직접 조정한 순서까지 유지했어요.')
      return
    }
    update({plan:next.data})
    setMessage('오늘부터 '+next.data.weeks+'주 계획을 만들었어요.')
  }
  return <section className="panel pad stack">
    <h2>학습 목표</h2>
    <form className="ps-form" onSubmit={submit}>
      <label>목표 직무<input required className="field" maxLength={80} name="role" defaultValue={plan.role}/></label>
      <label>현재 수준<select className="field" name="level" defaultValue={plan.level}>
        {levels.slice(1).map((l,i)=><option key={l} value={i+1}>{l}</option>)}
      </select></label>
      <label>취업 목표일 · 비워 두면 12주<input type="date" className="field" name="date" defaultValue={plan.date} min={today}/></label>
      <label>하루 학습 시간(분)<input className="field" required type="number" name="minutes" min={1} max={1440} defaultValue={plan.minutes}/></label>
      <label>우선 학습 분야<select className="field" name="priority" defaultValue={plan.priority}>
        {groups.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}
      </select></label>
      <button className="btn">저장하고 계획 재생성</button>
    </form>
    <p>목표를 변경하면 학습 기록을 유지하고 직접 조정한 순서를 초기화해요.</p>
    {message && <div role="status">{message} <a href="#/plan">계획 보기 →</a></div>}
  </section>
}

const projects:Record<string,string>={
  stack:'검색 화면의 작업 기록을 두 스택으로 나눠 실행 취소와 다시 실행을 만들어 보세요.',
  dns:'개발자 도구의 네트워크 탭에서 첫 요청과 재방문 시 이름 조회 시간을 비교하세요.',
  http:'fetch 요청이 대기 중이거나 실패했을 때의 화면을 만들고, 404 응답과 네트워크 오류를 구분하세요.',
  api:'검색창에 연속으로 입력해 보세요. 늦게 도착한 이전 응답이 최신 결과를 덮지 않게 해 보세요.',
  index:'검색 필터와 정렬 조건을 SQL로 옮기고, 실행 계획에서 인덱스를 쓰는지 확인하세요.',
  cache:'검색 결과의 캐시가 언제 만료되고 화면이 언제 새로고침돼야 할지 정하세요.',
  auth:'로그아웃 직후 화면에 남은 데이터를 지우고, 서버가 다음 요청을 거절하는지 확인하세요.',
  deploy:'브라우저에서 새 버전으로 바뀐 파일을 확인하고 이전 버전으로 되돌리는 절차를 적어 보세요.',
}
function Plan() {
  const {data,update} = useLab()
  const {plan} = data
  const [view,setView] = useState('주간')
  const [message,setMessage] = useState('')
  const moving=useRef<{id:string,top:number,step:number}|null>(null)
  useLayoutEffect(()=>{
    const change=moving.current
    if (!change) return
    moving.current=null
    const row=document.getElementById('ps-topic-'+change.id)
    if (!row) return
    const group=row.closest('details')
    if (group) group.open=true
    const arrows=row.querySelectorAll('button')
    const arrow=arrows[change.step<0?0:1]
    const focus=arrow.disabled?arrows[change.step<0?1:0]:arrow
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const dy=change.top-row.getBoundingClientRect().top
      row.animate([
        {transform:'translateY('+Math.max(-160,Math.min(160,dy))+'px)',background:'var(--soft)'},
        {transform:'translateY(0)',background:'transparent'}
      ],{duration:340,easing:'cubic-bezier(.17,.78,.26,1)'})
    }
    focus.focus()
  },[plan.order])
  const order = pathFor(data)
  const total = plan.date ? dayNumber(new Date(plan.date+'T12:00').getTime())-dayNumber(plan.start)+1 : plan.weeks*7
  const [today] = useState(() => day(Date.now()))
  if (!Number.isFinite(total) || total<1 || total>728) return <Goals/>
  const budget = total * plan.minutes
  const focus = [
    {match:/AI|머신러닝|데이터/i, category:'AI'},
    {match:/클라우드|devops|SRE|인프라/i, category:'Cloud'},
    {match:/보안|security/i, category:'Security'},
    {match:/백엔드|서버|backend/i, category:'Backend'},
    {match:/아키텍|시스템 설계/i, category:'Architecture'},
  ].find(r=>r.match.test(plan.role))?.category
  const fullStack=/풀\s*스택|full[ -]?stack/i.test(plan.role)
  const weights = order.map(t=>Math.max(1,t.level-plan.level+2) + Number(fullStack?Object.hasOwn(projects,t.id):t.category===focus))
  const sum = weights.reduce((a,b)=>a+b,0)
  const days = Array.from({length:total},(_,i) => {
    const date = day(addDays(plan.start,i))
    const label = view==='일간' ? date : view==='주간' ? Math.floor(i/7)+1+'주차' : date.slice(0,7)
    return {date,label,tasks:[] as {page:string,id:string}[]}
  })
  let elapsed=0
  order.forEach((t,i)=>{
    const first=Math.floor(elapsed*total/sum)
    elapsed+=weights[i]
    const last=Math.floor(elapsed*total/sum)
    days[first].tasks.push({page:'topic',id:t.id})
    for(let j=first+1;j<last;j++) days[j].tasks.push({page:j===last-1?'quiz':'cards',id:t.id})
  })
  function move(i:number, step:number) {
    const row=document.getElementById('ps-topic-'+order[i].id)!
    const ids=order.map(t=>t.id)
    const target=i+step
    ;[ids[i],ids[target]]=[ids[target],ids[i]]
    const next={...plan,order:ids}
    if(pathFor({...data,plan:next}).some((t,index)=>t.id!==ids[index])){
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        row.animate({transform:['none','translateX(-4px)','translateX(3px)','none']},200)
      setMessage('선수 학습을 먼저 마치도록 순서를 유지했어요.')
      return
    }
    moving.current={id:order[i].id,step,top:row.getBoundingClientRect().top}
    update({plan:next})
    setMessage('순서를 저장했어요.')
  }
  const buckets:Record<string, typeof days>={}
  for (const d of days) (buckets[d.label] ??= []).push(d)
  return <>
    <section className="panel pad stack">
      <div className="between"><h2>{plan.role} · {plan.weeks}주 과정</h2><a href="#/settings">목표 변경 →</a></div>
      <p>{day(plan.start)}부터 {total}일 · 하루 {plan.minutes}분 · 총 {Math.floor(budget/60)}시간 {budget%60}분</p>
      {fullStack?<p>풀스택 실습 · 검색 화면에서 API, 데이터베이스, 배포까지 이어지는 과제 {Object.keys(projects).length}개가 개념 학습일에 포함돼요.</p>:
        <button className="btn secondary justify-self-start" onClick={()=>{update({plan:{...plan,role:'풀스택 개발자'}});setMessage('기존 순서와 목표일을 유지하고 풀스택 실습을 반영했어요.')}}>풀스택 개발자로 전환</button>}
      {budget < order.length*10 && <p>주제당 평균 학습 시간이 10분 미만이에요. 긴 단원은 학습 시간을 늘리거나 목표일을 조정할 수 있어요.</p>}
      <p>선수 지식을 먼저 배치하고, 현재 수준보다 어려운 개념과 직무 관련 분야에 시간을 더 배정해요. 화살표로 순서를 바꿀 수 있어요.</p>
      <div className="row">{['일간','주간','월간'].map(v=><button key={v} aria-pressed={v===view} className={v===view?'btn':'btn secondary'} onClick={()=>setView(v)}>{v}</button>)}</div>
      <div role="status">{message}</div>
    </section>
    {Object.entries(buckets).map(([label,entries])=>entries && <details className="panel pad" key={label} open={entries.some(d=>d.date===today)}>
      <summary>{label} · {entries.length*plan.minutes}분 · {entries.reduce((n,d)=>n+d.tasks.length,0)}개 활동</summary>
      {entries.flatMap(d=>d.tasks.map(({page,id})=>{
        const i=order.findIndex(t=>t.id===id)
        const t=order[i]
        const review=data.reviews[id]
        const done=page==='topic' ? data.completed[id] : page==='quiz'
          ? data.attempts.some(a=>a.id===id && a.correct)
          : review && day(review.due-(review.days*86400000 || 600000))>=d.date
        return <div className="ps-task" key={d.date+id} id={page==='topic'?'ps-topic-'+id:undefined}>
          {done ? <CheckCircle2 aria-label="완료" color="var(--accent)" size={18}/> : <Circle aria-label="예정" size={18}/>}
          <span>{d.date.slice(5).replace('-','/')}</span>
          <a href={'#/'+page+'/'+id}>{t.title} · {page==='topic'?'개념':page==='quiz'?'퀴즈':'카드'}{page==='topic'&&fullStack&&projects[id]&&<small className="block mt-1">실습 · {projects[id]}</small>}</a>
          {page==='topic' && <div className="row">
            <button aria-label={t.title+' 앞당기기'} disabled={!i} onClick={()=>move(i,-1)}><ArrowUp size={18}/></button>
            <button aria-label={t.title+' 뒤로'} disabled={i===order.length-1} onClick={()=>move(i,1)}><ArrowDown size={18}/></button>
          </div>}
        </div>
      }))}
    </details>)}
  </>
}

class BackupError extends Error {}

function parseBackup(input:string) {
  const result = schema.strict().safeParse(JSON.parse(input))
  if (!result.success) throw new BackupError('CS Lab 버전 1 백업의 항목이나 기록 형식이 맞지 않아요.')
  const data = result.data
  const {plan} = data
  const end = new Date(plan.date+'T12:00')
  const duration = plan.date ? dayNumber(end.getTime())-dayNumber(plan.start)+1 : plan.weeks*7
  if (!groups.some(g => g.id===plan.priority) || !plan.role.trim() || !Number.isFinite(duration) ||
    duration<1 || duration>728 || (!!plan.date && day(end.getTime())!==plan.date) || !Number.isFinite(addDays(plan.start,duration-1))) {
    throw new BackupError('학습 계획의 직무, 분야 또는 날짜를 확인해 주세요.')
  }
  if (new Set(plan.order).size!==plan.order.length) {
    throw new BackupError('학습 순서에 같은 강의가 두 번 이상 포함돼 있어요.')
  }
  const ids = new Set(topics.map(t=>t.id))
  const references = [
    ...data.interviews.flatMap(i=>i.comparison?[i.comparison.id]:[]),
    ...plan.order,...data.bookmarks,...data.sessions.map(s=>s.id),...data.attempts.map(a=>a.id),
    ...[data.completed,data.recent,data.notes,data.highlights,data.wrong,data.reviews].flatMap(map=>Object.keys(map))
  ]
  if (references.some(id=>!ids.has(id))) throw new BackupError('현재 교재에 없는 강의가 포함돼 있어요. 백업 버전을 확인해 주세요.')
  return data
}

function Backup({refresh}:{refresh:()=>void}) {
  const {data} = useLab()
  const [notice,setNotice] = useState('')
  const [reading,setReading] = useState(false)
  function download() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url
    a.download='cs-lab-'+day(Date.now())+'.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),10000)
  }
  async function restore(file:File) {
    setReading(true)
    setNotice('')
    let saving=false
    try {
      if (!file.size) throw new BackupError('선택한 파일이 비어 있어요.')
      const next=parseBackup(await file.text())
      const before=Object.keys(data.completed).length
      const after=Object.keys(next.completed).length
      const summary = '완료 강의 '+after+'개 · 퀴즈 '+next.attempts.length+'회 · 메모 '+Object.keys(next.notes).length+'개 · 면접 '+next.interviews.length+'회'
      if (!window.confirm('현재 기록 · 완료 강의 '+before+'개 · 퀴즈 '+data.attempts.length+'회\n가져올 파일 · '+summary+'\n이 파일로 현재 브라우저의 학습 데이터 전체를 교체할까요? 기존 기록을 유지하려면 취소 후 먼저 백업하세요.')) {
        setNotice('가져오기를 취소했어요.')
        return
      }
      saving=true
      await restoreBackup(next)
      refresh()
      setNotice('학습 데이터를 불러왔어요. '+summary)
    } catch (error) {
      const reason = saving ? '브라우저 저장 공간과 사이트 저장 권한을 확인해 주세요.' :
        error instanceof BackupError ? error.message :
        error instanceof SyntaxError ? 'JSON 문법을 확인해 주세요. 내보낸 원본 파일을 선택해 주세요.' :
        '파일을 읽지 못했어요. 다시 선택해 주세요.'
      setNotice(reason+' 기존 학습 기록을 유지했어요.')
    } finally {
      setReading(false)
    }
  }
  return <section className="panel pad stack">
    <h2>학습 기록 백업</h2>
    <p>기록은 이 브라우저의 IndexedDB에 저장해요. 브라우저를 바꾸거나 사이트 데이터를 지우기 전에 메모와 면접 답변이 담긴 JSON 파일을 보관하세요.</p>
    <div className="row">
      <button className="btn" disabled={reading} onClick={download}><Download size={17}/> JSON 내보내기</button>
      <label className="btn secondary ps-import"><Upload size={17}/> {reading?'확인 중…':'JSON 가져오기'}
        <input type="file" aria-label="JSON 가져오기" accept=".json,application/json" disabled={reading} onChange={e=>{
          const file=e.target.files?.[0]
          e.target.value=''
          if(file) void restore(file)
        }}/>
      </label>
    </div>
    <p role="status">{notice}</p>
  </section>
}

export default function Personal({page}:{page:string}) {
  const [version,setVersion] = useState(0)
  return <div className="personal stack">
    {page==='stats'?<Stats/>:page==='plan'?<Plan/>:<><Goals key={version}/><Backup refresh={()=>setVersion(version+1)}/></>}
  </div>
}
