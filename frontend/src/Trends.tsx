import {useEffect, useState} from 'react'
import {ArrowRight, ExternalLink} from 'lucide-react'
import {lookup} from './catalog'
import news from './data/trends.json'
import {projects, readFeed, type Feed} from './releases'

const koreanTime = (iso:string) => new Date(iso).toLocaleString('ko-KR',{
  timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'short',
})

function Releases(){
  const [feed,setFeed]=useState<Feed|null>()
  useEffect(()=>{
    const controller=new AbortController()
    fetch(import.meta.env.BASE_URL+'releases.json',{
      cache:'no-cache',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)]),
    }).then(readFeed).then(setFeed).catch(()=>{
      if (!controller.signal.aborted) setFeed(null)
    })
    return ()=>controller.abort()
  },[])
  const count=feed?.items.filter(r=>r.checkedAt===feed.attemptedAt).length ?? 0
  return <section className="panel pad">
    <h2>공식 릴리스</h2>
    <p className="muted text-sm mt-2 mb-4" role="status">
      {feed===undefined?'릴리스를 확인하는 중…':!feed?.items.length?'릴리스를 불러오지 못했습니다. 아래에서 주요 발표 해설을 읽을 수 있습니다.':
        koreanTime(feed.attemptedAt)+' KST 수집 · '+count+'/'+projects.length+'개 확인'}
    </p>
    {feed?.items.map(item=>{
      const project=projects.find(p=>p.repo===item.repo)!
      return <div key={item.repo} className="between flex-wrap py-3 border-t border-[var(--line)]">
        <div>
          <a className="row flex-wrap hover:underline" href={item.html_url} target="_blank" rel="noreferrer">
            <strong>{project.name}</strong>
            <code className="text-sm text-[var(--accent)]">{item.tag_name}</code>
            <ExternalLink size={14} aria-label="공식 릴리스 열기"/>
          </a>
          <small><time dateTime={item.published_at}>{item.published_at.slice(0,10)}</time> 발표 (UTC)
            {item.checkedAt!==feed.attemptedAt && ' · 이전 기록 '+koreanTime(item.checkedAt)+' KST 확인'}</small>
        </div>
        <a className="more" href={'#/topic/'+project.topic}>{lookup(project.topic)?.title}<ArrowRight/></a>
      </div>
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
