import {useEffect,useRef,useState} from 'react'
import {ArrowRight,CheckCircle2,Clock3} from 'lucide-react'
import {topics,type Topic} from './content'
import {exercise,schedule} from './provider'
import {labs} from './simulations'
import {useLab,type Data} from './store'
import predictions from './data/predictions.json'
import Diagram from './Diagram'
import Simulation from './Simulation'
import './ReviewSession.css'

const stages = [['원인 선택',2],['원리 확인',5],['변형 문제',5],['꼬리 질문',3]] as const
const causes = ['개념을 혼동했어요','단계 순서를 놓쳤어요','적용 조건을 놓쳤어요'] as const
const prompts = [
  '비슷한 용어가 어떤 점에서 다른지 확인해 보세요.',
  '앞 단계에서 바뀐 정보가 다음 단계에서 어떻게 쓰이는지 확인해 보세요.',
  '예시가 성립하는 조건과 조건이 달라졌을 때의 결과를 비교해 보세요.',
]

function variant(topic:Topic,cause:number,previous:string|undefined,turn:number){
  if(cause===1){
    const index=1+turn%(topic.steps.length-1)
    const question='다음 단계에서 무엇을 하나요?\n'+topic.steps[index-1]
    if(question!==previous){
      return {question,choices:topic.steps,answer:topic.steps[index],reason:'앞 단계 · '+topic.steps[index-1]+'\n다음 단계 · '+topic.steps[index]}
    }
  }
  if(cause===0){
    const terms=Object.keys(topic.terms)
    let item=exercise(topic,'단답형',turn)
    if(item.question===previous) item=exercise(topic,'단답형',turn+1)
    return {...item,choices:terms}
  }
  let item=exercise(topic,'OX',turn)
  if(item.question===previous) item=exercise(topic,'OX',turn+1)
  return {...item,choices:item.choices??[]}
}

function startStep(topic:Topic,cause:number,mistake:Data['attempts'][number]|undefined){
  if(Object.hasOwn(labs,topic.id)){
    const key=topic.id as keyof typeof labs
    const [question,,,targets]=predictions[key]
    const lab=labs[key]
    const mode=mistake?.question===lab.modes[1]+' · '+question?1:0
    if(mistake?.kind==='결과 예측' && mistake.question===lab.modes[mode]+' · '+question){
      return Math.max(0,Number(targets[mode])-1)
    }
    return cause===2?lab.run(false).length-1:cause
  }
  return cause===2?topic.steps.length-1:cause
}

function Timer(){
  const [started]=useState(Date.now)
  const [now,tick]=useState(started)
  const seconds=Math.max(0,15*60-Math.floor((now-started)/1000))
  const elapsed=seconds===0
  useEffect(()=>{
    if(elapsed)return
    const timer=window.setInterval(()=>tick(Date.now()),1000)
    return ()=>window.clearInterval(timer)
  },[elapsed])
  return <span className="row">
    <Clock3 size={16} aria-hidden/>
    {elapsed?<span role="status">권장 시간 종료</span>:<span role="timer" aria-label="권장 시간 남음">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span>}
  </span>
}

function Session({topic,mistake,turn}:{topic:Topic,mistake?:Data['attempts'][number],turn:number}){
  const [stage,go]=useState(0)
  const [cause,selectCause]=useState(-1)
  const [choice,choose]=useState('')
  const [graded,grade]=useState(false)
  const [reply,answer]=useState('')
  const [checked,check]=useState(false)
  const [showGuide,show]=useState(false)
  const [finished,finish]=useState(false)
  const body=useRef<HTMLDivElement>(null)
  const item=variant(topic,cause,mistake?.question,turn)
  const correct=choice===item.answer
  const resolved=correct&&checked
  const note=useLab(s=>s.data.wrong[topic.id]?.reason)

  useEffect(()=>{
    if(stage||finished)body.current?.focus()
  },[stage,finished])

  function save(){
    if(finished||!graded||!showGuide||!reply.trim())return
    const {data,update}=useLab.getState()
    const at=Date.now()
    const solution=[item.answer,item.reason,'오답 원인 · '+causes[cause],topic.follow,'내 답변 · '+reply.trim()].join('\n\n')
    update({
      attempts:[...data.attempts,{id:topic.id,at,kind:'복습 변형',correct,question:item.question,answer:choice,solution}],
      wrong:{...data.wrong,[topic.id]:{resolved,reason:data.wrong[topic.id]?.reason??''}},
      reviews:{...data.reviews,[topic.id]:schedule(data.reviews[topic.id]?.days??0,resolved?'good':'again',at)},
    })
    finish(true)
  }

  return <div className="review-session stack">
    <header className="panel pad stack">
      <div className="between review-session-heading">
        <h2>{topic.title}</h2>
        {!finished&&<Timer/>}
      </div>
      <ol className="review-session-stages" aria-label="복습 순서">
        {stages.map(([label,minutes],i)=><li key={label} aria-current={!finished&&i===stage?'step':undefined} data-done={finished||i<stage}>
          <span>{i+1}. {label}</span><small>{minutes}분</small>
        </li>)}
      </ol>
    </header>
    <div key={finished?'finished':stage} ref={body} tabIndex={-1} className="stack">{finished?<section className="panel pad stack">
      <h2 className="row"><CheckCircle2 size={22}/>복습을 완료했어요</h2>
      <p>{resolved?'오답을 해결했어요. 복습 카드에 다음 복습이 예약됐어요.':'이번 답변을 기록했어요. 10분 뒤 복습 카드에서 다시 확인할 수 있어요.'}</p>
      <div className="row flex-wrap"><a className="btn" href="#/wrong">오답 노트</a><a className="btn secondary" href="#/stats">학습 통계</a></div>
    </section>:stage===0?<section className="panel pad stack">
      {mistake&&<details><summary>지난 오답 보기</summary><div className="review-session-feedback"><p>{mistake.question}</p><p>내 답 · {mistake.answer}</p></div></details>}
      {note&&<p className="review-session-feedback">이전 메모 · {note}</p>}
      <fieldset className="stack">
        <legend>오답 원인 선택</legend>
        {causes.map((label,i)=><label className="review-session-choice" key={label}>
          <input type="radio" name="review-cause" checked={cause===i} onChange={()=>selectCause(i)}/><span>{label}</span>
        </label>)}
      </fieldset>
      <button type="button" className="btn justify-self-start" disabled={cause===-1} onClick={()=>go(1)}>원리 확인하기 <ArrowRight size={16}/></button>
    </section>:stage===1?<section className="stack">
      <h2>동작 원리 다시 보기</h2>
      <p>{prompts[cause]}</p>
      {Object.hasOwn(labs,topic.id)
        ? <Simulation id={topic.id} startStep={startStep(topic,cause,mistake)} practiceOnly/>
        : <Diagram topic={topic} startStep={startStep(topic,cause,mistake)}/>}
      <button type="button" className="btn justify-self-start" onClick={()=>go(2)}>변형 문제 풀기 <ArrowRight size={16}/></button>
    </section>:stage===2?<section className="panel pad stack">
      <fieldset className="stack" disabled={graded}>
        <legend>{item.question}</legend>
        {item.choices.map(option=><label className="review-session-choice" key={option}>
          <input type="radio" name="review-choice" value={option} checked={choice===option} onChange={()=>choose(option)}/><span>{option}</span>
        </label>)}
      </fieldset>
      {graded
        ? <><div className="review-session-feedback" role="status"><b>{correct?'정답이에요':'다시 확인할 부분이 있어요'}</b><p>정답 · {item.answer}</p><p>{item.reason}</p></div>
          <button type="button" className="btn justify-self-start" onClick={()=>go(3)}>꼬리 질문에 답하기 <ArrowRight size={16}/></button></>
        : <button type="button" className="btn justify-self-start" disabled={!choice} onClick={()=>grade(true)}>채점하기</button>}
    </section>:<section className="panel pad stack">
      <h2>꼬리 질문</h2><p>{topic.follow}</p>
      <textarea className="field w-full" aria-label="꼬리 질문 답변" value={reply} onChange={e=>answer(e.target.value)}
        placeholder="어떤 원리 때문에 어떤 결과가 나오는지 설명해 보세요." readOnly={showGuide} rows={5} maxLength={2000}/>
      {showGuide?<><div className="review-session-feedback">
        <b>답변에 적용할 원리</b><p>{topic.definition}</p><p>주의할 점 · {topic.myth}</p>
      </div>
      <label className="review-session-choice"><input type="checkbox" checked={checked} onChange={e=>check(e.target.checked)}/> 원리와 결과를 연결해 설명했어요</label>
      <small>변형 문제를 맞히고 답변 점검을 마친 오답만 해결돼요.</small>
      <div className="row flex-wrap"><button type="button" className="btn" onClick={save}>복습 완료</button>
        <button type="button" className="btn secondary" onClick={()=>{show(false);check(false)}}>답변 수정</button></div>
      </>:<button type="button" className="btn justify-self-start" disabled={!reply.trim()} onClick={()=>show(true)}>답변 점검하기</button>}
    </section>}</div>
  </div>
}

export default function ReviewSession({id}:{id?:string}){
  const {data}=useLab()
  const pending=topics.filter(topic=>data.wrong[topic.id]&&!data.wrong[topic.id].resolved)
  const [selection]=useState(()=>{
    const byId=pending.find(topic=>topic.id===id)
    const latest=data.attempts.findLast(a=>!a.correct&&pending.some(topic=>topic.id===a.id))
    const topic=id?byId:pending.find(t=>t.id===latest?.id)??pending[0]
    return topic&&{topic,mistake:data.attempts.findLast(a=>a.id===topic.id&&!a.correct),turn:data.attempts.length}
  })
  if(!selection)return <section className="panel pad stack">
    <h2>복습할 오답이 없어요</h2><p>퀴즈나 실습에서 답을 틀리면 이곳에서 다시 연습할 수 있어요.</p>
    <div className="row flex-wrap"><a className="btn" href="#/quiz">퀴즈 풀기 <ArrowRight size={16}/></a>
      {!!pending.length&&<a className="btn secondary" href="#/review">다른 오답 복습하기</a>}</div>
  </section>
  const {topic,mistake,turn}=selection
  return <Session key={topic.id} topic={topic} mistake={mistake} turn={turn}/>
}
