import {useState} from 'react'
import {create} from 'zustand'
import {Download, WifiOff, CircleCheck} from 'lucide-react'

interface InstallPrompt extends Event {
  prompt():Promise<{outcome:'accepted'|'dismissed'}>
}
type InstallState={
  prompt?:InstallPrompt
  standalone:boolean
  online:boolean
  cache:'checking'|'ready'|'unavailable'
}
const useInstall=create<InstallState>(()=>({standalone:false,online:true,cache:'checking'}))

export function startPwa(){
  const update=useInstall.setState
  const network=()=>update({online:navigator.onLine})
  network()
  window.addEventListener('online',network)
  window.addEventListener('offline',network)
  update({standalone:matchMedia('(display-mode: standalone)').matches})
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault()
    update({prompt:event as InstallPrompt})
  })
  window.addEventListener('appinstalled',()=>update({standalone:true,prompt:undefined}))
  if(!import.meta.env.PROD||!('serviceWorker' in navigator)){
    update({cache:'unavailable'})
    return
  }
  const scope=import.meta.env.BASE_URL
  navigator.serviceWorker.register(scope+'sw.js',{scope,updateViaCache:'none'}).then(registration=>{
    if(registration.active){update({cache:'ready'});return}
    const worker=registration.installing??registration.waiting
    worker?.addEventListener('statechange',()=>{
      if(worker.state==='activated')update({cache:'ready'})
      if(worker.state==='redundant')update({cache:'unavailable'})
    })
  }).catch(()=>update({cache:'unavailable'}))
}

export function NetworkStatus(){
  const online=useInstall(s=>s.online)
  return online?null:<div className="row selected px-4 py-2 text-sm" role="status">
    <WifiOff size={16}/>오프라인 · 최신 릴리스와 외부 링크는 연결 후 확인하세요.
  </div>
}

export default function Install(){
  const {standalone,prompt,cache}=useInstall()
  const [message,setMessage]=useState('')
  async function install(){
    if(!prompt)return
    useInstall.setState({prompt:undefined})
    try{
      const choice=await prompt.prompt()
      setMessage(choice.outcome==='accepted'?'설치를 요청했습니다.':'설치를 취소했습니다.')
    }catch{setMessage('브라우저 메뉴에서 설치해 주세요.')}
  }
  return <section className="panel pad stack">
    <div className="between">
      <div className="row">
        <img width="44" height="44" className="rounded-xl" alt="" src={import.meta.env.BASE_URL+'icon-192.png'}/>
        <div><h2>CS Lab 앱 설치</h2><small className="row" role="status">
          {cache==='ready'?<><CircleCheck size={14}/>오프라인 학습 준비 완료</>:cache==='checking'?'오프라인 자료 저장 중…':'오프라인 저장을 사용할 수 없습니다.'}
        </small></div>
      </div>
      {standalone?<strong>설치됨</strong>:prompt&&<button className="btn" onClick={install}><Download size={16}/>앱 설치</button>}
    </div>
    {!standalone&&<details>
      <summary>기기별 설치 방법</summary>
      <p className="mt-2">iPhone과 iPad에서는 Safari 공유 메뉴에서 ‘홈 화면에 추가’를 선택하세요. Chrome과 Edge에서는 주소창의 설치 아이콘이나 브라우저 메뉴를 이용하세요.</p>
    </details>}
    <p>처음 한 번 온라인에서 자료를 저장하면 인터넷 없이도 학습할 수 있어요. 학습 기록은 이 브라우저에만 저장됩니다. 기기를 옮기기 전에 아래에서 백업하세요.</p>
    {message&&<small role="status">{message}</small>}
  </section>
}
