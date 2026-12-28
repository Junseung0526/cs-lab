import {useEffect, useState} from 'react'
import {ArrowRight, Check, Minus} from 'lucide-react'
import {lookup} from './catalog'
import {useLab, type Data} from './store'
import './InterviewCompare.css'

const cases = [
  {
    id:'stack', name:'스택과 큐',
    example:'A, B를 차례로 입력했다면 취소할 때는 B가 먼저 사라져야 합니다. 큐라면 A부터 꺼내겠죠. 다만 중간 작업 하나만 취소하려면 스택의 맨 위만 꺼내서는 해결할 수 없습니다.',
    checks:['최근 변경부터 취소하는 이유를 설명했다.', '두 작업을 넣고 스택과 큐에서 나오는 순서를 비교했다.', '중간 작업만 취소하기 어려운 이유를 짚었다.'],
  },
  {
    id:'tcp', name:'TCP 연결 수립',
    example:'예를 들어 데이터 없이 서버가 순서 번호 20으로 SYN과 ACK를 보냈다면, SYN이 번호 하나를 쓰므로 클라이언트는 21을 확인 번호로 보냅니다. 이때 확인한 것은 TCP의 수신 여부까지입니다. 애플리케이션이 요청을 처리했다는 뜻은 아닙니다.',
    checks:['서버의 초기 순서 번호를 누가 확인하는지 설명했다.', 'SYN이 번호 하나를 쓰는 규칙을 숫자로 보여 줬다.', 'TCP의 확인 응답과 애플리케이션의 처리 완료를 구분했다.'],
  },
  {
    id:'rag', name:'RAG',
    example:'휴가 규정이 15일에서 17일로 바뀌었다고 해 보겠습니다. 검색이 구판만 가져왔다면 검색 단계부터 확인합니다. 최신 조항만 전달했는데도 15일이라 답하면 생성 단계의 문제입니다. 검색 후보에 최신판이 있어도 최종 입력에서 빠질 수 있어 모델이 실제로 받은 문맥도 확인합니다.',
    checks:['근거 검색과 근거에 충실한 답변 생성을 나눠 평가했다.', '같은 질문에서 두 실패 사례를 각각 들었다.', '검색 후보와 모델에 전달된 문맥이 다를 수 있음을 짚었다.'],
  },
] as const
const labels = ['원리','예시','한계']
type Scenario = typeof cases[number]
type Answer = {text:string, checks:number[]}
type Result = NonNullable<Data['interviews'][number]['comparison']>

function AnswerRound({scenario, second, finish}:{scenario:Scenario, second:boolean, finish:(value:Answer)=>void}) {
  const [text,setText] = useState('')
  const [checks,setChecks] = useState<number[]>([])
  const [review,setReview] = useState(false)
  const [deadline,setDeadline] = useState(0)
  const [seconds,setSeconds] = useState(60)
  const title = second ? '두 번째 답변' : '첫 답변'
  useEffect(() => {
    if (!deadline || review) return
    const timer = window.setInterval(() => {
      const left = Math.max(0,Math.ceil((deadline-Date.now())/1000))
      setSeconds(left)
      if (!left) window.clearInterval(timer)
    },250)
    return () => window.clearInterval(timer)
  },[deadline,review])
  if (!review) return <>
    <div className="between">
      <strong>{title}</strong>
      <span className="row rc-time" role="timer"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" strokeWidth="2">
        <circle cx="10" cy="10" r="8" stroke="var(--line)"/>
        <circle cx="10" cy="10" r="8" transform="rotate(-90 10 10)" stroke="currentColor" pathLength="60" strokeDasharray="60" strokeDashoffset={60-seconds}/>
      </svg>{seconds}초</span>
    </div>
    <textarea className="field" rows={6} aria-label={title} autoFocus={second} maxLength={3000} value={text}
      placeholder="면접에서 말하듯 적어 보세요." onChange={e=>{
        if (!deadline && e.target.value.trim()) setDeadline(Date.now()+60000)
        setText(e.target.value)
      }}/>
    <div className="between">
      <small role="status">{!deadline ? '입력하면 60초가 시작됩니다.' : seconds ? '시간이 지나도 계속 쓸 수 있습니다.' : '60초가 지났습니다. 답변을 마무리하세요.'}</small>
      <small>{text.length} / 3000</small>
    </div>
    <button className="btn" disabled={!text.trim()} onClick={()=>setReview(true)}>{title} 점검 <ArrowRight size={16}/></button>
  </>
  return <>
    <div className="rc-pair">
      <section><h3>{title}</h3><p>{text}</p></section>
      <section><h3>모범 답변 예시</h3><p>{lookup(scenario.id)?.answer} {scenario.example}</p></section>
    </div>
    <fieldset>
      <legend>자가 점검 · 내 답변에서 설명한 항목만 선택하세요.</legend>
      {scenario.checks.map((line,i)=><label key={line}>
        <input type="checkbox" checked={checks.includes(i)} onChange={e=>setChecks(e.target.checked ? [...checks,i] : checks.filter(n=>n!==i))}/>
        <b>{labels[i]}</b> <span>{line}</span>
      </label>)}
    </fieldset>
    <button className="btn" onClick={()=>finish({text:text.trim(),checks})}>{second?'비교 결과 저장':'다시 답하기'} <ArrowRight size={16}/></button>
  </>
}

function Comparison({result}:{result:Result}) {
  return <div className="rc-pair">
    {[result.before,result.after].map((text,i)=>{
      const checks = i ? result.afterChecks : result.beforeChecks
      return <section key={i}>
        <h3 className="between">{i?'두 번째 답변':'첫 답변'}<span>자가 점검 {checks.length}/3</span></h3>
        <ul className="row">{labels.map((label,n)=>{
          const included = checks.includes(n)
          return <li key={label} className={included?'selected':'muted'}>{included?<Check size={15}/>:<Minus size={15}/>}{label}<span className="sr-only">{included?' 확인':' 미확인'}</span></li>
        })}</ul>
        <p>{text}</p>
      </section>
    })}
  </div>
}

export default function InterviewCompare({id}:{id?:string}) {
  const scenario = cases.find(c=>c.id===id) ?? cases[0]
  const {data,update} = useLab()
  const [first,setFirst] = useState<Answer>()
  const [result,setResult] = useState<Result>()
  const history = data.interviews.filter(i=>i.comparison?.id===scenario.id && i.comparison!==result).slice(-5).reverse()
  function finish(answer:Answer) {
    if (!first) return setFirst(answer)
    const comparison = {id:scenario.id,before:first.text,after:answer.text,beforeChecks:first.checks,afterChecks:answer.checks}
    const report = scenario.name+' · 자가 점검 '+first.checks.length+'/3 → '+answer.checks.length+'/3'
    update({interviews:[...data.interviews,{at:Date.now(),mode:'답변 다시 말하기',report,comparison}]})
    setResult(comparison)
  }
  return <div className="stack rehearse">
    <nav className="row" aria-label="면접 비교 주제">
      {cases.map(c=><a key={c.id} href={'#/rehearse/'+c.id} aria-current={c===scenario?'page':undefined}
        className={c===scenario?'btn':'btn secondary'}>{c.name}</a>)}
    </nav>
    <section className="panel pad stack">
      <small>같은 질문에 두 번 답하고 원리, 예시, 한계를 직접 점검합니다. 비교 결과는 이 브라우저에 저장됩니다.</small>
      <h2>{lookup(scenario.id)?.question}</h2>
      {result ? <>
        <h3 role="status">답변 비교 결과</h3>
        <Comparison result={result}/>
        <div className="row">
          <button className="btn" onClick={()=>{setFirst(undefined);setResult(undefined)}}>다시 연습</button>
          <a href={'#/topic/'+scenario.id} className="more">개념 확인 <ArrowRight/></a>
        </div>
      </> : <AnswerRound key={first?'second':'first'} scenario={scenario} second={!!first} finish={finish}/>}
    </section>
    {!!history.length && <section className="panel pad stack">
      <h2>최근 비교 기록</h2>
      {history.map(i=><details key={i.at}>
        <summary>{new Date(i.at).toLocaleString('ko-KR')} · {i.report}</summary>
        {i.comparison && <Comparison result={i.comparison}/>}
      </details>)}
    </section>}
  </div>
}
