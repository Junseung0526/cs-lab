import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, SquareTerminal } from 'lucide-react'
import { labs, type Row } from './simulations'
import {useLab} from './store'
import predictions from './data/predictions.json'
import {schedule} from './provider'
import StackScene from './StackScene'
import './Simulation.css'

function Tree({ visited }: { visited: (string | number)[] }) {
  const nodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
  const points = [[160, 21], [80, 79], [240, 79], [40, 137], [120, 137], [200, 137], [280, 137]]
  return <svg className="sim-tree" viewBox="0 0 320 158" role="img" aria-label="A에서 B, C로, B에서 D, E로, C에서 F, G로 이어집니다.">
    {nodes.slice(1).map((key, i) => {
      const [x1, y1] = points[Math.floor(i / 2)]
      const [x2, y2] = points[i + 1]
      return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} className={visited.includes(key) ? 'sim-edge seen' : 'sim-edge'} />
    })}
    {nodes.map((key, i) => (
      <g key={key} transform={`translate(${points[i].join(' ')})`} data-active={visited.at(-1) === key} className={visited.includes(key) ? 'sim-node seen' : 'sim-node'}>
        <circle r="18" />
        <text dy="5">{key}</text>
      </g>
    ))}
  </svg>
}

function DiagramRow({ line, width }: { line: Row; width: number }) {
  const { label, cells, focus, style } = line
  const bars = style === 'bars'
  const gap = style === 'path' ? 22 : 6
  const height = bars ? 120 : 38
  let x = 1
  let y = 1
  const nodes = []
  for (const [i, value] of cells.entries()) {
    const text = String(value)
    const size = Math.min(width - 2, Math.max(bars ? 40 : 36, 20 + text.replace(/[^\x20-\x7e]/g, 'AA').length * 8))
    if (x + size > width && x > 1) {
      x = 1
      y += height + gap
    }
    const h = bars ? 29 + Number(value) * 10 : height
    nodes.push(
      <g key={i} transform={`translate(${x} ${y})`} data-active={focus.includes(i)} className="sim-node">
        {style === 'path' && i > 0 && <path d={x === 1 ? 'M18 -18v13l-4 -4m4 4l4 -4' : 'M-18 19h13l-4 -4m4 4l-4 4'} />}
        <rect x={0} y={height - h} width={size} height={h} rx={8} />
        <text x={size / 2} y={height - 14}>{text}</text>
      </g>
    )
    x += size + gap
  }
  return (
    <div className="sim-row">
      <span>{label}</span>
      <svg viewBox={`0 0 ${width} ${y + height + 1}`} width={width} role="img"
        aria-label={cells.length ? cells.map((v, i) => (focus.includes(i) ? '선택 ' : '') + v).join(' · ') : '비어 있음'}>
        {nodes}
        {!cells.length && <text x="40" y="24">비어 있음</text>}
      </svg>
    </div>
  )
}

function Diagram({ rows, tree }: { rows: Row[]; tree: boolean }) {
  const board = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(180, Math.floor(entry.contentRect.width))))
    observer.observe(board.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={board} className="sim-board">
      {tree && <Tree visited={rows.at(-1)!.cells} />}
      {rows.slice(tree ? 1 : 0).map(line => <DiagramRow key={line.label} line={line} width={width} />)}
    </div>
  )
}


export default function Simulation({ id }: { id: string }) {
  if (!Object.hasOwn(labs, id)) return null
  return <Player key={id} id={id as keyof typeof labs} />
}

function Player({ id }: { id: keyof typeof labs }) {
  const lab = labs[id]
  const {data,update}=useLab()
  const [choice,select]=useState<number>()
  const [prompt,options,answers,steps,why]=predictions[id] as [string,string[],number[],number[],string[]]
  const [mode, setMode] = useState(()=>{
    const mistake=data.attempts.findLast(a=>a.id===id && !a.correct)
    return data.wrong[id]&&!data.wrong[id].resolved&&mistake?.question===lab.modes[1]+' · '+prompt?1:0
  })
  const result=answers[mode]
  const target=steps[mode]
  const correct=choice===result
  const [speed, setSpeed] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(0)
  const frames = useMemo(()=>lab.run(mode === 1),[lab,mode])
  const last = frames.length - 1
  const { rows, caption } = frames[step]
  const reset = () => {
    setPlaying(false)
    setStep(0)
  }

  function predict(i:number){
    if(choice!==undefined)return
    select(i)
    setPlaying(false)
    setStep(target)
    const at=Date.now()
    const correct=i===result
    const kind='결과 예측'
    const attempt={id,at,kind,correct,question:lab.modes[mode]+' · '+prompt,answer:options[i],solution:options[result]+' · '+why[mode]}
    const lastWrong=data.attempts.findLast(a=>a.id===id&&!a.correct)
    const resolved=correct&&lastWrong?.question===attempt.question
    const wrong={...data.wrong}
    if(!correct||resolved)wrong[id]={resolved,reason:data.wrong[id]?.reason??''}
    update({
      attempts:[...data.attempts,attempt],wrong,
      reviews:{...data.reviews,[id]:schedule(data.reviews[id]?.days??0,correct?'good':'again',at)}
    })
  }
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      setStep(step + 1)
      if (step + 1 === last) setPlaying(false)
    }, 2200 / speed)
    return () => clearTimeout(timer)
  }, [playing, step, last, speed])

  return (
    <section className="cs-sim" aria-label={lab.name}>
      <header>
        <strong><SquareTerminal size={18} aria-hidden />{lab.name}</strong>
        <div role="group" aria-label="실습 모드">
          {lab.modes.map((label, i) => (
            <button key={label} type="button" aria-pressed={mode === i}
              onClick={() => { if(mode!==i){reset();select(undefined);setMode(i)} }}>{label}</button>
          ))}
        </div>
      </header>
      <div className="prediction">
        <div className="prediction-question">{prompt}</div>
        <div className="prediction-options">
          {options.map((option,i)=><button key={option} disabled={choice!==undefined}
            data-result={choice===undefined?'':i===result?'correct':i===choice?'wrong':''}
            onClick={()=>predict(i)}>{option}{choice!==undefined&&i===result?' ✓':choice===i?' ×':''}</button>)}
        </div>
        {choice!==undefined&&<div className="prediction-feedback" role="status">
          <b>{correct?'예측이 맞았습니다.':'정답은 '+options[result]+'입니다.'}</b> {why[mode]}
          <div className="prediction-links">
            <button onClick={()=>{setPlaying(false);setStep(target-1)}}>직전 단계 보기</button>
            <button onClick={()=>{reset();setMode(1-mode);select(undefined)}}>{lab.modes[1-mode]} 비교하기</button>
            <a href={'#/quiz/'+id}>응용 문제 →</a>
          </div>
        </div>}
      </div>
      {id==='stack'?<StackScene queue={mode===1} step={step}/>:<Diagram rows={rows} tree={id === 'graph'} />}
      <div className="sim-caption" aria-live="polite">
        <b>{step + 1} / {frames.length}</b><span>{caption}</span>
      </div>
      <input type="range" aria-label="실행 단계" min={0} max={last} value={step}
        onChange={event => { setPlaying(false); setStep(Number(event.target.value)) }} />
      <div className="sim-controls">
        <button type="button" className="sim-play" onClick={() => {
          if (step === last) setStep(0)
          setPlaying(!playing)
        }}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? '일시정지' : step === last ? '다시 재생' : '재생'}
        </button>
        <button type="button" aria-label="이전 단계" title="이전 단계" disabled={step === 0}
          onClick={() => { setPlaying(false); setStep(step - 1) }}><ChevronLeft size={18} /></button>
        <button type="button" aria-label="다음 단계" title="다음 단계" disabled={step === last}
          onClick={() => { setPlaying(false); setStep(step + 1) }}><ChevronRight size={18} /></button>
        <button type="button" aria-label="초기화" title="초기화" onClick={()=>{reset();select(undefined)}}><RotateCcw size={16} /></button>
        <select aria-label="재생 속도" value={speed} onChange={event => setSpeed(Number(event.target.value))}>
          {[0.5, 1, 1.5, 2].map(value => <option key={value} value={value}>{value}×</option>)}
        </select>
      </div>
      <footer>교육용으로 단순화한 예시 · <a href={lab.ref} target="_blank" rel="noreferrer">원리 참고 ↗</a></footer>
    </section>
  )
}
