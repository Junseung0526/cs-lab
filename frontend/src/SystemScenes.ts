import type {SceneInput,Scene} from './scene'

export default function systemScene({id,mode,step,frames}:SceneInput):Scene {
  const blocks:Scene['blocks']=[]
  const links:NonNullable<Scene['links']>=[]
  const rows=frames[step].rows
  const {cells,focus}=rows[0]
  const last=frames.length-1

  if(id==='array'){
    const linked=mode===1
    const done=step===last
    cells.forEach((value,i)=>{
      const key=String(value)
      const next=cells[i+1]
      const active=focus.includes(i)
      const gap=key==='·'
      blocks.push({
        key,label:gap?'빈칸':key,x:linked?('ABXCD'.indexOf(key)-2)*91:(i-2)*77,
        y:linked?('ABXCD'.indexOf(key)%2===0?-33:22):12,w:linked?62:73,h:gap?5:32,d:56,
        tone:gap?'dim':key==='X'?'coral':active?'gold':'mint',active,
        detail:linked?(next?`${key}의 다음 노드는 ${next}입니다.`:`${key}는 마지막 노드입니다.`):
          `인덱스 ${i} · ${gap?i===2?'여기에 X를 기록합니다.':'이곳으로 왼쪽 값을 옮길 수 있습니다.':key+'가 저장돼 있습니다.'}`,
      })
      if(linked&&next) links.push({from:key,to:String(next),flow:active})
    })
    if(!done){
      const connected=!!rows[1]
      blocks.push({key:'X',label:'X',x:0,y:linked?83:-80,h:32,tone:'coral',active:connected,
        detail:connected?'X의 다음은 C입니다. B의 연결을 바꾸면 X가 리스트에 들어갑니다.':'B 뒤에 넣을 새 값입니다.'})
      if(connected) links.push({from:'X',to:String(rows[1].cells[1]),flow:true,tone:'coral'})
    }
    const hint=linked?['연결선을 따라가며 삽입 위치를 찾습니다.','B가 가리키는 C를 기억해 두세요.','지금은 B와 X 모두 C를 가리킵니다.','기존 네 노드의 값은 옮기지 않았습니다.'][step]:
      `기존 값 이동 ${Math.min(step,2)}회 · ${done?'X는 인덱스 2에 있습니다.':'빈칸은 인덱스 '+cells.indexOf('·')+'에 있습니다.'}`
    return {blocks,links,hint}
  }

  if(id==='sort'){
    const values=cells.map(Number)
    const min=Math.min(...values)
    const span=Math.max(1,Math.max(...values)-min)
    const pitch=Math.min(94,390/(values.length-1))
    const order=frames[0].rows[0].cells
    values.forEach((value,i)=>{
      // 두 알고리즘 모두 같은 값끼리는 자리를 바꾸지 않는다.
      const nth=values.slice(0,i).filter(v=>v===value).length
      const origin=order.flatMap((v,k)=>v===value?[k]:[])[nth]
      const active=focus.includes(i)
      blocks.push({
        key:'bar'+origin,x:(i-(values.length-1)/2)*pitch,y:active?35:0,
        w:Math.min(74,pitch-6),d:52,h:18+Math.round(77*(value-min)/span),
        label:String(value),tone:active?'gold':step===last?'mint':'blue',active,
        detail:`값 ${value} · 처음 ${origin+1}번째에서 현재 ${i+1}번째 위치입니다.`,
      })
    })
    const compared=Math.min(step,last-1)
    const swapped=frames.slice(1,compared+1).filter(({rows},i)=>{
      const left=rows[0].focus[0]
      return rows[0].cells[left]!==frames[i].rows[0].cells[left]
    }).length
    return {blocks,hint:`비교 ${compared}회 · 교환 ${swapped}회 · 높이는 최솟값 ${min}을 기준으로 표시합니다.`}
  }

  if(id==='graph'){
    const pending=rows[1].cells
    const visited=rows[2].cells
    const order=frames[last].rows[2].cells
    const next=pending[rows[1].focus[0]]
    const nodes=['A','B','C','D','E','F','G']
    nodes.forEach((key,i)=>{
      const depth=i===0?0:i<3?1:2
      const active=key===visited.at(-1)
      const jump=order.indexOf(key)+1
      blocks.push({
        key,label:key,x:[0,-116,116,-174,-58,58,174][i],y:(depth-1)*83,
        shape:'disk',w:60,d:48,h:active?36:20,tone:active?'gold':visited.includes(key)?'mint':key===next?'coral':pending.includes(key)?'blue':'dim',
        active,jump,detail:`${key} · 깊이 ${depth}, ${mode?'너비':'깊이'} 우선 탐색에서 ${jump}번째로 방문합니다.`,
      })
      if(i) links.push({from:nodes[Math.floor((i-1)/2)],to:key,flow:active,dashed:!visited.includes(key)})
    })
    const hint=next?`${mode?'큐의 앞':'스택 맨 위'} · 다음 ${next} · 대기 ${pending.length}개 · 방문 ${visited.length}개`:
      '방문 완료 · '+visited.join(' → ')
    return {blocks,links,hint}
  }

  if(id==='cpu'){
    const runs=frames[last].rows[1].cells
    const current=runs[step-1]
    const idle=rows[1].cells.filter(v=>v==='쉼').length
    cells.forEach((cell,i)=>{
      const [name,left]=String(cell).split(' · ')
      const active=current===name
      const arrival=frames.findIndex(f=>!String(f.rows[0].cells[i]).endsWith('미도착'))
      const burst=runs.filter(v=>v===name).length
      const jump=runs.lastIndexOf(name)+1
      blocks.push({
        key:name,label:name+'·'+(left==='미도착'?'–':left),x:(i-1)*150,y:-60,w:88,d:54,
        h:22+(Number(left)||0)*6,active,jump,shape:'server',
        tone:active?'gold':left==='0'?'mint':left==='미도착'?'dim':'blue',
        detail:`${name} · 도착 ${arrival}, 실행 ${burst}, 완료 ${jump}, 대기 ${jump-arrival-burst}단위입니다.`
      })
      links.push({from:name,to:'cpu',flow:active,dashed:!active,tone:active?'gold':'dim'})
    })
    blocks.push({key:'cpu',x:0,y:76,w:102,d:54,h:32,label:current?String(current):'CPU',shape:'chip',
      tone:current==='쉼'?'dim':'mint',active:!!current,
      detail:step?`시각 ${step-1}~${step} · ${current==='쉼'?'CPU가 쉬었습니다.':current+' 작업을 실행했습니다.'}`:'작업마다 남은 실행 시간을 표시합니다. – 표시는 도착 전입니다.'})
    return {blocks,links,hint:`CPU 사용 ${step-idle}단위 · 유휴 ${idle}단위 · 작업을 눌러 완료 시점을 확인하세요.`}
  }

  if(id==='memory'){
    const slots=rows[1].cells
    const priority=rows[2]?.cells??[]
    cells.forEach((page,i)=>{
      const active=focus.includes(i)
      const hit=frames[i].rows[1].cells.includes(page)
      blocks.push({
        key:'req'+i,label:String(page),x:(i-3)*62,y:-78,w:48,d:38,h:active?32:16,
        shape:'file',active,jump:i+1,tone:active?'gold':i>=step?'paper':hit?'mint':'coral',
        detail:`${i+1}번째 요청 · ${page}번 페이지가 ${hit?'이미 메모리에 있어 적중했습니다.':'없어 메모리에 새로 올렸습니다.'}`,
      })
    })
    slots.forEach((page,i)=>{
      const active=rows[1].focus.includes(i)
      const empty=page==='·'
      const key='slot'+i
      blocks.push({
        key,label:empty?'빈칸':String(page),x:(i-1)*133,y:63,w:92,d:60,h:empty?9:36,active,
        tone:empty?'dim':active?'gold':priority[0]===page?'coral':'mint',
        detail:`${i+1}번째 프레임 · ${empty?'새 페이지를 담을 수 있습니다.':page+'번 페이지의 교체 우선순위는 '+(priority.indexOf(page)+1)+'위입니다.'}`
      })
      if(active) links.push({from:'req'+(step-1),to:key,flow:true,tone:'gold'})
    })
    const hint=priority.length===slots.length?`교체 순서 · ${priority.join(' → ')} · ${mode?'최근에 쓴 페이지는 뒤로 갑니다.':'처음 들어온 순서를 유지합니다.'}`:
      `빈 프레임 ${slots.length-priority.length}개 · 위의 요청을 선택해 단계를 확인하세요.`
    return {blocks,links,hint}
  }
  return {blocks,hint:''}
}
