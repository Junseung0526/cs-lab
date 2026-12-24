const input=['A','B','C','D']
const spacing=48
export default function StackScene({step,queue}:{step:number,queue:boolean}){
 const removed=Math.max(0,step-input.length)
 const waiting=input.slice(Math.min(step,4))
 const memory=input.slice(queue?removed:0,Math.min(step,4)-(queue?0:removed))
 const output=(queue?input:input.toReversed()).slice(0,removed)
 const active=output.at(-1)??memory.at(-1)
 const top=queue?'큐 · 앞에서 꺼내기':'스택 · 위에서 꺼내기'
 const label=(title:string,items:string[])=>title+' '+(items.join(', ')||'없음')
 return <div className="sim-board sim-stack">
 <svg viewBox="0 0 400 242" role="img" aria-label={[label('입력 대기',waiting),label(top,memory),label('출력 순서',output)].join('. ')}>
 <g fill="var(--ink)" fontSize="14" fontWeight="630" textAnchor="middle">
 <text x="65" y="23">입력 대기</text>
 <text x="200" y="23">{top}</text>
 <text x="334" y="23">출력 순서</text>
 </g>
 {[64,200,336].map(x=><g key={x}><rect x={x-39} y={36} width="78" height="202" rx="12" fill="var(--paper)" fillOpacity=".68" stroke="var(--line)"/>
 {[0,1,2,3].map(i=><rect key={i} x={x-29} y={45+i*spacing} width="58" height="39" rx="8" fill="none" stroke="var(--line)" strokeDasharray="4 4"/>)}</g>)}
 <path d="M110 64h41l-6 -5m6 5-6 5M247 64h41l-6 -5m6 5-6 5" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/>
 {input.map((v,i)=>{
 const pending=waiting.includes(v)
 const exiting=output.includes(v)
 const x=pending?64:exiting?336:200
 const y=pending?i-step:exiting?output.indexOf(v):queue?memory.indexOf(v):3-i
 return <g key={v} className="stack-block" style={{transform:`translate(${x}px,${y*spacing+45}px)`}}>
 <rect x="-29" y="0" width="58" height="39" rx="8" fill={active===v?'var(--accent)':pending?'var(--paper)':'var(--soft)'} stroke={pending?'var(--line)':'var(--accent)'}/>
 <text textAnchor="middle" y="26" fontSize="18" fontWeight="680" fill={active===v?'white':'var(--ink)'}>{v}</text>
 </g>
 })}
 </svg>
 </div>
}
