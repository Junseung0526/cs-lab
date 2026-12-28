import GatherTitle from './GatherTitle'
import Island from './Island'
import {useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {ArrowDownToLine,ArrowUpFromLine,Box,RotateCcw,X} from 'lucide-react'
import './Desk.css'

const letter=(i:number)=>String.fromCharCode(65+i%26)
const colors=['#ffcd58','#81d9b0','#ff946c','#9fc3ff']
const initial={out:[] as number[],stack:[0,1],queue:[0,1],next:2,message:'A, B 순서로 넣었습니다. 어느 블록부터 나올까요?'}
function Blocks(){
 const [angle,rotate]=useState(-24)
 const [state,set]=useState(initial)
 const {stack,queue,next,message}=state
 function push(){
   set({out:[],stack:[...stack,next],queue:[...queue,next],next:next+1,message:letter(next)+'를 스택 맨 위와 큐 맨 뒤에 넣었습니다.'})
 }
 function pop(){
   set({out:[stack.at(-1)!,queue[0]],stack:stack.slice(0,-1),queue:queue.slice(1),next,
    message:'스택은 '+letter(stack.at(-1)!)+' · 큐는 '+letter(queue[0])+' 블록을 꺼냈습니다.'})
 }
 return <>
 <div className="workbench" style={{'--yaw':angle+'deg'} as CSSProperties}
   onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId)}}
   onPointerMove={e=>{
    if(!e.currentTarget.hasPointerCapture(e.pointerId))return
    const box=e.currentTarget.getBoundingClientRect()
    rotate(Math.max(-42,Math.min(42,Math.round(((e.clientX-box.left)/box.width-.5)*84))))
   }}>
   {[stack,queue].map((items,j)=><div key={j} className="bench-lane">
    <h3>{j?'큐':'스택'} <span>{j?'FIFO':'LIFO'}</span></h3>
    <div className="bench-view" aria-hidden>
      <div className="bench-base"/>
      {(state.out.length?[...items,state.out[j]]:items).map((id,i)=><div key={id} className={'bench-slot'+(i===items.length?' depart':'')} style={{
        transform:'translate3d('+(j?((i===items.length?0:i)-1.5)*1.09:0)+'em,'+(j?0:-i*1.02)+'em,0)',
        '--block':colors[id%4]
      } as CSSProperties}>
        <div className="bench-cube">
          <b>{letter(id)}</b><i/><i/><i/>
        </div>
      </div>)}
    </div>
    <div className="bench-caption">{j?'먼저 넣은 순서':'나중에 넣은 순서'}
      <output>{(j?items:items.toReversed()).map(letter).join(' → ')||'비었어요'}</output>
    </div>
   </div>)}
 </div>
 <div className="row bench-angle"><label htmlFor="angle">시점 회전</label><input id="angle" type="range" min="-42" max="42" value={angle} onChange={e=>rotate(+e.target.value)}/><span>{angle}°</span></div>
 <p className="bench-result" aria-live="polite"><span key={message}>{message}</span></p>
 <div className="row bench-actions">
   <button className="btn" disabled={stack.length>=4} onClick={push}><ArrowDownToLine size={16}/>{stack.length===4?'가득 참':letter(next)+' 넣기'}</button>
   <button className="btn secondary" disabled={!stack.length} onClick={pop}><ArrowUpFromLine size={16}/>꺼내기</button>
   <button className="btn secondary" aria-label="실습 초기화" onClick={()=>{set(initial);rotate(-24)}}><RotateCcw size={16}/></button>
 </div>
 </>
}

export default function Desk(){
 const dialog=useRef<HTMLDialogElement>(null)
 const opener=useRef<HTMLButtonElement>(null)
 const [open,set]=useState(false)
 const motion=useRef<Animation|null>(null)
 useLayoutEffect(()=>{
   if(!open)return
   const panel=dialog.current!
   panel.showModal()
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const from=opener.current!.getBoundingClientRect()
   const to=panel.getBoundingClientRect()
   const dx=from.left+from.width/2-to.left-to.width/2
   const dy=from.top+from.height/2-to.top-to.height/2
   motion.current=panel.animate([
    {transform:`translate(${dx}px,${dy}px) scale(.14)`,opacity:0,borderRadius:'72px'},
    {transform:'none',opacity:1,borderRadius:'16px'}
   ],{duration:500,easing:'cubic-bezier(.18,.86,.19,1)'})
   return ()=>{motion.current?.cancel();motion.current=null}
 },[open])
 function close(){
   const animation=motion.current
   if(!animation||matchMedia('(prefers-reduced-motion: reduce)').matches){
     dialog.current?.close()
     return
   }
   if(animation.onfinish)return
   animation.onfinish=()=>dialog.current?.close()
   animation.playbackRate=-1.9
   animation.play()
 }
 return <>
 <button ref={opener} type="button" className="art" aria-label="스택과 큐 3D 실습 열기" aria-haspopup="dialog"
  onClick={()=>set(true)}>
  <Island/>
  <span><Box size={15}/>스택과 큐 3D</span>
 </button>
 <dialog ref={dialog} aria-label="스택과 큐 3D 실습" className="bench-dialog" onClose={()=>set(false)}
  onCancel={e=>{e.preventDefault();close()}}
  onClick={e=>{if(e.target===e.currentTarget)close()}}>
  <section>
   <div className="between"><GatherTitle title="스택과 큐"/><button aria-label="실습 닫기" onClick={close}><X size={21}/></button></div>
   {open&&<Blocks/>}
  </section>
 </dialog>
 </>
}
