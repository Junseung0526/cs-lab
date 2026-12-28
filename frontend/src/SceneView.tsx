import {useLayoutEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {Box,ChartNoAxesColumn,MousePointerClick,Rotate3D,RotateCcw} from 'lucide-react'
import type {SceneInput,Block,Link,Tone,Scene} from './scene'
import systemScene from './SystemScenes'
import networkScene from './NetworkScenes'
import aiScene from './AiScenes'
import './SceneView.css'

const colors:Record<Tone,string>={
 mint:'#8de8bf',gold:'#ffcf5c',blue:'#9dcfff',coral:'#ff9e81',
 lilac:'#cebafa',paper:'#fff2d4',dim:'#91aea6',
}
const clamp=(angle:number)=>Math.max(-32,Math.min(32,Math.round(angle)))
const camera=(angle:number)=>{
 const yaw=angle*Math.PI/180
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const depth=(x:number,y:number)=>s*x+c*y
 const point=(x:number,y:number,z=0)=>[x*c-y*s,depth(x,y)*.65-z*.76] as const
 return {point,depth,c,s}
}
type Camera=ReturnType<typeof camera>
const path=(...points:readonly (readonly number[])[])=>'M'+points.join('L')+'Z'

function Solid({block:b,view,selected,pick}:{block:Block,view:Camera,selected:boolean,pick:()=>void}){
 const {point,s,c}=view
 const {w=62,d=44,h=28,z=0,tone='paper',shape,label,active}=b
 const [x,y]=point(b.x,b.y,z)
 const u=w/2,v=d/2,H=h*.76
 const a=point(-u,-v),r=point(u,-v),f=point(u,v),l=point(-u,v)
 const top=path(a,r,f,l)
 const disc=shape==='disk'
 const face=colors[tone]
 const side=s<0?[r,f]:[a,l]
 const wall=(a:readonly number[],b:readonly number[])=>path(a,b,[b[0],b[1]-H],[a[0],a[1]-H])
 const cap=disc?<ellipse rx={u} ry={v*.65}/>:<path d={top}/>
 const font=Math.min(21,(w-7)/Math.max(1,[...label].reduce((sum,ch)=>sum+(ch.charCodeAt(0)>127 ? .9 : .58),0)))
 return <g className="solid" style={{transform:'translate('+x+'px,'+y+'px)'}} role="button" tabIndex={0}
   aria-label={label+' · '+b.detail} aria-pressed={selected}
   onClick={pick} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}}}>
  <g className="solid-body" fill={face} stroke="#0c251e" strokeWidth="1.7" strokeLinejoin="round">
   <g opacity=".38" fill="#021b14" transform={'translate(3 '+(6+z*.76)+')'}>{cap}</g>
   {disc?<path d={'M-'+u+' 0a'+u+' '+v*.65+' 0 0 0 '+w+' 0v-'+H+'h-'+w+'Z'} fill="color-mix(in srgb,currentColor 65%,#102e24)" color={face}/>:<>
    <path d={wall(side[0],side[1])} fill="color-mix(in srgb,currentColor 49%,#102e24)" color={face}/>
    <path d={wall(l,f)} fill="color-mix(in srgb,currentColor 72%,#102e24)" color={face}/>
    <g transform={'matrix('+c+' '+s*.65+' 0 1 '+l[0]+' '+l[1]+')'} stroke="none">
     {shape==='server'&&Array.from({length:Math.max(1,Math.floor(H/11))},(_,i)=>
       <g key={i} transform={'translate(0 '+(-7-i*10)+')'}><rect x="5" width={w-10} height="5" rx="1" fill="#19443a"/>
        <rect x="8" y="1" width="5" height="3" fill={active?'#ffe68b':'#89f6c0'}/></g>)}
     {shape==='file'&&<path d={'M3 -3h'+(w-6)} stroke="#fff3ce" strokeWidth="2"/>}
     {shape==='chip'&&Array.from({length:Math.floor(w/9)-1},(_,i)=><rect key={i} x={8+i*9} y={-H/2} width="4" height={H/2+3} fill="#ffd475"/>)}
     {shape==='lock'&&<path d={'M'+u+' -'+H*.72+'v'+H*.44} stroke="#132c24" strokeLinecap="round" strokeWidth="5"/>}
    </g>
   </>}
   <g transform={'translate(0 '+(-H)+')'}>
    {shape==='lock'&&<path d="M-13 -5v-13a13 13 0 0 1 26 0v13" fill="none" stroke="#cbe3de" strokeWidth="6"/>}
    <g className="solid-lid">{cap}</g>
    <g transform="scale(.9 .84)" stroke="white" strokeWidth="1.3" opacity=".45" fill="none">{cap}</g>
    <text y="1" fill="#102c25" textAnchor="middle" dominantBaseline="central" fontSize={font} fontWeight="760" stroke="none">{label}</text>
    {active&&<path className="active-tip" d="M-6 -7H6L0 0Z" transform={'translate(0 '+(-v*.65-5)+')'} fill="#ffdf7b" strokeWidth="1"/>}
   </g>
  </g>
 </g>
}

function Cable({link,blocks,view}:{link:Link,blocks:Block[],view:Camera}){
 const [p,q]=[link.from,link.to].map(key=>blocks.find(b=>b.key===key))
 if(!p||!q)return null
 const [x,y]=view.point(p.x,p.y,(p.z??0)+(p.h??28)/2)
 const [endX,endY]=view.point(q.x,q.y,(q.z??0)+(q.h??28)/2)
 const length=Math.hypot(endX-x,endY-y)
 const angle=Math.atan2(endY-y,endX-x)*180/Math.PI
 const color=colors[link.tone??(link.flow?'gold':'mint')]
 return <g transform={'translate('+x+' '+y+') rotate('+angle+')'} pointerEvents="none">
  <path d={'M0 0H'+length} stroke={color} opacity={link.flow?1:.7} strokeWidth={link.width??3} strokeDasharray={link.dashed?'6 6':undefined}/>
  <path d="M-4 -5L4 0L-4 5" fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" transform={'translate('+length*.54+' 0)'}/>
  {link.flow&&<svg width={length} height="18" y="-9" overflow="visible">
   <g className="moving-packet"><rect x="-8" y="3" width="16" height="12" rx="3" fill={color} stroke="#162d25" strokeWidth="1.6"/><path d="M-4 6h8" stroke="white" strokeWidth="2"/></g>
  </svg>}
 </g>
}

// 재생 중 단계를 건너뛰어도 화면에 보이는 좌표에서 이어서 움직인다.
function usePositions(target:Block[],sort:boolean){
 const [positions,set]=useState(target)
 const current=useRef(target)
 useLayoutEffect(()=>{
   const previous=current.current
   if(previous===target)return
   const start=performance.now()
   let handle=0
   const move=(now:number)=>{
     const t=Math.min(1,Math.max(0,(now-start)/480))
     const progress=t*t*(3-2*t)
     const mix=(a:number,b:number)=>a+(b-a)*progress
     current.current=t===1?target:target.map(b=>{
       const a=previous.find(item=>item.key===b.key)
       if(!a)return b
       const shift=sort?Math.sign(b.x-a.x)*Math.sin(progress*Math.PI)*60:0
       return {...b,x:mix(a.x,b.x),y:mix(a.y,b.y)+shift,h:mix(a.h??28,b.h??28),
         z:mix(a.z??0,b.z??0)-Math.min(0,shift)*.45}
     })
     set(current.current)
     if(t<1)handle=requestAnimationFrame(move)
   }
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)move(start+480)
   else handle=requestAnimationFrame(move)
   return ()=>cancelAnimationFrame(handle)
 },[target,sort])
 return positions
}

function Stage({scene,angle,selected,pick,rotate,step,sort}:{sort:boolean,scene:Scene,angle:number,selected?:string,pick:(key:string)=>void,rotate:(v:number)=>void,step:number}){
 const drag=useRef({x:0,start:0,moved:false,pointer:-1})
 const view=camera(angle)
 const {point,depth}=view
 const {links}=scene
 const blocks=usePositions(scene.blocks,sort)
 const zoom=1-Math.max(0,Math.abs(angle)-10)*.008
 const order=blocks.toSorted((a,b)=>depth(a.x,a.y)-depth(b.x,b.y))
 return <svg className="space" viewBox="-260 -165 520 280" role="group" aria-label="입체 실습 장면"
  onPointerDown={e=>{drag.current={start:angle,x:e.clientX,moved:false,pointer:e.pointerId}}}
  onPointerMove={e=>{
    if(!e.buttons||!e.isPrimary||e.pointerId!==drag.current.pointer)return
    const delta=e.clientX-drag.current.x
    if(Math.abs(delta)<5&&!drag.current.moved)return
    drag.current.moved=true
    e.currentTarget.setPointerCapture(e.pointerId)
    rotate(clamp(drag.current.start+delta*100/e.currentTarget.clientWidth))
  }}
  onPointerUp={()=>{drag.current.pointer=-1}} onPointerCancel={()=>{drag.current.pointer=-1}}
  onClickCapture={e=>{if(drag.current.moved&&e.detail)e.stopPropagation()}}>
  <g stroke="#91d8b7" strokeWidth=".75" opacity=".16" pointerEvents="none">
   {Array.from({length:51},(_,i)=>(i-25)*26).map(n=><path key={n} d={'M'+point(n,-650)+'L'+point(n,650)+'M'+point(-650,n)+'L'+point(650,n)}/>)}
  </g>
  <g transform={'scale('+zoom+')'}>
  {links?.map((link,i)=><Cable key={step+'-'+i} link={link} view={view} blocks={blocks}/>)}
  {order.map(b=><Solid key={b.key} view={view} block={b} selected={b.key===selected} pick={()=>pick(b.key)}/>)}
  </g>
 </svg>
}

export default function SceneView({id,mode,frames,step,seek,children}:SceneInput&{seek:(step:number)=>void,children:ReactNode}){
 const [flat,setFlat]=useState(false)
 const [angle,rotate]=useState(-9)
 const [selection,choose]=useState<{key:string,scene:Scene}>()
 const scene=useMemo(()=>{
  const build=['array','sort','graph','cpu','memory'].includes(id)?systemScene:
   ['rag','embedding','attention','agent','mcp'].includes(id)?aiScene:networkScene
  return build({id,mode,frames,step})
 },[id,mode,frames,step])
 const selected=selection?.scene===scene?scene.blocks.find(b=>b.key===selection.key):undefined
 return <div className="scene-view">
  <div className="scene-tools">
   <div role="group" aria-label="장면 보기">
    <button aria-pressed={!flat} onClick={()=>setFlat(false)}><Box size={15}/>3D</button>
    <button aria-pressed={flat} onClick={()=>setFlat(true)}><ChartNoAxesColumn size={15}/>도표</button>
   </div>
   {!flat&&<small className="scene-instruction">드래그로 회전 · 블록을 눌러 자세히 보기</small>}
   {!flat&&<div className="scene-turn">
    <Rotate3D size={17}/><input type="range" aria-label="시점 회전" min="-32" max="32" value={angle} onChange={e=>rotate(+e.target.value)}/>
    <button aria-label="시점 복원" title="시점 복원" onClick={()=>rotate(-9)}><RotateCcw size={15}/></button>
   </div>}
  </div>
  {!flat&&<div className="scene-stage">
   <Stage sort={id==='sort'} scene={scene} angle={angle} selected={selected?.key} step={step} rotate={rotate}
    pick={key=>{seek(step);choose(selected?.key===key?undefined:{key,scene})}}/>
   <div className="scene-note-bar" aria-live="polite">
    <MousePointerClick size={17}/>
    <span>{selected?.detail??scene.hint}</span>
    {selected?.jump!==undefined&&selected.jump!==step&&
      <button onClick={()=>{seek(selected.jump!);choose(undefined)}}>{selected.jump+1}단계로 이동</button>}
   </div>
  </div>}
  {flat&&children}
 </div>
}
