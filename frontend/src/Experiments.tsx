import {roomGrowth} from './roomGrowth'
import {useLab} from './store'
import './Experiments.css'

const racks = <>
  <path d="M0 46h18v-7h32v7h18" stroke="#36816e" strokeWidth="2" fill="none"/>
  {[6,37,21].map((x,i)=><g key={x} transform={`translate(${x} ${i===2?5:12})`}>
    <path d="M0 4 6 0H24V30L18 34H0Z"/>
    <path fill="#b9e5ce" d="M3 4 7 1H21L17 4Z"/>
    <path fill="#497779" d="M18 6 23 2V29L18 32Z"/>
    {[7,16,25].map((y,n)=><g key={y} transform={`translate(2 ${y})`}>
      <path fill="#708899" d="M0 0H14V6H0Z"/>
      <path fill="#283a47" d="M1 1H13V5H1Z"/>
      <path fill="#92ddc0" d="M2 2h5v1H2Z"/>
      <path className="rack-led" style={{animationDelay:(n-i)*.19+'s'}} fill={n===1?'#ffba67':'#7dfb9c'} d="M10 2h2v2h-2Z"/>
    </g>)}
  </g>)}
  <path className="rack-bits" fill="#118055" d="M1 45h4v2H1zm48 0h4v2h-4z"/>
</>
const desk = <>
  <path d="M3 37h62v5H3zM8 42h4v8H8zm48 0h4v8h-4z"/>
  <path fill="#cf854e" d="M4 38h60v2H4Z"/>
  <path d="M8 9h34v23H28v3h6v2H16v-2h6v-3H8Z"/>
  <path fill="#ffe7b4" d="M10 11h30v19H10z"/>
  <path fill="#244b47" d="M12 13h26v14H12z"/>
  <path fill="#76d7ae" d="M14 16h9v2h-9zm3 4h14v1H17zm0 3h6v1h-6z"/>
  <path className="rack-led" fill="#ffe676" d="M24 22h3v3h-3z"/>
  <g className="snooze">
    <path d="M40 37V26h2v-6h3v2h2v2h5v-2h2v-2h3v6h2v8h-2v3z"/>
    <path fill="#ec904b" d="M42 35v-8h2v-4h1v3h10v-3h1v5h1v5h-2v2z"/>
    <path fill="#fff0cd" d="M45 35v-3h2v-2h5v2h2v3z"/>
    <path d="M44 28h3v1h-3zm8 0h3v1h-3zm-4 3h3v1h-3z"/>
  </g>
  <path className="dream" d="M51 11h6v2h-2v2h-2v1h4v2h-6v-3h2v-2h-2z"/>
</>
const travel = <>
  <circle cx="33" cy="26" r="20" fill="#67b2e7" stroke="#1d3842" strokeWidth="2"/>
  <path fill="#91d596" d="M17 17h5v-5h8v4h-3v5h-4v4h6v3h6v6h-4v5h-4v4h-3v-8h-3v-7h-5v-8h1zm21-8h3v3h4v5h4v5h-5v5h-3v-5h-6v-7h3zm3 24h6v4h-3v3h-5v-5h2z"/>
  <path d="M20 14q-29 30-1 25T59 18Q64 9 51 11" fill="none" stroke="#21485c" strokeDasharray="3 2" strokeWidth="1.5"/>
  <g className="mail">
    <path d="M0 0h16v12H0Z"/>
    <path fill="#ffe9a4" d="M2 2h12v8H2Z"/>
    <path d="M2 2l6 5 6-5" fill="none" stroke="#643c2e" strokeWidth="1.5"/>
  </g>
</>
export default function Experiments(){
  const count=useLab(s=>roomGrowth(s.data).filter(item=>item.earned).length)
  return <nav aria-label="실험실" className="experiments">
    {[
      {id:'datacenter',title:'가상 데이터센터',caption:'서버 장애 복구',art:racks},
      {id:'workshop',title:'개발자 작업실',caption:`수집한 소품 ${count}개`,art:desk},
      {id:'journey',title:'인터넷 여행',caption:'패킷 따라가기',art:travel}
    ].map(({id,title,caption,art})=><a key={id} href={'#/'+id} className="panel lift">
      <span><strong>{title}</strong><small>{caption}</small></span>
      <svg viewBox="0 0 68 50" aria-hidden="true" fill="#1e3436">{art}</svg>
    </a>)}
  </nav>
}
