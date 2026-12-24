import { useState, type FormEvent } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowUp, ArrowDown, Download, Upload, CheckCircle2, Circle } from 'lucide-react'
import { groups, levels, pathFor } from './catalog'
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
function dayNumber(at:number) {
  const d = new Date(at)
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) / 86400000
}

function Stats() {
  const {data} = useLab()
  const [period,setPeriod] = useState(7)
  const [now] = useState(() => Date.now())
  const totals = new Map<string,number>()
  for (const s of data.sessions) {
    const date = day(s.at)
    totals.set(date, (totals.get(date) ?? 0) + s.seconds)
  }
  const chart = Array.from({length:period},(_,i) => {
    const at = addDays(now, i+1-period)
    return {label:dateLabel(at), minutes: Math.round((totals.get(day(at)) ?? 0)/6)/10}
  })
  const correct = data.attempts.filter(a=>a.correct).length
  const seconds = data.sessions.reduce((sum,s) => sum+s.seconds,0)
  const mistakes = topics.filter(t => data.wrong[t.id] && !data.wrong[t.id].resolved)
    .map(t => ({t, count:data.attempts.filter(a => a.id===t.id && !a.correct).length}))
    .sort((a,b) => b.count-a.count)
  return <>
    <div className="ps-summary">
      {[
        ['누적 학습 시간',Math.floor(seconds/3600)+'시간 '+Math.floor(seconds%3600/60)+'분'],
        ['퀴즈 정답률',percent(correct,data.attempts.length)],
        ['미해결 오답 주제',mistakes.length+'개'],
      ].map(([title,value]) => <div key={title} className="panel pad"><small>{title}</small><strong>{value}</strong></div>)}
    </div>
    <section className="panel pad stack">
      <div className="between"><h2>일별 학습 시간</h2>
        <div className="row">{[7,30].map(n => <button key={n} className={n===period?'btn':'btn secondary'}
          aria-pressed={n===period} onClick={() => setPeriod(n)}>{n===7?'주간':'월간'}</button>)}</div></div>
      <p>오늘까지 {period}일 · 학습 화면에서 기록한 시간(분)</p>
      {chart.some(c => c.minutes > 0) ? <div className="ps-chart">
        <ResponsiveContainer width="100%" height={225}>
          <BarChart data={chart}>
            <XAxis dataKey="label" minTickGap={20} axisLine={false} tickLine={false}/>
            <YAxis width={34} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{background:'var(--paper)',border:'1px solid var(--line)'}} cursor={{fill:'var(--soft)'}}/>
            <Bar dataKey="minutes" name="학습 시간" unit="분" fill="var(--accent)" radius={[5,5,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
        <details><summary>일별 학습 시간 표 보기</summary>{chart.map(c=><p key={c.label}>{c.label} · {c.minutes}분</p>)}</details>
      </div> : <p className="ps-empty">이 기간의 학습 시간이 아직 없어요. <a href="#/library">주제 찾기 →</a></p>}
    </section>
    <section className="panel pad stack">
      <h2>분야별 진도와 이해도</h2><p>스스로 채점한 문항을 포함한 누적 퀴즈 정답률이에요.</p>
      {groups.map(g => {
        const lessons = topics.filter(t => t.category===g.id)
        const taken = data.attempts.filter(a => lessons.some(t => t.id===a.id))
        const done = lessons.filter(t => data.completed[t.id]).length
        const wins = taken.filter(a=>a.correct).length
        return <div className="ps-group" key={g.id}>
          <strong>{g.title}</strong>
          <progress aria-label={g.title+' 진도'} style={{accentColor:g.color}} value={done} max={lessons.length || 1}/>
          <span>{done} / {lessons.length}개 완료</span><span>{taken.length ? wins+' / '+taken.length+' 정답 · ' : ''}{percent(wins,taken.length)}</span>
        </div>
      })}
    </section>
    <section className="panel pad stack">
      <h2>우선 복습할 개념</h2>
      {!mistakes.length && <p>복습이 필요한 오답이 생기면 여기에 표시해요.</p>}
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
    <p>저장하면 학습 기록을 유지하고 직접 조정한 순서를 초기화해요.</p>
    {message && <div role="status">{message} <a href="#/plan">계획 보기 →</a></div>}
  </section>
}

function Plan() {
  const {data,update} = useLab()
  const {plan} = data
  const [view,setView] = useState('주간')
  const [message,setMessage] = useState('')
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
  const weights = order.map(t=>Math.max(1,t.level-plan.level+2) + Number(t.category===focus))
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
    const ids=order.map(t=>t.id)
    const target=i+step
    ;[ids[i],ids[target]]=[ids[target],ids[i]]
    const next={...plan,order:ids}
    if(pathFor({...data,plan:next})[target].id!==ids[target]){
      setMessage('선수 학습을 먼저 마치도록 순서를 유지했어요.')
      return
    }
    update({plan:next})
    setMessage('순서를 저장했어요.')
  }
  const buckets:Record<string, typeof days>={}
  for (const d of days) (buckets[d.label] ??= []).push(d)
  return <>
    <section className="panel pad stack">
      <div className="between"><h2>{plan.role} · {plan.weeks}주 과정</h2><a href="#/settings">목표 변경 →</a></div>
      <p>{day(plan.start)}부터 {total}일 · 하루 {plan.minutes}분 · 총 {Math.floor(budget/60)}시간 {budget%60}분</p>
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
        return <div className="ps-task" key={d.date+id}>
          {done ? <CheckCircle2 aria-label="완료" color="var(--accent)" size={18}/> : <Circle aria-label="예정" size={18}/>}
          <span>{d.date.slice(5).replace('-','/')}</span>
          <a href={'#/'+page+'/'+id}>{t.title} · {page==='topic'?'개념':page==='quiz'?'퀴즈':'카드'}</a>
          {page==='topic' && <div className="row">
            <button aria-label={t.title+' 앞당기기'} disabled={!i} onClick={()=>move(i,-1)}><ArrowUp size={18}/></button>
            <button aria-label={t.title+' 뒤로'} disabled={i===order.length-1} onClick={()=>move(i,1)}><ArrowDown size={18}/></button>
          </div>}
        </div>
      }))}
    </details>)}
  </>
}

function parseBackup(input:string) {
  const data = schema.strict().parse(JSON.parse(input))
  const {plan} = data
  const end = new Date(plan.date+'T12:00')
  const duration = plan.date ? dayNumber(end.getTime())-dayNumber(plan.start)+1 : plan.weeks*7
  if (!groups.some(g => g.id===plan.priority) || !plan.role.trim() || !Number.isFinite(duration) ||
    duration<1 || duration>728 || (!!plan.date && day(end.getTime())!==plan.date) || !Number.isFinite(addDays(plan.start,duration-1))) {
    throw new Error('학습 계획의 형식을 확인하세요.')
  }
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
    try {
      const next=parseBackup(await file.text())
      const summary = '퀴즈 '+next.attempts.length+'회 · 메모 '+Object.keys(next.notes).length+'개 · 면접 '+next.interviews.length+'회'
      if (!window.confirm(summary+'\n이 파일로 현재 브라우저의 학습 데이터 전체를 교체할까요? 기존 기록을 유지하려면 취소 후 먼저 백업하세요.')) {
        setNotice('가져오기를 취소했어요.')
        return
      }
      await restoreBackup(next)
      refresh()
      setNotice('학습 데이터를 불러왔어요. '+summary)
    } catch {
      setNotice('파일을 불러오지 못했습니다. 백업 형식과 브라우저 저장 공간을 확인하세요.')
    } finally {
      setReading(false)
    }
  }
  return <section className="panel pad stack">
    <h2>학습 기록 백업</h2>
    <p>기록은 이 브라우저의 IndexedDB에 저장해요. 브라우저를 바꾸거나 사이트 데이터를 지우기 전에 메모와 면접 답변이 담긴 JSON 파일을 보관하세요.</p>
    <div className="row">
      <button className="btn" onClick={download}><Download size={17}/> JSON 내보내기</button>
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
