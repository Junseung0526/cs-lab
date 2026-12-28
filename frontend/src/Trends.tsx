import {useState} from 'react'
import {ArrowRight, Bookmark, Check, ExternalLink} from 'lucide-react'
import {lookup} from './catalog'
import news from './data/trends.json'
import {projects,markRelease} from './releases'
import {useLab,useReleases} from './store'

const koreanTime = (iso:string) => new Date(iso).toLocaleString('ko-KR',{
  timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'short',
})

function Releases(){
  const {feed,all,unread,saved}=useReleases()
  const {data,update}=useLab()
  const [filter,setFilter]=useState('전체')
  const shown=filter==='저장'?saved:filter==='안 읽음'?unread:all
  const count=all.filter(r=>r.release.checkedAt===feed?.attemptedAt).length
  return <section className="panel pad releases">
    <div className="between flex-wrap">
      <h2>공식 릴리스</h2><small>매일 07:37 · 19:37 확인 예정 (한국 시각)</small>
    </div>
    <p className="muted text-sm mt-2 mb-4" role="status">
      {feed===undefined?'릴리스를 확인하는 중…':!feed?.items.length?'최신 목록을 불러오지 못했습니다. 저장한 릴리스와 주요 발표 해설은 볼 수 있습니다.':
        koreanTime(feed.attemptedAt)+' KST 수집 · '+count+'/'+projects.length+'개 확인'}
    </p>
    <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="릴리스 필터">
      {['전체','안 읽음','저장'].map((name,i)=><button key={name} aria-pressed={filter===name}
        className="text-sm font-semibold rounded-lg px-3 py-2 bg-[var(--base)] aria-pressed:bg-[var(--soft)] aria-pressed:text-[var(--accent)]"
        onClick={()=>setFilter(name)}>{name} {[all,unread,saved][i].length}</button>)}
    </div>
    {!shown.length&&(filter==='저장'||!!all.length)&&<p className="text-sm py-4 muted">
      {filter==='저장'?'다시 볼 버전은 저장을 눌러 보관하세요.':'현재 릴리스를 모두 읽었습니다.'}
    </p>}
    {shown.map(entry=>{
      const {release:item,read,saved:bookmarked}=entry
      const project=projects.find(p=>p.repo===item.repo)!
      const title=project.name+' '+item.tag_name
      function mark(change:{read?:boolean,saved?:boolean}){
        update({releases:markRelease(data.releases,{...entry,...change})})
      }
      const open=()=>{if(!read) mark({read:true})}
      return <article key={filter+item.html_url} className="between flex-wrap py-4 border-t border-[var(--line)]">
        <div className="min-w-0 max-w-full">
          <a className="row flex-wrap hover:underline" href={item.html_url} target="_blank" rel="noreferrer"
             onClick={open} onAuxClick={e=>{if(e.button===1)open()}}>
            {!read&&<span className="rounded-full size-2 bg-[var(--accent)]" aria-hidden/>}
            <strong>{project.name}</strong>
            <code className="min-w-0 text-sm text-[var(--accent)]">{item.tag_name}</code>
            <ExternalLink size={14} aria-label="공식 릴리스 열기"/>
          </a>
          <small><time dateTime={item.published_at}>{item.published_at.slice(0,10)}</time> 발표 (UTC)
            {item.checkedAt!==feed?.attemptedAt && ' · 이전 기록 '+koreanTime(item.checkedAt)+' KST 확인'}</small>
        </div>
        <div className="row flex-wrap">
          <a className="more" href={'#/topic/'+project.topic}>{lookup(project.topic)?.title}<ArrowRight/></a>
          <div className="flex gap-2">
            <button className="btn secondary" aria-label={title+(read?' 안 읽음으로 표시':' 읽음으로 표시')}
              onClick={()=>mark({read:!read})}>{read&&<Check size={14}/>}{read?'안 읽음으로':'읽음으로'}</button>
            <button className="btn secondary" aria-label={title+(bookmarked?' 저장 해제':' 저장')}
              aria-pressed={bookmarked} onClick={()=>mark({saved:!bookmarked})}>
              <Bookmark size={14} fill={bookmarked?'currentColor':'none'}/>{bookmarked?'저장 해제':'저장'}
            </button>
          </div>
        </div>
      </article>
    })}
  </section>
}

export default function Trends(){
  return <div className="stack">
    <Releases/>
    <div className="between flex-wrap mt-3"><h2>주요 발표 해설</h2><small>마지막 편집일 {news.updated}</small></div>
    {news.articles.map(n=><article className="panel pad stack" key={n.url}>
      <small>{n.publisher} · {n.date} 발표</small><h3>{n.title}</h3><p>{n.summary}</p>
      <div className="p-4 bg-[var(--soft)] rounded-xl"><b>면접에서 설명할 점</b><p className="mt-1">{n.study}</p></div>
      <div className="row flex-wrap">
        <a className="more" href={n.url} target="_blank" rel="noreferrer">공식 발표<ExternalLink/></a>
        <a className="btn secondary" href={'#/topic/'+n.topic}>관련 개념 읽기</a>
      </div>
    </article>)}
  </div>
}
