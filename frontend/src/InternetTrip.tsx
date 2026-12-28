import { memo, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, LockKeyhole, Pause, Play, RotateCcw } from 'lucide-react'
import { itinerary, stops, tripHost, type Route } from './trip'
import './InternetTrip.css'

const paths = {
  query:'M106 126 L174 92 H210', answer:'M210 92 H174 L106 126',
  up:'M111 148 L157 171 H349 L395 148', down:'M395 148 L349 171 H157 L111 148',
  lost:'M111 148 L157 171 H253', read:'M445 128 L524 88 H567', result:'M567 88 H524 L445 128',
  local:'M82 117 h0.1'
}
const directions = {
  query:'브라우저 → DNS',answer:'DNS → 브라우저',local:'브라우저 내부',
  up:'브라우저 → 웹 서버',down:'웹 서버 → 브라우저',lost:'브라우저 → 유실',
  read:'웹 서버 → DB',result:'DB → 웹 서버',
}
const MapArt=memo(function MapArt({route,stop}:{route:Route,stop:typeof stops[number]}) {
  const secure=stop==='TLS'&&route==='down'
  const rendered=stop==='렌더링'
  return <svg viewBox="0 0 680 217" className="trip-map" aria-hidden="true">
    <defs>
      <pattern id="trip-grid" width="56" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 14 28 0 56 14 28 28Z" fill="none" stroke="#a9d6b8"/>
      </pattern>
      <g id="trip-pine" stroke="#235943" strokeWidth="2" strokeLinejoin="round">
        <ellipse cy="2" rx="11" ry="4" fill="#83b999" stroke="none"/>
        <path fill="#b99661" d="M-2 2V-10H2V2Z"/>
        <path fill="#479770" d="M-10-6 -5-14H-8L0-28 8-14H5L10-6Z"/>
        <path fill="#95d27d" stroke="none" d="M0-24 -5-15H-2L-8-7H0Z"/>
      </g>
      <g id="trip-pad" stroke="#285744" strokeWidth="2.5" strokeLinejoin="round">
        <path fill="#619d83" d="M-55 0V7L0 32 55 7V0Z"/>
        <path fill="#fffae2" d="M-55 0 0-25 55 0 0 25Z"/>
      </g>
    </defs>
    <rect width="680" height="217" fill="#c7e5c7"/>
    <rect width="680" height="217" fill="url(#trip-grid)"/>
    <path d="M302 -10 405 41 492 41 548 69 548 143 710 224" stroke="#f6edc2" strokeWidth="40" fill="none"/>
    <path className="trip-water" d="M302 -10 405 41 492 41 548 69 548 143 710 224" stroke="#78bdd1" strokeWidth="31" fill="none"/>
    <path d="M302 -10 405 41 492 41 548 69 548 143 710 224" stroke="#d6fbfa" strokeWidth="3" strokeDasharray="11 29 6 42" className="trip-ripple" fill="none"/>
    {[[23,58],[44,48],[138,60],[298,41],[326,55],[364,99],[637,177],[666,165],[271,104],[196,209],[215,214],[510,188],[496,200],[651,54]].map(([x,y])=><use key={x} href="#trip-pine" x={x} y={y}/>)}
    {(['query','up','read'] as const).map(key=><g key={key} fill="none" strokeLinejoin="round">
      <path d={paths[key]} stroke="#628a74" strokeWidth="13"/>
      <path d={paths[key]} stroke="#f1f5d1" strokeWidth="8"/>
      <path d={paths[key]} stroke="#74927a" strokeWidth="2" strokeDasharray="4 6"/>
    </g>)}
    <path d={paths[route]} fill="none" stroke={route==='lost'?'#cd4b25':'#166547'} strokeWidth="6" strokeLinecap="round"/>
    <g stroke="#203f38" strokeWidth="3" strokeLinejoin="round">
      <use href="#trip-pad" x="82" y="144"/>
      <path fill="#b29a73" d="M49 142V87L67 79H116V132L102 142Z"/>
      <rect x="46" y="86" width="61" height="54" rx="5" fill="#fff1bb"/>
      <rect x="53" y="93" width="46" height="33" rx="3" fill="#194940"/>
      {rendered?<path stroke="#fff2c1" d="M58 99H94M58 106H76M58 113H89M58 119H84"/>:<path stroke="#91eeae" d="M61 104L68 110 61 116M73 116H84"/>}
      <path stroke="#c05a2d" d="M90 133H99"/>
      <path fill="#fff3ca" d="M51 145H102L95 155H42Z"/>
      <path strokeDasharray="3 2" d="M54 150H93"/>
      <use href="#trip-pad" x="240" y="90"/>
      <path fill="#b39052" d="M223 91L232 59H246L257 91Z"/>
      <path fill="#ffe379" d="M215 29Q198 88 267 68Z"/>
      <ellipse cx="241" cy="48" rx="33" ry="12" transform="rotate(37 241 48)" fill="#fff4bc"/>
      <path d="M241 48L254 30"/><circle cx="254" cy="30" r="5" fill="#ec804b"/>
      <path className="trip-radio" stroke="#1c6b53" fill="none" d="M264 25q7 3 7 10m-4-18q12 4 12 16"/>
      <use href="#trip-pad" x="420" y="144"/>
      <path fill="#507973" d="M391 78L412 68H451V137L433 147Z"/>
      <path fill="#c3e7d6" d="M391 78L412 68H451L433 78Z"/>
      <rect fill="#92c2af" x="391" y="78" width="42" height="69"/>
      {[84,104,124].map(y=><g key={y}><rect x="396" y={y} width="32" height="15" rx="2" fill="#164537"/><path stroke="#a9d2b7" d={`M400 ${y+7}h12`}/><circle cx="421" cy={y+7} r="3" className="trip-led" fill="#feef73" stroke="none"/></g>)}
      <use href="#trip-pad" x="602" y="91"/>
      {[73,55,37].map(y=><g key={y} transform={`translate(602 ${y})`}><path d="M-27 0V17C-27 31 27 31 27 17V0" fill="#db805f"/><path stroke="#ffd9a6" d="M-18 10V20M-12 12V22"/></g>)}
      <ellipse cx="602" cy="37" rx="27" ry="10" fill="#ffbf8a"/>
    </g>
    <g fill="#143d31" fontSize="19" textAnchor="middle" fontWeight="750" stroke="none">
      <text x="82" y="201">브라우저</text><text x="240" y="143">DNS</text>
      <text x="420" y="201">웹 서버</text><text x="602" y="145">DB</text>
    </g>
    {(secure||stop==='요청'||stop==='응답')&&<g transform="translate(300 133)" stroke="#173c35" strokeWidth="3">
      <path className={secure?'trip-shackle':''} fill="none" d="M-8 1v-7a8 8 0 0 1 16 0v7"/>
      <rect x="-13" width="26" height="18" rx="4" fill="#85e5ae"/>
      <path d="M0 6v6" strokeLinecap="round"/>
    </g>}
    {stop==='DB'&&<ellipse className="trip-scan" cx="602" cy="37" rx="27" ry="10" stroke="#fff7a6" strokeWidth="4" fill="none"/>}
    <g className="trip-parcel" style={{offsetPath:'path("'+paths[route]+'")'}}>
      <circle className="trip-halo" r="19" fill={route==='lost'?'#f04c2a':'#ffee64'} opacity=".42"/>
      <rect x="-13" y="-9" width="26" height="18" rx="3" fill="#ffda56" stroke="#382f19" strokeWidth="2.5"/>
      <path fill="none" stroke="#382f19" strokeWidth="2.5" d="M-12-7L0 2 12-7"/>
    </g>
    {route==='lost'&&<g transform="translate(253 171)"><g className="trip-burst" strokeWidth="5"><circle r="16" fill="#b92e1e" stroke="#fff4d3"/><path d="M-7-7L7 7M-7 7L7-7" stroke="white"/></g></g>}
  </svg>
})

export default function InternetTrip() {
  const [address,setAddress] = useState('https://example.org')
  const [error,setError] = useState(false)
  const [cached,setCached] = useState(false)
  const [lost,setLost] = useState(false)
  const [rtt,setRtt] = useState(60)
  const [running,setPlaying] = useState(false)
  const [position,setPosition] = useState(0)
  const frames = useMemo(()=>itinerary(rtt,cached,lost),[rtt,cached,lost])
  const host = useMemo(()=>tripHost(address),[address])
  // 한 구간을 100칸으로 나눠 영상과 탐색 막대가 같은 시계를 사용한다.
  const end = frames.length*100
  const index = Math.max(0,Math.ceil(position/100)-1)
  const progress = position-index*100
  const frame = frames[index]
  const total = frames[frames.length-1].elapsed
  const elapsed = frame.elapsed-Math.round(frame.ms*(1-progress/100))
  const finished = position>=end
  const playing=running&&!finished

  useEffect(()=>{
    if(!playing) return
    let last=performance.now()
    let request=requestAnimationFrame(move)
    function move(now:number){
      const delta=Math.min(now-last,100)
      last=now
      setPosition(value=>Math.min(end,value+Math.max(0,delta)/21))
      request=requestAnimationFrame(move)
    }
    return ()=>cancelAnimationFrame(request)
  },[playing,end])

  function scrub(value:number){
    setPlaying(false)
    setPosition(value)
  }
  function seek(i=0, active=false){
    scrub(active?(i+1)*100:0)
  }
  function play(){
    if(playing){setPlaying(false);return}
    if(!host){setError(true);return}
    setAddress('https://'+host)
    if(finished)setPosition(0)
    setPlaying(true)
  }
  return <section className="internet-trip panel">
    <div className="trip-toolbar">
      <label className="field"><LockKeyhole size={17}/><input type="text" aria-label="HTTPS 주소" aria-invalid={error} autoComplete="off" spellCheck={false} inputMode="url" maxLength={2048} value={address} onChange={e=>{setAddress(e.target.value);setError(false);seek()}} onKeyDown={e=>{if(e.key==='Enter')play()}}/></label>
      <button className="btn" onClick={play}>{playing?<Pause size={16}/>:<Play size={16}/>}{playing?'일시정지':finished?'다시 여행':position>0?'계속 재생':'여행 시작'}</button>
    </div>
    {error && <p role="alert">사용자 정보 없이 도메인이 있는 HTTPS 주소를 입력하세요. 예시 https://example.org</p>}
    <div className="trip-options">
      <label><input type="checkbox" checked={cached} onChange={e=>{setCached(e.target.checked);seek()}}/>DNS 캐시 적중</label>
      <label><input type="checkbox" checked={lost} onChange={e=>{setLost(e.target.checked);seek()}}/>첫 SYN 유실</label>
      <label>왕복 지연<input aria-label="왕복 지연" type="range" min="10" max="300" step="10" value={rtt} onChange={e=>{setRtt(Number(e.target.value));seek()}}/><b>{rtt} ms</b></label>
    </div>
    <div className="trip-route"><b>{directions[frame.route]}</b><span>{host}</span></div>
    <div className={playing?'trip-running':'trip-paused'} style={{'--trip-time':-progress*21+'ms'} as CSSProperties}>
      <MapArt route={frame.route} stop={frame.stop}/>
    </div>
    <div className="trip-seek">
      <input aria-label="패킷 이동 위치" aria-valuetext={`${frame.stop} · ${frame.title} · ${elapsed} ms`} type="range"
        min="0" max={end} value={Math.round(position)} onChange={e=>scrub(e.target.valueAsNumber)}
        style={{'--trip-progress':position/end*100+'%','--trip-width':100/frames.length+'%'} as CSSProperties}/>
      <span>끌어서 이동</span>
    </div>
    <div className="trip-stops">{stops.map(stop=><button key={stop} aria-current={frame.stop===stop?'step':undefined} onClick={()=>seek(frames.findIndex(f=>f.stop===stop),true)}>{stop}</button>)}</div>
    <div className="trip-info">
      <div className="row">
        <button className="btn secondary" aria-label="처음으로" onClick={()=>seek()}><RotateCcw size={17}/></button>
        <button className="btn secondary" aria-label="이전 단계" disabled={!index} onClick={()=>seek(index-1,true)}><ChevronLeft size={18}/></button>
        <b>{index+1} / {frames.length}</b>
        <button className="btn secondary" aria-label="다음 단계" disabled={index===frames.length-1} onClick={()=>seek(index+1,true)}><ChevronRight size={18}/></button>
        <span>누적 <b>{elapsed} ms</b> / 총 {total} ms</span>
      </div>
      <div aria-live="polite"><h2>{frame.title} <small>+{frame.ms} ms</small></h2><p>{frame.detail}</p></div>
      <a className="more" href={'#/topic/'+frame.topic}>{frame.topic==='index'?'인덱스':frame.topic.toUpperCase()} 개념 보기 <ArrowRight/></a>
      <small>실제 접속 없이 도메인만 사용합니다. 새 연결에서 같은 왕복 지연을 가정한 예시로, 재생 속도와 모의 시간은 다릅니다.</small>
    </div>
  </section>
}
