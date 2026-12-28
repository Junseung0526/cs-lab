import {PageTitle} from './PageMark'
import { useMemo, useState } from 'react'
import { Background, Controls, MarkerType, ReactFlow, type Node, type Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { ArrowRight, CheckCircle2, Circle, List, Search, Workflow } from 'lucide-react'
import { groups, group, levels, lookup, pathFor } from './catalog'
import type { Topic } from './content'
import { useLab } from './store'
import { Progress } from './Dashboard'
import './Roadmap.css'

const importance = ['전체 중요도', '보통', '높음', '매우 높음']

function TopicMap({ items, completed, next }: {
  items: Topic[]
  completed: Record<string, number>
  next?: string
}) {
  const [tracing,trace] = useState('')
  // 호버로 연결선이 바뀌어도 카드의 측정값과 현재 시점을 유지한다.
  const {nodes,depth}=useMemo(()=>{
    const selected = new Set(items.map(t => t.id))
    const parents = new Set(items.flatMap(t => t.prereqs))
    const prerequisites = [...parents].map(lookup).filter(t => t && !selected.has(t.id))
    const depth = new Map<string, number>()
    const layers: Topic[][] = []

    // pathFor는 모든 선수 개념을 해당 주제보다 앞에 둔다.
    for (const topic of [...prerequisites, ...items]) {
      if (!topic) continue
      const level = selected.has(topic.id)
        ? Math.max(-1, ...topic.prereqs.map(p => depth.get(p) ?? -1)) + 1
        : 0
      depth.set(topic.id, level)
      layers[level] ??= []
      layers[level].push(topic)
    }

    const nodes: Node[] = layers.flatMap((layer, level) => layer.map((t, i) => {
      const done = !!completed[t.id]
      const Status = done ? CheckCircle2 : Circle
      const extra = !selected.has(t.id)
      return {
        id: t.id, position: { x: (i - (layer.length - 1) / 2) * 242, y: level * 144 },
        className: [extra && 'rm-prior', next === t.id && 'rm-next', done && 'rm-done'].filter(Boolean).join(' '),
        style: { width: 216, padding: 0 },
        data: {
          label: <a className="rm-topic nopan" href={'#/topic/' + t.id}
            onPointerEnter={()=>trace(t.id)} onPointerLeave={()=>trace('')}
            onFocus={()=>trace(t.id)} onBlur={()=>trace('')}>
            <span className="between">
              <span>{extra ? '선수 · ' + group(t.category).title : next === t.id ? '다음 추천' : levels[t.level]}</span>
              <Status size={16} aria-label={done ? '완료' : '미완료'}/>
            </span>
            <strong>{t.title}</strong>
            <span>{extra || next === t.id ? levels[t.level] + ' · ' : ''}중요도 {importance[t.importance]}</span>
          </a>
        }
      }
    }))

    return {nodes,depth}
  },[items,completed,next])

  const edges: Edge[] = items.flatMap(t => t.prereqs.filter(p => depth.has(p)).map(p => {
    const traced = p === tracing || t.id === tracing
    const active = traced || t.id === next || !!completed[p]
    const stroke = active ? '#57cea0' : '#889d92'
    return {
      id: p + '-' + t.id, source: p, target: t.id, animated: traced || t.id === next,
      markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
      style: { stroke, strokeWidth: traced ? 3.5 : 2, opacity: tracing && !traced ? .32 : 1 }
    }
  }))
  return <div className="rm-graph">
    <ReactFlow nodes={nodes} edges={edges} fitView fitViewOptions={{ padding: 0.1, maxZoom: 1.1 }}
      minZoom={0.22} maxZoom={1.8} nodesDraggable={false} nodesConnectable={false}
      nodesFocusable={false} edgesFocusable={false} elementsSelectable={false}
      zoomOnScroll={false} preventScrolling={false} aria-label="선수 개념 지도"
      ariaLabelConfig={{
        'controls.ariaLabel':'지도 크기 조절',
        'controls.zoomIn.ariaLabel':'확대',
        'controls.zoomOut.ariaLabel':'축소',
        'controls.fitView.ariaLabel':'전체 보기'
      }}>
      <Background gap={18} size={1.3} color="#828d84" />
      <Controls showInteractive={false} position="bottom-left" />
    </ReactFlow>
  </div>
}

export default function Roadmap({ id }: { id?: string }) {
  const data = useLab(s => s.data)
  const [query, search] = useState('')
  const [level, changeLevel] = useState(0)
  const [priority, changePriority] = useState(0)
  const [list, setList] = useState(() => window.matchMedia('(max-width: 680px)').matches)
  const current = group(id || data.plan.priority)
  const path = pathFor(data)
  const topics = path.filter(t => t.category === current.id)
  const done = topics.filter(t => data.completed[t.id]).length
  const q = query.trim().toLowerCase()
  const results = topics.filter(t => (!level || level === t.level) && (!priority || priority === t.importance)
    && [t.title, t.en, ...Object.keys(t.terms)].some(term => term.toLowerCase().includes(q)))
  const target = results.find(t => !data.completed[t.id])
  const prerequisites = new Set<string>()
  function includePrereqs(topic: Topic) {
    if (prerequisites.has(topic.id) || data.completed[topic.id]) return
    prerequisites.add(topic.id)
    for (const parentId of topic.prereqs) {
      const parent = lookup(parentId)
      if (parent) includePrereqs(parent)
    }
  }
  if (target) includePrereqs(target)
  const next = path.find(t => prerequisites.has(t.id))
  const reset = () => { search(''); changeLevel(0); changePriority(0) }

  return <div className="roadmap stack">
    <div className="between flex-wrap">
      <PageTitle page="map" title="학습 로드맵"/>
      <a href="#/plan" className="more">맞춤 경로 설정 <ArrowRight /></a>
    </div>
    <div className="rm-groups" role="navigation" aria-label="학습 분야">
      {groups.map(({ id, title, icon: Icon }) =>
        <a key={id} aria-current={id === current.id ? 'page' : undefined} href={'#/map/' + id} onClick={reset}>
          <Icon size={17}/>{title}
        </a>)}
    </div>
    <section className="panel">
      <div className="rm-tools">
        <div className="between flex-wrap">
          <div className="row"><h2>{current.title}</h2><small>{done} / {topics.length}개 완료</small></div>
          <div className="rm-switch" role="group" aria-label="로드맵 보기">
            <button aria-pressed={!list} onClick={() => setList(false)}><Workflow size={16}/>지도</button>
            <button aria-pressed={list} onClick={() => setList(true)}><List size={16}/>목록</button>
          </div>
        </div>
        <Progress value={done} max={topics.length} />
        <div className="rm-filter">
          <label className="field"><Search size={17}/><input type="search" aria-label="분야 내 개념 검색" value={query} placeholder="개념, 용어 검색" onChange={e => search(e.target.value)}/></label>
          <select aria-label="난이도" className="field" value={level} onChange={e => changeLevel(Number(e.target.value))}>
            {levels.map((name,i) => <option key={name} value={i}>{name}</option>)}
          </select>
          <select aria-label="중요도" className="field" value={priority} onChange={e => changePriority(Number(e.target.value))}>
            {importance.map((name,i) => <option key={name} value={i}>{i ? '중요도 ' + name : name}</option>)}
          </select>
        </div>
        <div className="between flex-wrap">
          <small role="status">{results.length}개 개념 · {list ? '맞춤 학습 순서' : '화살표는 학습 순서, 점선 테두리는 다른 분야나 필터 밖의 선수 개념을 뜻해요.'}</small>
          {next && <a href={'#/topic/'+next.id} className="more">다음 학습 · {next.title} <ArrowRight/></a>}
        </div>
      </div>
      {!results.length ? <div className="empty">조건에 맞는 개념이 없습니다. <button className="btn secondary" onClick={reset}>필터 초기화</button></div>
        : list ? <ol className="rm-list">{results.map(t => <li key={t.id}>
          <a href={'#/topic/'+t.id} className="between">
            <strong>{t.title}{t.id === next?.id && <small className="ml-2 text-[var(--accent)]">다음 추천</small>}</strong>
            {data.completed[t.id] ? <CheckCircle2 size={18} aria-label="완료"/> : <Circle size={18} aria-label="미완료"/>}
          </a>
          <small>{levels[t.level]} · 중요도 {importance[t.importance]}</small>
          {!!t.prereqs.length && <div className="rm-parents">선수 개념 {t.prereqs.map(p => <a key={p} href={'#/topic/'+p}>{lookup(p)?.title}</a>)}</div>}
        </li>)}</ol> :
        <TopicMap key={results.map(t => t.id).join(',')} items={results} completed={data.completed} next={next?.id}/>}
    </section>
  </div>
}
