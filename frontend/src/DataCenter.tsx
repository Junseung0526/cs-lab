import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { CircleCheck, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react'
import { distribute, limits } from './capacity'
import './DataCenter.css'

type RackState = ReturnType<typeof distribute>['racks'][number]
const starter = [true, true, true]
const tone = (rack: RackState) => !rack.online || rack.errors ? '#ff886f' : rack.usage >= 90 ? '#ffd371' : '#70f6bf'
const slots = [[360, 177], [213, 236], [507, 236], [78, 295], [642, 295]]
const blades = [0, 1, 2, 3, 4, 5]

function Rack({ rack, index, toggle, changed }: { rack: RackState; index: number; toggle: () => void; changed: boolean }) {
  const [x, y] = slots[index]
  const { online, usage, errors } = rack
  return <g transform={`translate(${x} ${y})`} className="dc-node" role="button" tabIndex={0}
    aria-label={`서버 ${index + 1} ${online ? '장애 발생' : '복구'}`}
    onClick={toggle} onKeyDown={e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (!e.repeat) toggle()
      }
    }}>
    <path d="M-64 -6 0 -34 64 -6 0 22Z" fill={tone(rack)} opacity=".28"/>
    <g className="dc-hoist">
      <g className={changed && !online ? "dc-shock" : undefined} stroke="#112835" strokeWidth="2" strokeLinejoin="round">
        <path d="M-55 -19v-119l43 -19 67 27v119L11 8Z" fill={online ? '#416474' : '#493c41'}/>
        <path d="M-55 -138l43 -19 67 27-44 19Z" fill={online ? '#c7e2dd' : '#ab9291'}/>
        <path d="M-52 -138l63 26 41-18" fill="none" stroke="#f5f7d8" strokeWidth="3"/>
        <g transform="translate(11 -111) skewY(-23)">
          {[-1, 1].map(dir => <g key={dir} transform={`translate(22 ${dir === 1 ? 33 : 84})`}>
            <circle r="17" fill="#162c38"/>
            <g className={online ? 'dc-fan' : ''} style={{animationDuration: `${2.3 - usage * .018}s`}}>
              {blades.map(i => <path key={i} transform={`rotate(${60 * i})`} d="M0 0Q-12 -13 0 -14Q7 -14 0 0" fill="#78969d" stroke="none"/>)}
            </g>
            <circle r="4" fill={tone(rack)}/>
          </g>)}
        </g>
        <g transform="translate(-55 -138) skewY(22)">
          <rect width="66" height="119" fill={online ? '#80a5ad' : '#77666a'}/>
          {blades.map(i => <g key={i} transform={`translate(6 ${6 + i * 15})`}>
            <rect width="54" height="12" rx="2" fill="#152e3e"/>
            <path d="M3 4h24m-24 4h24" stroke="#496073"/>
            {online && <rect width={usage * .24} height="2" x="3" y="3" fill={tone(rack)} stroke="none"/>}
            {online && <circle cx="38" cy="6" r="2" stroke="none" className={usage ? 'dc-flash' : ''} style={{animationDelay: `-${i * .37}s`}} fill="#b6e4ff"/>}
            <circle cx="47" cy="6" r="2.6" fill={tone(rack)} stroke="none"/>
          </g>)}
          <rect x="6" y="99" width="54" height="14" rx="2" fill="#203843"/>
          <rect x="10" y="103" width="46" height="6" fill={tone(rack)} stroke="none"/>
        </g>
        {(!online || !!errors) && <g transform="translate(-22 -65)">
          {changed && !online && <circle className="dc-alarm" r="21" fill="none" stroke="#ff795c" strokeWidth="5"/>}
          <circle r="20" fill="#b34031" stroke="#ffe5ce"/>
          <path d={online ? 'M0 -11V2m0 5v4' : 'M-8 -8 8 8M-8 8 8 -8'} strokeWidth="5" stroke="#fff"/>
        </g>}
        {changed && online && <g className="dc-scan" fill="none" strokeLinejoin="round">
          <path d="M-55 -19 11 8 55 -11" stroke="#6affbc" strokeWidth="12" opacity=".42"/>
          <path d="M-55 -19 11 8 55 -11" stroke="#eaffec" strokeWidth="4"/>
        </g>}
      </g>
    </g>
    <rect className="dc-tag" x="-55" y="13" width="110" height="30" rx="7" fill="#0d202e" stroke={tone(rack)}/>
    <text textAnchor="middle" y="35" fill={tone(rack)} fontSize="21" fontWeight="700">S{index+1} · {online ? usage+'%' : '장애'}</text>
  </g>
}

function Floor({ racks, toggle, add, changed }: { racks: RackState[]; changed: number; toggle: (i: number) => void; add: () => void }) {
  return <svg className="dc-floor" viewBox="0 0 720 395" role="group" aria-label="서버를 누르면 장애 발생 또는 복구">
    <defs>
      <pattern id="dc-grid" width="96" height="40" patternUnits="userSpaceOnUse">
        <path d="M0 0 96 40M0 40 96 0" stroke="#3c5362" strokeWidth="1" opacity=".58"/>
      </pattern>
    </defs>
    <rect width="720" height="395" fill="url(#dc-grid)"/>
    {slots.map(([x, y], i) => {
      const rack = racks[i]
      const path = i < 3 ? `M360 310L${x} ${y}` : `M360 310L${(x+360)/2} 366L${x} ${y}`
      return rack ? <g key={i} fill="none" strokeLinecap="round">
        <path d={path} stroke="#0b1e2a" strokeWidth="12"/>
        <path d={path} stroke={tone(rack)} strokeWidth="7" opacity=".48"/>
        {!!rack.served && <path d={path} stroke={tone(rack)} strokeWidth="5" className="dc-stream"
          style={{animationDuration:`${1.45 - rack.served / 510}s`}}/>}
      </g> : <g key={i} transform={`translate(${x} ${y})`}>
        <path d="M-59 -11 -10 -32 59 -5 11 16Z" fill="#264658" stroke="#739195" strokeDasharray="6 4" strokeWidth="2"/>
        {i === racks.length ? <g className="dc-slot" role="button" tabIndex={0} aria-label={`${i+1}번 슬롯에 서버 추가`}
          onClick={add} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              if (!e.repeat) add()
            }
          }}>
          <circle cy="-9" r="40" fill="transparent"/>
          <circle className="dc-tag" cy="-9" r="22" fill="#1c4a49" stroke="#70f6bf" strokeWidth="2"/>
          <path d="M-10 -9H10M0 -19V1" stroke="#c4ffea" strokeWidth="4" strokeLinecap="round"/>
        </g> : <path d="M-35 -10 9 7M-9 -21 35 -4" stroke="#7ea1ac" strokeWidth="4"/>}
      </g>
    })}
    {racks.map((rack, i) => <Rack key={i} index={i} changed={changed === i} rack={rack} toggle={() => toggle(i)}/>)}
    <g transform="translate(360 310)" stroke="#0d202e" strokeWidth="3" strokeLinejoin="round">
      <path d="M0 85V12" stroke="#7b9dac" strokeWidth="9"/>
      {racks.some(r => r.served) && <path d="M0 85V12" className="dc-stream" stroke="#ecffdb" strokeWidth="5"
        style={{animationDuration:`${1.3 - racks.reduce((sum, rack) => sum + rack.served, 0) / 2300}s`}}/>}
      <path d="M-79 0v24L0 57 79 24V0" fill="#62929e"/>
      <path d="M-79 0 0 -33 79 0 0 33Z" fill="#d3ebdf"/>
      <path d="M0 56V33L79 0V24Z" fill="#386677"/>
      <path d="M-31 0h62m-10 -5L31 0l-10 5M-21 -5 -31 0l10 5M0 -15V15m-8 -25 8 -5 8 5M-8 10l8 5 8 -5" fill="none" stroke="#215461"/>
      {racks.map((rack,i) => <rect key={i} transform="translate(-72 10) skewY(23)" x={i*13} width="8" height="8" fill={tone(rack)}/>)}
    </g>
  </svg>
}

type Point = {total: number; errors: number}
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function DataCenter() {
  const [online, setOnline] = useState(starter)
  const [changed, setChanged] = useState(-1)
  const [traffic, setTraffic] = useState(1200)
  const [least, setLeast] = useState(false)
  const [paused, setPaused] = useState(reduced)
  const [history, setHistory] = useState<Point[]>([])
  const current = useMemo(() => distribute(online, traffic, least), [online, traffic, least])
  const { racks, total, errors } = current
  const success = traffic >= 1500 && online.includes(false) && !errors
  const sample = useEffectEvent(() => {
    if (!document.hidden) setHistory(old => [...old.slice(-28), current])
  })
  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => sample(), 1000)
    return () => clearInterval(timer)
  }, [paused])
  const chart = (key: keyof Point) => {
    const points = [...history, current]
    const y = (n: number) => 90 - n / 31.25
    const x = (i: number) => 300 - (points.length - i - 1) * 9
    const line = points.map((point, i) => `${x(i)},${y(point[key])}`).join(' ')
    const color = key === 'total' ? 'var(--accent)' : 'var(--dc-alert)'
    return <g stroke={color} fill="none">
      <polygon points={`${x(0)},90 ${line} 300,90`} fill={color} stroke="none" opacity=".09"/>
      <polyline points={line} strokeLinejoin="round" strokeDasharray={key === 'errors' ? '5 3' : undefined} strokeWidth="2.5"/>
      {!paused && <circle className="dc-tick" cx="300" cy={y(current[key])} r="3" strokeWidth="1.5"/>}
      <circle cx="300" cy={y(current[key])} r="3" strokeWidth="3"/>
    </g>
  }
  function reset() {
    setChanged(-1)
    setOnline(starter)
    setTraffic(1200)
    setLeast(false)
    setPaused(reduced())
    setHistory([])
  }
  function add() {
    setChanged(paused ? -1 : online.length)
    setOnline([...online, true])
  }
  function toggle(index: number) {
    setChanged(paused ? -1 : index)
    setOnline(online.map((value, i) => i === index ? !value : value))
  }
  return <section className="dc stack" data-paused={paused}>
    <div className="dc-grid">
      <div className="dc-scene panel">
        <div className="between">
          <strong>가동 {online.filter(Boolean).length} / {online.length}대</strong>
          <div className="row">
            <button onClick={() => { setChanged(-1); setPaused(!paused) }}>{paused ? <Play/> : <Pause/>}{paused ? '재생' : '일시정지'}</button>
            <button onClick={reset}><RotateCcw/>초기화</button>
          </div>
        </div>
        <Floor changed={changed} racks={racks} toggle={toggle} add={add}/>
        <p>랙을 눌러 장애를 일으키거나 복구하세요.</p>
      </div>
      <div className="dc-control panel">
        <label className="between" htmlFor="dc-in">초당 요청 수 <b>{traffic.toLocaleString()}건</b></label>
        <input type="range" id="dc-in" aria-label="초당 요청 수" max="2500" step="50" value={traffic} onChange={e => setTraffic(Number(e.target.value))}/>
        <div className="dc-pair">
          <button disabled={online.length === 1} onClick={() => setOnline(online.slice(0, -1))}><Minus/>서버 감축</button>
          <button disabled={online.length === limits.length} onClick={add}><Plus/>서버 증설</button>
        </div>
        <div className="dc-pair">
          <button aria-pressed={!least} onClick={() => setLeast(false)}>라운드 로빈</button>
          <button aria-pressed={least} onClick={() => setLeast(true)}>최소 부하</button>
        </div>
        <small>{least ? '다음 요청을 받았을 때 부하율이 가장 낮은 서버에 배정해요.' : '가동 중인 서버에 용량과 무관하게 한 건씩 번갈아 배정해요.'}</small>
        <div className="dc-stats between">
          <b>처리 {total.toLocaleString()}건/초</b><b>오류 {errors.toLocaleString()}건/초</b>
        </div>
        <svg viewBox="0 0 310 100" role="img" aria-label="최근 30개 표본의 초당 처리량과 오류 수">
          {[2500, 1250, 0].map((value, i) => <g key={value} transform={`translate(0 ${10+i*40})`}>
            <path stroke="var(--line)" strokeDasharray="4 3" d="M39 0H300"/>
            <text textAnchor="end" x="33" y="4" fontSize="13" fill="var(--muted)">{value}</text>
          </g>)}
          {chart('total')}{chart('errors')}
        </svg>
        <small>최근 30초 · {paused ? '기록 일시정지' : '1초 간격'} · 모의 데이터</small>
      </div>
    </div>
    <div className="dc-task" data-success={success} role="status">
      {success && <CircleCheck aria-hidden="true" size={20}/>}
      <b>{success ? '미션 성공' : '미션'}</b> {success ? '장애가 나도 요청을 모두 처리했어요.' : '한 대 이상 장애가 난 상태에서 초당 1,500건 이상을 오류 없이 처리하세요.'}
    </div>
    <div className="dc-racks">
      {racks.map((rack, i) => <div key={i} className="panel">
        <div className="between"><b>서버 {i+1}</b><small>{rack.online ? rack.temperature+'°C' : '장애'}</small></div>
        <div><span style={{width:rack.usage+'%',background:tone(rack)}}/></div>
        {rack.served} / {limits[i]}건 처리
        {!!rack.errors && <b> · {rack.errors}건 초과</b>}
      </div>)}
    </div>
    <small>서버별 초당 처리 한도를 넘는 요청은 대기 없이 실패합니다. 장애 서버는 즉시 제외하며 온도는 사용률에 따라 24~70°C로 가정합니다.</small>
  </section>
}
