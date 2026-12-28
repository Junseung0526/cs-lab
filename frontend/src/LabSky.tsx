import './LabSky.css'

const sequence=(n:number)=>Array.from({length:n},(_,i)=>i)

// Horizontal steps keep the silhouettes crisp at every banner width.
function ridge(heights:number[]){
  const points=sequence(200).map(i=>{
    const p=i*(heights.length-1)/200
    const left=Math.floor(p)
    const y=heights[left]+(heights[left+1]-heights[left])*(p-left)
    const rock=Math.sin(i*7)*4+Math.sin(i*13)*3
    return 'V'+Math.round((y+rock)/4)*4+'h5'
  })
  return 'M0 262'+points.join('')+'V262Z'
}
const distant=ridge([204,162,187,140,155,180,193,176,155,192,130,171,193,162,205,194,171,149,183,142,110])
const middle=ridge([173,161,211,156,201,142,171,194,211,243,212,191,209,237,211,239,216,191,201,152])
const shore=ridge([190,191,240,210,184,219,209,241,222,245,255,244,258,253,234,197,219])
const windows=sequence(75).map(i=>{
  const x=285+(i*113)%697
  const y=260-(i%3)*3
  return <rect key={i} x={x} y={y} width={i%4?2:4} height="2" opacity={i%3?.65:1}/>
})

function Aurora(){
  return <svg className="lab-sky-veil" viewBox="0 0 1000 320" preserveAspectRatio="none">
    <defs>
      <linearGradient id="lab-sky-green" x2=".1" y2="1">
        <stop stopColor="#79dfcf" stopOpacity="0"/>
        <stop offset=".58" stopColor="#32dcb2" stopOpacity=".22"/>
        <stop offset="1" stopColor="#78ffe1" stopOpacity=".8"/>
      </linearGradient>
      <linearGradient id="lab-sky-lilac" x2="0" y2="1">
        <stop stopColor="#706dd9" stopOpacity="0"/>
        <stop offset=".8" stopColor="#c2a6ed" stopOpacity=".26"/>
        <stop offset="1" stopColor="#9a9ff4" stopOpacity=".58"/>
      </linearGradient>
      <pattern id="lab-sky-folds" width="41" height="300" patternUnits="userSpaceOnUse" patternTransform="skewX(-13)">
        <path fill="#fff" opacity=".7" d="M0 0h41v300H0z"/>
        <path fill="#fff" opacity=".5" d="M0 0h2v300H0zM7 0h11v300H7zM22 0h4v300h-4zM29 0h1v300h-1z"/>
      </pattern>
      <mask id="lab-sky-drape"><rect width="1000" height="320" fill="url(#lab-sky-folds)"/></mask>
    </defs>
    <g mask="url(#lab-sky-drape)">
      <path fill="url(#lab-sky-lilac)" d="M170-90H1010V90Q900 10 744 100C569 207 538 53 430 134Q355 189 170 171Z"/>
      <path fill="url(#lab-sky-green)" d="M235-105H1010V40C926 48 914 110 824 118S690 60 617 86C539 115 505 221 235 198Z"/>
      <path fill="url(#lab-sky-green)" opacity=".55" d="M380-70H1010V105C918 81 879 192 754 157S622 71 540 158L380 190Z"/>
    </g>
  </svg>
}

export default function LabSky(){
  return <div className="lab-sky" aria-hidden="true">
    <div className="lab-sky-world">
      <Aurora/>
      <div className="lab-sky-stars">
        {sequence(83).map(i=><i key={i} style={{left:(i*73%101)+'%',top:((i*i+31*i)%67)+'%',animationDelay:-(i%19)*.41+'s'}}/>)}
        <svg viewBox="0 0 1000 320" preserveAspectRatio="none">
          <path d="M378 64L412 84 468 48 497 71 536 61M871 135L920 112 940 63 974 42" fill="none" stroke="#c7eafa" strokeOpacity=".31" strokeWidth=".8"/>
          {[[378,64],[412,84],[468,48],[497,71],[536,61],[871,135],[920,112],[940,63],[974,42]].map(([x,y])=><path key={x} transform={'translate('+x+' '+y+')'} fill="#e4fffb" d="M-1-4h2v3h3v2H1v3h-2V1h-3v-2h3z"/>)}
        </svg>
      </div>
      <div className="lab-sky-streak"/><div className="lab-sky-streak lab-sky-second"/>
      <svg className="lab-sky-hills" viewBox="0 0 1000 320" preserveAspectRatio="none" shapeRendering="crispEdges">
        <path fill="#305469" opacity=".82" d={distant}/>
        <path fill="#16394b" d={middle}/>
        <path fill="#082635" d={shore}/>
        <g fill="#ffdc91">{windows}</g>
        <path fill="#144255" d="M0 262h1000v58H0z"/>
        <path fill="#082839" d="M0 262h386v6h83v4h-41v7h-98v16h-51v25H0zM1000 262H839v4h-31v5h80v4h32v8h80z"/>
        <g className="lab-sky-ripples">
          {sequence(89).map(i=><rect key={i} x={293+(i*181)%700} y={264+i*13%56} width={5+i*13%29} height={i%3?1:2} fill={i%9?'#90f7dd':'#ffdd9f'} opacity={.08+(i%7)*.045}/>)}
        </g>
      </svg>
    </div>
  </div>
}
