import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, RefreshCw, X } from 'lucide-react'
import { topics, type Topic } from './content'
import { useLab, type Data } from './store'
import { criteria, exercise, hints, kinds, matches, modes, poolFor, provider, schedule,
  type Hint, type Mode, type Exercise } from './provider'
import {simulations} from './simulations'
import './Practice.css'

function LessonLink({ topic }: { topic: Topic }) {
  return <a href={'#/topic/' + topic.id}>{topic.title} 학습하기 <ChevronRight size={15}/></a>
}

const due = (data: Data) => topics.filter(t => data.reviews[t.id]?.due <= Date.now())
  .sort((a,b) => data.reviews[a.id].due - data.reviews[b.id].due)

function recommended(data: Data) {
  const weak = topics.filter(t => data.wrong[t.id] && !data.wrong[t.id].resolved)
  const level = data.plan.level
  const candidates = topics.toSorted((a,b) =>
    Number(b.category === data.plan.priority) - Number(a.category === data.plan.priority) ||
    Math.abs(a.level - level) - Math.abs(b.level - level))
  return [...new Set([...due(data), ...weak, ...candidates])]
}

function Quiz({ topic }: { topic?: Topic }) {
  const {data} = useLab()
  const alternate = data.attempts.findLast(a => a.id === topic?.id && !a.correct)
  const [kind, setKind] = useState<typeof kinds[number]>(() =>
    alternate && topic && data.wrong[topic.id] && !data.wrong[topic.id].resolved
      ? alternate.kind === '단답형' ? '객관식' : '단답형'
      : '맞춤형')
  const [queue, setQueue] = useState(() => {
    const order = recommended(data)
    return topic ? [topic, ...order.filter(t => t !== topic)] : order
  })
  const [turn, setTurn] = useState(() => data.attempts.length)
  const current = queue[0]
  const [level, setLevel] = useState(data.plan.level)
  const [count, setCount] = useState(0)
  const style = kind === '맞춤형' ? (['객관식','단답형','면접형'] as const)[level-1] : kind
  const question = exercise(current, style, turn)
  function next(correct: boolean) {
    if (kind === '맞춤형') setLevel(Math.min(3, Math.max(1, level + (correct ? 1 : -1))))
    setTurn(turn + 1)
    setQueue([...queue.slice(1), current])
  }
  return <>
    <div className="pr-row">
      <select className="field" aria-label="문제 유형" value={kind}
        onChange={e => setKind(e.target.value as typeof kind)}>
        {kinds.map(k => <option key={k}>{k}</option>)}
      </select>
      <select className="field" aria-label="학습 주제" value={current.id}
        onChange={e => setQueue([...queue].sort((a,b) => Number(b.id === e.target.value) - Number(a.id === e.target.value)))}>
        {queue.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
      </select>
      <span className="pr-muted">이번 학습 {count}개 정답</span>
    </div>
    {alternate && turn === data.attempts.length && current.id === alternate.id && !data.wrong[alternate.id]?.resolved &&
      <p className="pr-muted">이전 {alternate.kind} 오답과 같은 주제를 다른 유형으로 연습할 수 있어요.</p>}
    <QuizItem key={current.id + kind + turn} topic={current} item={question} next={next} onCorrect={() => setCount(count+1)}/>
    {kind === '맞춤형' && <p className="pr-muted">설정한 수준에서 시작해 정답이면 난도를 올리고, 틀리면 한 단계 낮춰요. 복습일이 지난 주제와 미해결 오답을 먼저 제시해요.</p>}
  </>
}

function QuizItem({ topic, item, next, onCorrect }: { topic: Topic, item: Exercise, onCorrect: () => void, next: (correct: boolean) => void }) {
  const {data, update} = useLab()
  const [text, setText] = useState('')
  const [revealed, reveal] = useState(false)
  const [result, setResult] = useState<boolean>()
  const id = topic.id
  function grade(answer: string, correct = matches(answer,item.answer, item.kind === '단답형')) {
    const at = Date.now()
    setText(answer)
    reveal(true)
    if (correct) onCorrect()
    setResult(correct)
    const attempt = {id, at, answer, correct, kind:item.kind, question:item.question, solution:item.answer+'\n'+item.reason}
    update({
      attempts:[...data.attempts, attempt],
      wrong: correct ? data.wrong : {...data.wrong, [id]: {resolved:false,reason:data.wrong[id]?.reason ?? ''}},
      reviews: {...data.reviews, [id]:schedule(data.reviews[id]?.days ?? 0, correct ? 'good' : 'again', at)},
    })
  }
  return <section className="panel pr-block pr-item">
    <span className="pr-overline">{item.kind} · {topic.category}</span>
    <h2>{item.question}</h2>
    {item.code && <pre>{item.code}</pre>}
    {item.choices ? item.choices.map((c,i) =>
      <button key={c} className="pr-choice" disabled={revealed} onClick={() => grade(c)}
        data-mark={revealed ? c === item.answer ? 'yes' : c === text ? 'no' : undefined : undefined}>
        <b>{i+1}</b><span>{c}</span>
        {revealed && (c === item.answer ? <Check size={18}/> : c === text && <X size={18}/>)}
      </button>) : <form className="pr-block" onSubmit={e => {
        e.preventDefault()
        if (!text.trim() || revealed) return
        if (item.self) reveal(true)
        else grade(text)
      }}>
        <textarea className="field" aria-label="답안" rows={item.self ? 5 : 2} placeholder={item.self ? '내 말로 설명해 보세요.' : '교재의 한글 또는 영문 용어를 쓰세요.'}
          maxLength={2000} value={text} onChange={e => setText(e.target.value)} readOnly={revealed}/>
        {!revealed && <button className="btn" disabled={!text.trim()}>{item.self ? '모범 답변과 비교' : '채점하기'}</button>}
      </form>}
    {revealed && <div aria-live="polite" className="pr-feedback pr-block">
      <strong role="status">{result === undefined ? '직접 채점해 보세요' : result ? '정답이에요' : '오답 노트에 저장했어요'}</strong>
      <p>{item.answer}</p><p>{item.reason}</p>
      {item.kind === '단답형' && <small>교재의 한글 또는 영문 용어를 인정해요. 띄어쓰기와 영문 대소문자는 무시해요.</small>}
      {result === undefined ? <div className="pr-row">
        <button className="btn secondary" onClick={() => grade(text,false)}>보완 필요</button>
        <button className="btn" onClick={() => grade(text,true)}>핵심을 설명했어요</button>
      </div> : <div className="pr-row"><button className="btn" onClick={() => next(result)}>다음 문제 <ArrowRight size={16}/></button>
        <LessonLink topic={topic}/></div>}
    </div>}
  </section>
}

function Wrong() {
  const {data,update} = useLab()
  const [all,setAll] = useState(false)
  const items = topics.filter(t => data.wrong[t.id] && (all || !data.wrong[t.id].resolved)).map(topic => ({
    topic, errors: data.attempts.filter(a => a.id === topic.id && !a.correct).reverse(),
  })).sort((a,b) => b.errors.length - a.errors.length)
  return <>
    <div className="pr-row">
      <label className="pr-filter"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)}/> 해결한 주제 포함</label>
      <span className="pr-muted">오답이 많은 순서 · {items.length}개 주제</span>
    </div>
    {!items.length && <div className="panel pr-block"><h2>남아 있는 오답이 없어요</h2><a href="#/quiz">퀴즈 풀기 →</a></div>}
    {items.map(({topic,errors}) => {
      const id = topic.id
      const note = data.wrong[id]
      const save = (patch: Partial<typeof note>) => update({wrong: {...data.wrong, [id]: {...note, ...patch}}})
      return <section key={id} className="panel pr-block">
        <div className="pr-row">
          <h2>{topic.title}</h2><strong>{note.resolved ? '해결 완료' : errors.length > 1 ? '반복 오답' : '복습 필요'} · {errors.length}회</strong>
        </div>
        <details><summary>지난 답안 보기</summary>{errors.map(a =>
          <div className="pr-feedback" key={a.at}><small>{new Date(a.at).toLocaleString('ko-KR')} · {a.kind}</small>
            <p>{a.question}</p><p>내 답안 · {a.answer}</p><p>정답과 해설 · {a.solution || topic.definition}</p><p>자주 놓치는 점 · {topic.myth}</p></div>)}</details>
        <textarea aria-label={topic.title+' 오답 원인'} className="field" value={note.reason} maxLength={2000} rows={2}
          placeholder="헷갈린 이유를 적어 보세요. 자동으로 저장돼요." onChange={e => save({reason:e.target.value})}/>
        <div className="pr-row">
          {!note.resolved&&<a className="btn" href={'#/review/'+id}>15분 맞춤 복습</a>}
          <a className="btn secondary" href={'#/quiz/'+id}>보충 문제 풀기</a>
          <button className="btn secondary" onClick={() => save({resolved:!note.resolved})}>{note.resolved ? '다시 복습하기' : '해결 완료'}</button>
          {simulations[id]&&<a className="btn secondary" href={'#/lab/'+id}>실습으로 다시 확인</a>}
          <LessonLink topic={topic}/>
        </div>
      </section>
    })}
  </>
}

function Cards({ topic }: { topic?: Topic }) {
  const {data,update} = useLab()
  const [cards,setCards] = useState(() => topic ? [topic] : [...due(data), ...recommended(data).filter(t => !data.reviews[t.id])])
  const [open,setOpen] = useState(false)
  const current = cards[0]
  if (!current) {
    const next = Math.min(...topics.map(t => data.reviews[t.id]?.due ?? Infinity))
    return <div className="panel pr-block">
      <h2>지금 복습할 카드가 없어요</h2>
      {Number.isFinite(next) && <p>다음 복습 · {new Date(next).toLocaleString('ko-KR')}</p>}
      <button className="btn" onClick={() => setCards(recommended(data))}>전체 카드로 연습</button>
    </div>
  }
  const id = current.id
  return <section className="panel pr-block">
    <div className="pr-row"><span className="pr-overline">{current.category} · {current.title}</span><span>남은 카드 {cards.length}장</span></div>
    <button className="pr-card" onClick={() => setOpen(!open)} aria-expanded={open}>
      <span className="pr-faces" key={id}>
        <span className="pr-face" aria-hidden={open}>
          <strong>{current.question}</strong><span><RefreshCw size={16}/> 클릭해서 정답 보기</span>
        </span>
        <span className="pr-face pr-answer" aria-hidden={!open}>
          <strong>{current.answer}</strong><span><RefreshCw size={16}/> 질문 다시 보기</span>
        </span>
      </span>
    </button>
    {open && <div className="pr-row">
      {(['again','good','easy'] as const).map((rating,i) => {
        const days = schedule(data.reviews[id]?.days ?? 0, rating, 0).days
        return <button className={i===1 ? 'btn' : 'btn secondary'} key={rating} onClick={() => {
          update({reviews:{...data.reviews,[id]:schedule(data.reviews[id]?.days ?? 0, rating, Date.now())}})
          setCards(cards.slice(1))
          setOpen(false)
        }}>{['어려워요','기억나요','쉬워요'][i]} · {days ? days+'일' : '10분'} 후</button>
      })}
    </div>}
    <LessonLink topic={current}/>
  </section>
}

function Interview({ topic }: { topic?: Topic }) {
  const {data} = useLab()
  const [mode,setMode] = useState<Mode>(() => topic ? modes.find(m => poolFor(m,[topic]).length) ?? '종합 면접' : 'CS 면접')
  const [offset,setOffset] = useState(() => Math.max(0,poolFor(mode,topics).findIndex(t => t===topic)))
  const [running,setRunning] = useState(false)
  const order = poolFor(mode,topics)
  const current = order[offset % order.length]
  const history = data.interviews.filter(i => i.mode === mode)
  return <>
    {!running && <a className="panel pad lift between" href={'#/rehearse/'+(['stack','tcp','rag'].includes(current.id)?current.id:'stack')}>
      <div><h2>면접 답변 비교</h2><p className="pr-muted">60초씩 두 번 답하고, 두 번째 답변에 무엇을 더 담았는지 확인하세요.</p></div><ArrowRight size={20}/>
    </a>}
    {!running && <section className="panel pr-block">
      <h2>어떤 면접을 연습할까요?</h2>
      <div className="pr-row">
        {modes.map(m => <button disabled={!poolFor(m,topics).length} key={m} aria-pressed={mode===m} className={m===mode ? 'btn' : 'btn secondary'}
          onClick={() => { setMode(m); setOffset(0) }}>{m}</button>)}
      </div>
      <p className="pr-muted">준비된 질문과 꼬리 질문에 답하고, 교재를 기준으로 직접 평가해요. 작성한 답변은 이 브라우저에 저장돼요.</p>
      <label>면접 주제
        <select aria-label="면접 주제" className="field" value={current.id} onChange={e => setOffset(order.findIndex(t => t.id===e.target.value))}>
          {order.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
      </label>
      <button className="btn" onClick={() => setRunning(true)}>면접 시작 <ArrowRight size={16}/></button>
    </section>}
    {running && <Round topic={current} mode={mode} finish={() => {
      setRunning(false)
      setOffset(offset+1)
    }}/>}
    {history.length > 0 && <section className="panel pr-block"><h2>면접 리포트 · {mode}</h2>
      <p className="pr-muted">다섯 기준 중 스스로 확인한 항목 수입니다. 채용 가능성을 예측하지 않아요.</p>
      {[...history].reverse().map((entry,i) => <details key={entry.at} open={i===0 && !running}>
        <summary>{new Date(entry.at).toLocaleString('ko-KR')} · {entry.report.split('\n')[0]}</summary>
        <p className="pr-feedback">{entry.report.slice(entry.report.indexOf('\n')+1)}</p>
      </details>)}
    </section>}
  </>
}

function Round({topic,mode,finish}:{topic:Topic,mode:Mode,finish:()=>void}) {
  const {data,update} = useLab()
  const [question,setQuestion] = useState(topic.question)
  const [first,setFirst] = useState('')
  const [draft,setDraft] = useState('')
  const [reference,setReference] = useState('')
  const [checked,setChecked] = useState<string[]>([])
  const [busy,setBusy] = useState(false)
  const [failed,setFailed] = useState(false)
  async function submit() {
    setFailed(false)
    setBusy(true)
    try {
      if (!first) {
        setQuestion(await provider.ask(topic,draft))
        setFirst(draft)
        setDraft('')
      } else setReference(await provider.evaluate(topic,[first,draft]))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  function save() {
    const report = [
      topic.title + ' · 자기 점검 ' + checked.length + '/5',
      topic.question, first, question, draft, reference,
      ...criteria.map(([criterion, reason]) => (checked.includes(criterion) ? '확인' : '보완') + ' · ' + criterion + ' — ' + reason)
    ].join('\n\n')
    update({interviews:[...data.interviews, {at:Date.now(), mode, report}]})
    finish()
  }
  return <section className="panel pr-block">
    <span className="pr-overline">{mode} · {topic.title}</span>
    {first && <details><summary>첫 질문과 답변</summary><p>{topic.question}</p><p>{first}</p></details>}
    <h2>{first ? '꼬리 질문' : '첫 질문'} · {question}</h2>
    <textarea className="field" maxLength={3000} rows={6} placeholder="면접관에게 말하듯 적어 보세요." aria-label="면접 답변"
      value={draft} readOnly={!!reference || busy} onChange={e => setDraft(e.target.value)}/>
    {failed && <p role="alert">요청을 처리하지 못했어요. 답변을 유지했으니 다시 시도해 주세요.</p>}
    {!reference ? <button disabled={busy || !draft.trim()} className="btn" onClick={submit}>
      {busy ? '준비 중…' : first ? '답변 비교하기' : '답변 제출 · 꼬리 질문 받기'}
    </button> : <>
      <div className="pr-feedback" role="status">{reference}</div>
      <h2>답변에서 충족한 기준을 선택하세요</h2>
      <p className="pr-muted">교재 용어와의 문구 일치는 참고용이에요. 두 답변을 함께 읽고 기준별로 1점씩 직접 체크하세요.</p>
      {criteria.map(([criterion,description]) => <label key={criterion}>
        <input type="checkbox" checked={checked.includes(criterion)} onChange={e => setChecked(e.target.checked ?
          [...checked,criterion] : checked.filter(c => c !== criterion))}/> <strong>{criterion}</strong> · {description}
      </label>)}
      <div className="pr-row"><button className="btn" onClick={save}>면접 종료 및 리포트 저장</button><LessonLink topic={topic}/></div>
    </>}
  </section>
}

export function Tutor({ topic }: { topic: Topic }) {
  const [result,setResult] = useState('')
  const [query,setQuery] = useState('')
  const [active,setActive] = useState('')
  const [busy,setBusy] = useState(false)
  async function ask(hint: Hint, input = '') {
    setBusy(true)
    setActive(input ? '자료 검색' : hint)
    try {
      setResult(await provider.explain(topic,hint,input))
    } catch {
      setResult('도움말을 불러오지 못했어요. 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }
  return <div className="practice">
    <p className="pr-muted">학습 도우미 · 이 단원의 사전 작성 자료에서 찾아드려요.</p>
    <div className="pr-row">
      {(Object.keys(hints) as Hint[]).map(h =>
        <button key={h} disabled={busy} aria-pressed={active===h} className={active===h ? 'btn' : 'btn secondary'}
          onClick={() => ask(h)}>{h}</button>)}
    </div>
    <form className="pr-row" onSubmit={e => {
      e.preventDefault()
      if (query.trim() && !busy) ask('쉽게 설명',query)
    }}>
      <input className="field" autoComplete="off" placeholder="궁금한 용어로 검색" aria-label="단원 용어" value={query} maxLength={120} onChange={e => setQuery(e.target.value)}/>
      <button className="btn" disabled={!query.trim() || busy}>검색</button>
    </form>
    <div aria-live="polite">{busy ? '자료 확인 중…' : result && <div className="pr-feedback">
      {result}
      {active === '연습 문제' && <a href={'#/quiz/'+topic.id}>퀴즈 풀기 →</a>}
      {active === '관련 개념' && topics.filter(t => t.prereqs.includes(topic.id) || topic.prereqs.includes(t.id))
        .map(t => <LessonLink topic={t} key={t.id}/>)}
    </div>}</div>
  </div>
}

export default function Practice({page,id}:{page:string,id?:string}) {
  const topic = topics.find(t => t.id===id)
  return <div className="practice" key={page + '/' + id}>
    {page==='quiz' && <Quiz topic={topic}/>}
    {page==='cards' && <Cards topic={topic}/>}
    {page==='wrong' && <Wrong/>}
    {page==='interview' && <Interview topic={topic}/>}
  </div>
}
