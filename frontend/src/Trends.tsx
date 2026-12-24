import {ExternalLink} from 'lucide-react'
import news from './data/trends.json'
export default function Trends(){
return <div className="stack"><p className="muted">공식 발표를 골라 정리한 자료입니다. 마지막 편집일 {news.updated}</p>
{news.articles.map(n=><article className="panel pad stack" key={n.url}><small>{n.publisher} · {n.date} 발표</small><h2>{n.title}</h2><p>{n.summary}</p><div className="p-4 bg-[var(--soft)] rounded-xl"><b>면접에서 설명할 점</b><p className="mt-1">{n.study}</p></div><div className="row flex-wrap"><a className="more" href={n.url} target="_blank" rel="noreferrer">공식 발표<ExternalLink/></a><a className="btn secondary" href={'#/topic/'+n.topic}>관련 개념 읽기</a></div></article>)}</div>
}
