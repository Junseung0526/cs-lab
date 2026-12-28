import {useEffect,useRef,useState} from 'react'
import {ArrowRight,Cat,CloudRain,Check,Eye,Headphones,LampDesk,LibraryBig,Moon,Speaker,Sun,Sunset,Trophy,Gamepad2,Leaf} from 'lucide-react'
import {useLab} from './store'
import {recommended} from './catalog'
import {roomGrowth} from './roomGrowth'
import './Workshop.css'

const periods=[['낮',Sun],['노을',Sunset],['밤',Moon]] as const
const icons={books:LibraryBig,console:Gamepad2,phones:Headphones,speaker:Speaker,vine:Leaf,cup:Trophy}
const range=(n:number)=>Array.from({length:n},(_,i)=>i)
function useRoomParallax(){
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const scene=ref.current!
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0
    let point:PointerEvent|null=null
    const clamp=(v:number)=>Math.max(-1,Math.min(1,v))
    function paint(){
      frame=0
      if(!point||motion.matches){
        for(const key of ['--ws-x','--ws-y','--ws-gaze-x','--ws-gaze-y'])scene.style.removeProperty(key)
        return
      }
      const box=scene.getBoundingClientRect()
      if(!box.width||!box.height)return
      const x=(point.clientX-box.left)/box.width
      const y=(point.clientY-box.top)/box.height
      scene.style.setProperty('--ws-x',clamp(x*2-1).toFixed(3)+'px')
      scene.style.setProperty('--ws-y',clamp(y*2-1).toFixed(3)+'px')
      // Keep the pupils inside the face, relative to the cat in the 320 × 150 viewBox.
      scene.style.setProperty('--ws-gaze-x',(1.5*clamp((320*x-49)/45)).toFixed(2)+'px')
      scene.style.setProperty('--ws-gaze-y',clamp((150*y-104)/35).toFixed(2)+'px')
    }
    function follow(event:PointerEvent){
      if(motion.matches||!event.isPrimary)return
      point=event
      if(!frame)frame=requestAnimationFrame(paint)
    }
    function reset(){
      point=null
      if(frame)cancelAnimationFrame(frame)
      paint()
    }
    scene.addEventListener('pointerdown',follow,{passive:true})
    scene.addEventListener('pointermove',follow,{passive:true})
    scene.addEventListener('pointerleave',reset)
    scene.addEventListener('pointercancel',reset)
    motion.addEventListener('change',reset)
    return ()=>{
      reset()
      scene.removeEventListener('pointerdown',follow)
      scene.removeEventListener('pointermove',follow)
      scene.removeEventListener('pointerleave',reset)
      scene.removeEventListener('pointercancel',reset)
      motion.removeEventListener('change',reset)
    }
  },[])
  return ref
}
function WindowView({rain}:{rain:boolean}){
  return <>
    <rect x="10" y="5" width="135" height="96" fill="#211f38"/>
    <rect x="13" y="8" width="129" height="89" fill="url(#ws-sky)"/>
    <g clipPath="url(#ws-frame)">
      <g className="ws-heavens">
      <g className="ws-orbit">
        <circle cx="99" cy="34" r="15" fill="#fffaae" opacity=".25"/>
        <circle cx="99" cy="34" r="11" fill="#fff9c4"/>
        <circle cx="60" cy="-40" r="10" fill="#fffde5"/>
        <circle cx="65" cy="-44" r="9" fill="#282e61"/>
      </g>
      <g className="ws-stars" fill="#fffedd">{range(23).map(i=><rect key={i} className="ws-glint" style={{animationDelay:-i*.37+'s'}} x={16+(i*31)%120} y={10+(i*i*13)%45} width={i%4?1:2} height={i%4?1:2}/>)}</g>
      <g className="ws-clouds" fill="#ffedd7">
        <path d="M-3 30h24v-4h8v-4h12v3h7v4h16v3H-3zM40 47h17v-3h6v-4h12v5h13v4H40zM105 24h10v-3h6v-3h12v3h8v5h-36z"/>
      </g>
      </g>
      <path className="ws-roofs" fill="var(--distant)" d="M5 50h18v5h12v-8h11v13h14v-6h9v-5h9v12h13v-3h14v-8h8v-7h16v6h21v54H5z"/>
      <g className="ws-skyline">
        {range(10).map(i=><g key={i} transform={'translate('+(6+i*14)+' '+(56+i*29%19)+')'}>
          <path fill={i%2?'var(--near)':'var(--mid)'} d="M0 0h15v46H0zM4-3h8v3H4zM5-8h1v5H5z"/>
          {range(12).map(j=><path key={j} transform={'translate('+(2+j%3*4)+' '+(3+Math.floor(j/3)*6)+')'} fill={(i+j*j)%5<2?'var(--light)':'#242742'} opacity=".76" d="M0 0h2v3H0z"/>)}
        </g>)}
        <path fill="#24253a" d="M0 86h24v-2h7v-5h4v4h8v5h33v-8h13v-6h14v9h16v-6h31v28H0z"/>
      </g>
      {rain&&<g className="ws-rain">
        <rect width="148" height="100" fill="#1c3455" opacity=".47"/>
        {range(42).map(i=><path key={i} d={`M${18+(i*59)%139} -10l-2 9`} stroke="#cdf2ff" opacity={i%3?.5:.9}
          style={{animationDuration:.56+i%4*.14+'s',animationDelay:-i*.137+'s'}}/>)}
      </g>}
      <path className="ws-glass" fill="#fff6cf" opacity=".18" d="M13 0h35L-6 105h-35zM62 0h7L15 105H8zM133 0h14L93 105H79z"/>
      <path d="M13 15h129M13 18h129" stroke="#322337" opacity=".54"/>
    </g>
    <path fill="#392739" d="M54 7h4v91h-4zM102 7h4v91h-4zM11 36h132v3H11zM6 97h142v5H6z"/>
    <path fill="#996455" d="M6 96h142v2H6zM54 8h1v88h-1zM102 8h1v88h-1z"/>
  </>
}
function Monitor(){
  return <>
    <path fill="#242035" d="M159 93h17v15h12v5h-41v-5h12z"/>
    <path fill="#60516a" d="M163 97h13v11h-13zM148 108h39v2h-39z"/>
    <rect x="119" y="42" width="97" height="57" rx="3" fill="#191c31" stroke="#96645c"/>
    <path fill="#3a3957" d="M123 46h89v45h-89z"/>
    <path fill="#222b43" d="M141 52h71v39h-71z"/>
    {['#f17c66','#fdda91','#72deb8'].map((fill,i)=><rect key={fill} x={126+i*4} y="48" width="2" height="2" fill={fill}/>)}
    {range(7).map(i=><path key={i} d={'M126 '+(55+i*4)+'h'+(6+i%3*3)} stroke="#a59cb9" opacity=".75"/>)}
    {range(7).map(i=><g key={i} transform={'translate('+(145+i%4*4)+' '+(55+i*4)+')'}>
      <rect width={6+i%4*2} height="2" fill={i%2?'#f6889d':'#59bfdd'}/>
      <rect x={9+i%4*2} width={8+(i*11)%16} height="2" fill={i%3?'#ffce92':'#8adab4'}/>
    </g>)}
    <path className="ws-typing" stroke="#8adab4" strokeWidth="2" d="M153 84h25"/>
    <path className="ws-caret" fill="#fff" d="M153 82h2v4h-2z"/>
    <g clipPath="url(#ws-display)">
      <path className="ws-reflection" fill="#c6edff" opacity=".09" d="M169 43h13l-24 51h-13zM185 43h4l-24 51h-4z"/>
    </g>
    <path fill="#8adab4" d="M206 94h3v1h-3z"/>
    <path fill="#2c2434" d="M132 116h67l5 11h-77z"/>
    <path fill="#977475" d="M132 115h67l5 9h-77z"/>
    {range(3).map(i=><path key={i} stroke={i===2?'#ffcf97':'#efe4ca'} strokeWidth="2" strokeDasharray="4 1" d={'M'+(134-i*2)+' '+(117+i*3)+'h'+(64+i*4)}/>)}
    <path fill="#43344a" d="M215 114q10-13-6-19" stroke="#1f1930"/>
    <rect x="210" y="114" width="10" height="12" rx="4" fill="#d2afa0" stroke="#38273a"/>
    <path d="M215 115v4" stroke="#403048"/>
  </>
}
function Ginger({pets}:{pets:number}){
  return <g transform="translate(44 88)">
    <ellipse cx="19" cy="34" rx="30" ry="4" fill="#422338" opacity=".68"/>
    <g key={pets} className={pets?'ws-pet':''}>
      <path className="ws-tail" fill="none" stroke="#ed9957" strokeWidth="6" d="M34 26h11v-5h5V10h-5"/>
      <path fill="#ca6638" d="M0 32V18h4v-5h8V9h20v3h5v4h4v13h-5v4H0z"/>
      <path fill="#f4a655" d="M0 30V18h4v-5h8V9h18v4h5v4h3v10h-5v3z"/>
      <path fill="#c5623c" d="M18 9h3v6h-3zM25 9h3v7h-3zM32 13h3v6h-3z"/>
      <g className="ws-breathe">
        <path fill="#ffb969" d="M-5 3h3v3h3v3h9V6h3V3h3v18h-3v4H-2v-4h-3z"/>
        <path fill="#c86840" d="M2 9h2v4H2zM7 9h2v4H7z"/>
        <path fill="#ffe5ba" d="M-4 21h6v-3h7v3h6v3H-4zM-4 28H6v4H-4zM10 28h8v4h-8z"/>
        <path className="ws-eyes" fill="#33243c" d="M-1 15h2v3h-2zM10 15h2v3h-2z"/>
        <path fill="#572c35" d="M4 19h3v2H4z"/>
      </g>
      {!!pets&&<path className="ws-heart" fill="#ff6574" stroke="#fff2ce" d="M1-6v-5h3v-2h3v3h3v-3h4v2h2v5h-3v3h-3v3H7v-3H4v-3z"/>}
    </g>
  </g>
}
type Items=ReturnType<typeof roomGrowth>
function Decorations({items,preview}:{items:Items,preview:boolean}){
  const art={
    books:<g transform="translate(171 8)">{['#e58160','#77bfa1','#ffd581','#e1ab86','#9992cf'].map((c,i)=><g key={c} transform={'translate('+i*6+' '+(i%3*2)+')'}><rect fill={c} width="5" height={19-i%3*2}/><rect fill="#74445a" y="4" width="5" height="2"/></g>)}</g>,
    console:<g transform="translate(85 109)">
      <rect fill="#d7bc98" width="24" height="14" rx="2" stroke="#3f2735"/>
      <rect fill="#324155" x="5" y="2" width="14" height="10"/>
      <path fill="#69d5bb" d="M6 9h3V6h4v4h5v1H6z"/><path stroke="#503447" d="M1 6h3M2 5v3M20 6h2M21 8h2"/>
    </g>,
    phones:<g transform="translate(211 55)">
      <path d="M0 0v-9q0-20 19-13q7 3 7 12V0" fill="none" stroke="#171934" strokeWidth="5"/>
      {[0,24].map(x=><rect key={x} x={x-4} y="-4" width="9" height="17" rx="3" fill="#5a8c88" stroke="#213148" strokeWidth="2"/>)}
    </g>,
    speaker:<g transform="translate(228 87)"><rect fill="#372337" width="20" height="29" stroke="#bb7755"/>{[7,20].map(y=><circle key={y} cx="10" cy={y} r={y===7?4:6} fill="#212036" stroke="#c88654"/>)}</g>,
    vine:<g transform="translate(124 0)">
      <path stroke="#553449" fill="none" d="M0 0l-12 23h24L0 0"/>
      <path fill="#c26949" d="M-12 23h24L7 36H-7z"/>
      {[-12,-7,1,9,13].map((x,i)=><path key={x} transform={'translate('+x+' '+(18+i%3*2)+')'} fill={i%2?'#437d67':'#76b273'} d="M0 0h6v6H3v6H0v6h-4V5h4z"/>)}
    </g>,
    cup:<g transform="translate(228 7)"><path fill="none" stroke="#ed9d47" strokeWidth="2" d="M0 2h-4v6h5M12 2h4v6h-6"/><path fill="#ffd168" d="M0 0h12v9H9v3H7v5h5v3H0v-3h5v-5H3V9H0z"/><path className="ws-glint" stroke="white" d="M1 2h5M3 0v5"/></g>
  }
  return items.map(i=>(preview||i.earned)&&<g className="ws-arrive" key={i.id}>{art[i.id]}</g>)
}
function Room({items,preview,period}:{items:Items,preview:boolean,period:number}){
  const scene=useRoomParallax()
  const [lit,toggle]=useState(true)
  const [rain,setRain]=useState(false)
  const [pets,pet]=useState(0)
  const lightLabel=lit?'조명 끄기':'조명 켜기'
  return <>
    <div ref={scene} className="ws-art" data-period={period} data-lit={lit}>
      <svg viewBox="0 0 320 150" shapeRendering="crispEdges" role="img" aria-label="도시가 내려다보이는 창가의 개발자 책상과 치즈 고양이">
        <defs>
          <linearGradient id="ws-sky" x2="0" y2="1"><stop stopColor="var(--sky)"/><stop offset=".78" stopColor="var(--horizon)"/></linearGradient>
          <radialGradient id="ws-shine"><stop stopColor="#ffdd89" stopOpacity=".7"/><stop offset="1" stopColor="#ff9d60" stopOpacity="0"/></radialGradient>
          <clipPath id="ws-display"><rect x="123" y="46" width="89" height="45"/></clipPath>
          <clipPath id="ws-frame"><rect x="13" y="8" width="129" height="89"/></clipPath>
        </defs>
        <rect width="320" height="150" fill="var(--wall)"/>
        <path fill="#201e3a" opacity=".28" d="M144 0v108H0v-6h140V0zM168 32h92v7h-92zM310 0h10v119h-10z"/>
        <WindowView rain={rain}/>
        <path fill="#503342" d="M163 27h98v6h-98zM171 33h6v6h-6zM247 33h6v6h-6z"/>
        <path stroke="#cf8866" strokeWidth="2" d="M163 28h98"/>
        <path fill="#f3d8a8" d="M269 11h32v37h-32z"/>
        <path fill="#557b88" d="M272 14h26v28h-26z"/><circle cx="289" cy="22" r="5" fill="#fba977"/>
        <path fill="#22354b" d="M272 37l10-12 9 10 7-6v13h-26z"/>
        <path fill="#ffca76" d="M248 49h11v12h-11z"/><path stroke="#93665c" d="M250 53h6M250 56h4"/>
        <rect y="111" width="320" height="39" fill="#734049"/>
        <path fill="#bd7554" d="M0 111h320v26H0z"/>
        <path stroke="#9f5a48" d="M0 116h320M0 126h320M0 134h320M0 144h320"/>
        <path stroke="#ffbb7c" strokeWidth="2" d="M0 137h320"/>
        <path fill="#473450" d="M122 112h108l11 19H109z"/>
        <g transform="translate(14 116)">
          <path fill="#397365" d="M0-10l-14-27 10 3 7 16 4-24 8 2-5 21 12-14 5 3-15 20z"/>
          <path fill="#7ba969" d="M1-13l-7-29 6 6 4 20 16-23 2 6-14 21z"/>
          <path fill="#f0b78b" d="M-6-15h23L14 0H-3z"/><path stroke="#a76357" strokeWidth="3" d="M-6-11h23"/>
        </g>
        <Monitor/>
        <path d="M263 114h34M280 113l15-34-25-15" strokeWidth="5" stroke="#2a2636" fill="none"/>
        <circle cx="295" cy="79" r="5" fill="#a16946"/>
        <path fill="#316158" d="M251 78v-9h5v-6h6v-5h11v5h6v6h3v9z"/>
        <path fill="#78a589" d="M255 72v-4h4v-3h4v-2h4v4h-4v5z"/>
        <g className="ws-lamp">
          <ellipse cx="266" cy="84" rx="74" ry="68" fill="url(#ws-shine)"/>
          <path fill="#fff4ae" d="M251 76h31v3h-31z"/>
          <path fill="#fff497" opacity=".17" d="M251 79h31l28 47h-89z"/>
        </g>
        <path stroke="#f5cca1" strokeWidth="3" fill="none" d="M270 110h6v7h-6"/>
        <rect x="255" y="106" width="15" height="16" rx="3" fill="#fff2c4"/>
        <path fill="#6d4947" d="M256 106h13v2h-13z"/>
        <path className="ws-steam" stroke="#ffedda" fill="none" d="M260 104q-4-4 0-8M265 102q4-4 0-9"/>
        <Decorations items={items} preview={preview}/>
        <Ginger pets={pets}/>
        {range(12).map(i=><rect className="ws-mote" key={i} x={10+i*27} y={30+i*31%66} width="1" height="1" fill="#fff8cb" style={{animationDelay:-i*.83+'s'}}/>)}
      </svg>
      <button className="ws-window" aria-label="창문에 비 내리기" aria-pressed={rain} title={rain?'비 그치기':'비 내리기'} onClick={()=>setRain(!rain)}/>
      <button className="ws-cat" aria-label="고양이 쓰다듬기" title="고양이 쓰다듬기" onClick={()=>pet(p=>p+1)}/>
      <button className="ws-switch" aria-label="스탠드 전원" aria-pressed={lit} title={lightLabel} onClick={()=>toggle(!lit)}/>
      {preview&&<b className="ws-preview">미리보기</b>}
    </div>
    <div className="ws-tools">
      <button onClick={()=>toggle(!lit)}><LampDesk size={17}/>{lightLabel}</button>
      <button onClick={()=>pet(p=>p+1)}><Cat size={17}/>쓰다듬기</button>
      <button aria-pressed={rain} onClick={()=>setRain(!rain)}><CloudRain size={17}/>{rain?'비 그치기':'비 내리기'}</button>
      <small aria-live="polite">{pets?['골골골…','야옹!','가르릉…'][pets%3]:'창문과 조명, 고양이를 눌러 보세요'}</small>
    </div>
  </>
}

export default function Workshop(){
  const data=useLab(s=>s.data)
  const [period,setPeriod]=useState(()=>{
    const hour=new Date().getHours()
    return hour<6||hour>=20?2:hour>=17?1:0
  })
  const [preview,show]=useState(false)
  const topic=recommended(data)
  const href='#/topic/'+topic.id
  const items=roomGrowth(data)
  const count=items.filter(i=>i.earned).length
  return <section className="workshop">
    <header><h2>창밖 풍경</h2>
      <div>{periods.map(([label,Icon],i)=><button key={label} aria-pressed={period===i} onClick={()=>setPeriod(i)}><Icon size={16}/>{label}</button>)}</div>
    </header>
    <div className="panel"><Room period={period} items={items} preview={preview}/></div>
    <header><h2>모은 소품 <span>{count} / {items.length}</span></h2>
      <button aria-pressed={preview} onClick={()=>show(!preview)}><Eye size={16}/>{preview?'내 방으로 돌아가기':'완성된 방 미리보기'}</button>
    </header>
    <div className="ws-items">
      {items.map(item=>{
        const Icon=icons[item.id]
        return <a key={item.id} className="panel lift" href={item.href??href}>
          <Icon size={21}/><div><strong>{item.name}</strong>
          <small>{item.goal} {Math.min(item.count,item.target)} / {item.target}{item.unit}</small></div>
          {item.earned?<Check size={18} aria-label="획득"/>:<ArrowRight size={16}/>}
        </a>
      })}
    </div>
    <a className="btn" href={href}>다음 수업 · {topic.title}<ArrowRight size={16}/></a>
  </section>
}
