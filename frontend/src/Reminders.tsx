import {useEffect,useState} from 'react'
import {Bell,CalendarPlus} from 'lucide-react'
import {day} from './store'
import {dueToday,reviewCalendar,validTime} from './reminderTime'

const key='cs-lab-reminder'
const changed=key+'-changed'
const failure=key+'-failure'
const unavailable='이 환경에서는 브라우저 알림을 사용할 수 없어요. 캘린더에 일정을 추가해 주세요.'
const denied='알림이 차단됐어요. 브라우저의 사이트 설정에서 알림을 허용해 주세요.'
const unsaved='설정을 저장하지 못했어요. 사이트 저장 권한을 확인해 주세요.'

function permission(){
  if(typeof Notification==='undefined'||typeof navigator==='undefined'||!navigator.serviceWorker) return 'unsupported'
  return Notification.permission
}
function preferences(){
  try{
    const time=localStorage.getItem(key+'-time')
    return {time:validTime(time)?time:'20:00',enabled:localStorage.getItem(key)==='on'}
  }catch{return {time:'20:00',enabled:false}}
}
async function registration(){
  const reg=await navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL)
  if(!reg?.active||reg.scope!==location.origin+import.meta.env.BASE_URL||!reg.showNotification) throw new Error('알림 기능이 준비되지 않았어요. 잠시 뒤 다시 시도해 주세요.')
  return reg
}
async function notify(){
  const reg=await registration()
  const now=new Date()
  const {time,enabled}=preferences()
  if(!enabled||!dueToday(time,localStorage.getItem(key+'-last'),now)) return
  await reg.showNotification('CS Lab 복습 시간',{body:'플래시카드로 15분간 복습해 보세요.',tag:key})
  localStorage.setItem(key+'-last',day(+now))
}
export function ReminderClock(){
  useEffect(()=>{
    let timer:number|undefined
    async function check(){
      try{
        if(permission()!=='granted')return
        const {time,enabled}=preferences()
        if(!enabled||!dueToday(time,localStorage.getItem(key+'-last'),new Date()))return
        if(navigator.locks) await navigator.locks.request(key,notify)
        else await notify()
      }catch{window.dispatchEvent(new Event(failure))}
    }
    function schedule(){
      window.clearInterval(timer)
      if(!preferences().enabled)return
      void check()
      timer=window.setInterval(check,30000)
    }
    schedule()
    window.addEventListener(changed,schedule)
    window.addEventListener('storage',schedule)
    document.addEventListener('visibilitychange',check)
    return ()=>{
      window.clearInterval(timer)
      window.removeEventListener(changed,schedule)
      window.removeEventListener('storage',schedule)
      document.removeEventListener('visibilitychange',check)
    }
  },[])
  return null
}

export default function Reminders(){
  const [prefs,setPrefs]=useState(preferences)
  const [access,setAccess]=useState(permission)
  const [offline,setOffline]=useState(false)
  const [notice,setNotice]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    function sync(){setAccess(permission());setOffline(!navigator.onLine);setPrefs(preferences())}
    function failed(){setNotice('알림을 보내지 못했어요. 브라우저와 기기 알림 설정을 확인해 주세요.')}
    sync()
    window.addEventListener(failure,failed)
    for(const event of ['focus','online','offline','storage'])window.addEventListener(event,sync)
    return ()=>{
      window.removeEventListener(failure,failed)
      for(const event of ['focus','online','offline','storage'])window.removeEventListener(event,sync)
    }
  },[])
  function save(name:string,value:string){
    try{
      localStorage.setItem(name,value)
      setPrefs(preferences())
      setNotice('')
      window.dispatchEvent(new Event(changed))
    }catch{setNotice(unsaved)}
  }
  async function enable(test:boolean){
    setBusy(true)
    setNotice('')
    try{
      const result=permission()==='default'?await Notification.requestPermission():permission()
      setAccess(result)
      if(result!=='granted'){
        if(result==='default')setNotice('알림 권한을 허용해야 받을 수 있어요.')
        return
      }
      const reg=await registration()
      if(test){
        await reg.showNotification('CS Lab 알림 테스트',{body:'이 알림을 누르면 플래시카드가 열려요.',tag:key+'-test'})
        setNotice('테스트 알림을 보냈어요.')
      }else save(key,'on')
    }catch{setNotice('알림을 준비하지 못했어요. 기기 설정과 앱 설치 상태를 확인해 주세요.')}
    finally{setBusy(false)}
  }
  function download(){
    try{
      const file=new Blob([reviewCalendar(prefs.time,location.origin+import.meta.env.BASE_URL)],{type:'text/calendar;charset=utf-8'})
      const a=document.createElement('a')
      a.href=URL.createObjectURL(file)
      a.download='cs-lab-review.ics'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),10000)
      setNotice('받은 파일을 캘린더에서 열어 매일 15분 복습 일정을 추가하세요.')
    }catch{setNotice('일정 파일을 만들지 못했어요. 시간을 확인하고 다시 시도해 주세요.')}
  }
  const blocked=access==='unsupported'||access==='denied'
  const active=prefs.enabled&&access==='granted'
  return <section className="panel pad stack">
    <div className="between"><h2>복습 알림</h2><small>{active?'매일 '+prefs.time:prefs.enabled?'권한 필요':'꺼짐'}</small></div>
    <label className="row">매일 복습 시간<input type="time" className="field" value={prefs.time} disabled={busy}
      onChange={e=>{if(validTime(e.target.value))save(key+'-time',e.target.value)}}/></label>
    <p>기기 현지 시각 기준으로 앱이 열려 있을 때 하루 한 번 알려 드려요. 앱을 닫거나 기기가 절전 상태면 놓칠 수 있어요.</p>
    {offline&&<p>오프라인 상태예요. 캘린더 파일은 지금도 받을 수 있어요.</p>}
    {prefs.enabled&&access==='default'&&<p>알림 테스트를 눌러 브라우저에서 알림을 허용해 주세요.</p>}
    {blocked&&<p>{access==='denied'?denied:unavailable}</p>}
    <div className="row">
      <button className="btn" disabled={busy||(!prefs.enabled&&blocked)} onClick={()=>prefs.enabled?save(key,'off'):enable(false)}>
        <Bell size={17}/>{prefs.enabled?'알림 끄기':'알림 켜기'}
      </button>
      <button className="btn secondary" disabled={busy||blocked} onClick={()=>enable(true)}>알림 테스트</button>
      <button className="btn secondary" onClick={download}><CalendarPlus size={17}/>캘린더에 추가 (.ics)</button>
    </div>
    <p>앱을 닫아도 알림이 필요하면 캘린더에 추가하세요. 일정 변경과 삭제는 캘린더에서 할 수 있어요.</p>
    <p role="status">{notice}</p>
  </section>
}
