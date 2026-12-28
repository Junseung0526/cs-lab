import type {SceneInput,Scene} from './scene'

export default function networkScene({id,mode,step,frames}:SceneInput):Scene {
  const blocks:Scene['blocks']=[]
  const links:NonNullable<Scene['links']>=[]
  const {rows,caption}=frames[step]
  const {cells,focus}=rows[0]
  const done=step===frames.length-1

  if(id==='tcp'||id==='http'){
    const http=id==='http'
    const packet=String(rows[1].cells.at(-1))
    const lost=packet==='SYN 유실'
    const recipient=focus[0]
    const hint=http
      ? (done?(mode?'304 · 본문 없이 기존 사본을 사용합니다.':'200 · 본문과 새 ETag를 받았습니다.'):packet)
      : (lost?'SYN 유실 · 서버에는 도착하지 않았습니다.':step===0?'클라이언트 SEQ 10 · 서버 SEQ 50':done?'ACK 51 · 연결 수립 완료':recipient?'SYN · SEQ 10':'SYN + ACK · SEQ 50 · ACK 11')
    cells.forEach((v,i)=>blocks.push({
      key:String(i),x:i?161:-161,y:0,w:99,d:68,h:i?54:30,shape:i?'server':'chip',
      label:http||i?String(v):'클라이언트',tone:i?'mint':'blue',active:recipient===i&&!lost,
      detail:String(v)+' · '+(i===recipient?caption:http?(i?'요청을 받고 문서의 버전을 확인합니다.':'GET으로 문서를 요청합니다.'):'초기 순서 번호 '+(i?50:10)),
      jump:i?(id==='tcp'&&mode?2:1):0,
    }))
    blocks.push({key:'packet',x:!step?-97:lost?0:recipient?90:-90,y:80,w:103,d:40,h:lost?7:21,
      label:http?(done?(mode?'304':'200'):step&&mode?'ETag':'GET'):(lost?'유실':!step?'연결':done?'ACK':recipient?'SYN':'SYN+ACK'),
      shape:'file',tone:lost?'coral':'gold',detail:packet+' · '+caption,active:true})
    if(step&&!lost)links.push({from:String(1-recipient),to:String(recipient),flow:true,tone:'gold'})
    if(lost)links.push({from:'0',to:'packet',flow:true,tone:'coral',dashed:true})
    if(http){
      const stored=!!mode||done
      blocks.push({key:'copy',x:-50,y:-81,w:104,h:stored?27:6,shape:'file',label:stored?'사본 v1':'빈 캐시',
        detail:stored?'브라우저에 ETag가 “v1”인 문서가 있습니다.':'이 문서는 아직 저장하지 않았습니다.',
        tone:stored?'mint':'dim',active:done,jump:2})
      links.push({from:mode?'copy':'0',to:mode?'0':'copy',flow:done,dashed:!done,tone:'mint'})
    }
    return {blocks,links,hint}
  }

  if(id==='dns'){
    const names=['브라우저','재귀 리졸버','루트','.com','권한 서버']
    const current=String(cells[focus[0]])
    names.forEach((name,i)=>{
      const jump=cells.indexOf(name)
      const skipped=jump<0
      const active=name===current
      blocks.push({key:name,label:i===1?'리졸버':name,x:[-167,-18,136,141,146][i],y:[0,0,-78,0,61][i],
        shape:i?'server':'chip',w:96,d:46,h:i===1?51:23,active,
        tone:skipped?'dim':active?'gold':jump<step?'mint':'blue',
        jump:skipped?undefined:jump,detail:skipped?'캐시 적중으로 '+name+' 조회를 생략합니다.':frames[jump].caption})
      if(i!==1){
        const request=!step&&!i
        const flow=request||active
        links.push({from:request?name:names[1],to:request?names[1]:name,flow,dashed:!flow,tone:flow?'gold':'dim'})
      }
    })
    return {blocks,links,hint:'리졸버의 외부 질의 '+(mode?0:Math.min(step,3))+'회 · '+(mode?'저장된 주소 사용':current+' 단계')}
  }

  if(id==='balance'){
    const history=rows[1]?.cells??[]
    blocks.push({key:'lb',x:0,y:80,label:'분배기',shape:'chip',w:96,detail:'요청 순서 · '+(history.join(' → ')||'첫 요청 대기'),tone:'lilac'})
    cells.forEach((value,i)=>{
      const key='ABC'[i]
      const active=focus.includes(i)
      const assigned=history.filter(v=>v===key).length
      const jump=frames.findIndex((f,n)=>n>step&&f.rows[0].focus.includes(i))
      blocks.push({key,label:key+' · '+value,x:(i-1)*132,y:-45,h:23+Number(value)*9,w:85,shape:'server',active,
        tone:active?'gold':'mint',jump:jump<0?undefined:jump,detail:key+' 서버 · 기존 '+(Number(value)-assigned)+'개, 새 연결 '+assigned+'개'})
      links.push({from:'lb',to:key,flow:active,tone:active?'gold':'dim',dashed:!active})
    })
    return {blocks,links,hint:'추가 요청 '+step+'건 · 최다와 최소 연결 수 차이 '+(Math.max(...cells.map(Number))-Math.min(...cells.map(Number)))+'개'}
  }

  if(id==='deadlock'){
    const owners=frames.slice(0,step+1).findLast(f=>f.rows[0].label==='자원 소유자')!.rows[0].cells
    const waits=rows[0].label==='자원 소유자'?[]:cells
    const cycle=rows[0].label==='순환 대기'
    for(let i=0;i<2;i++){
      const task='작업 '+(i+1)
      const key='AB'[i]
      const waiting=waits.indexOf(task)
      const owner=String(owners[i]).split(' · ')[1]
      const wants=waits[waiting+1]
      const x=i?137:-137
      blocks.push({key:task,x,y:i?70:-70,label:task,shape:'chip',w:85,tone:waiting>=0&&wants?'coral':'blue',
        active:waiting>=0&&!!wants,detail:waiting>=0&&wants?task+'은 '+wants+' 자원을 기다립니다.':task+'의 잠금 요청 순서 · '+(mode||!i?'A → B':'B → A'),jump:i?2:1})
      blocks.push({key,x,y:i?-70:70,label:key,shape:'lock',h:owner==='없음'?13:42,tone:owner==='없음'?'dim':'gold',active:waits.includes(key),
        detail:key+' 자원 소유자 · '+owner})
      if(owner!=='없음') links.push({from:key,to:owner,tone:'mint',flow:true})
      if(waiting>=0&&wants)links.push({from:task,to:String(wants),tone:'coral',dashed:true,flow:true})
    }
    return {blocks,links,hint:cycle?'대기가 한 바퀴 이어져 어느 쪽도 진행할 수 없습니다.':'실선은 소유자 방향 · 점선은 요청한 자원 방향'}
  }

  if(id==='index'){
    const keys=frames[0].rows[0].cells
    if(!mode){
      keys.forEach((key,i)=>{
        const active=focus.includes(i)
        blocks.push({key:String(key),x:(i%3-1)*128,y:(Math.floor(i/3)-1)*70,label:String(key),shape:'file',
          h:active?37:15,w:83,d:50,tone:active?'gold':i<step?'mint':'paper',active,
          detail:(i+1)+'번째 행 · 키 '+key,jump:i+1<frames.length?i+1:undefined})
      })
      return {blocks,hint:'비교한 행 '+step+'개 · '+(done?'키 32 발견':'왼쪽 위부터 행 순서대로 확인합니다.')}
    }
    const [root,leaves]=frames[1].rows
    blocks.push({key:'root',label:root.cells.join(' | '),x:0,y:-70,w:104,h:44,shape:'chip',active:step===1,tone:'blue',
      jump:1,detail:frames[1].caption})
    leaves.cells.forEach((leaf,i)=>{
      const key='leaf'+i
      const selected=leaves.focus.includes(i)
      const active=step>0&&selected
      blocks.push({key,x:(i-1)*143,y:47,h:active?36:19,w:122,d:55,label:done&&selected?'32':['<12','12~31','≥32'][i],
        shape:'file',tone:active?'gold':'paper',active,detail:'리프의 키 · '+leaf,jump:selected?2:1})
      links.push({from:'root',to:key,flow:active,dashed:!active,tone:active?'gold':'dim'})
    })
    return {blocks,links,hint:done?'선택한 리프의 첫 키가 32입니다.':'루트의 경계 키 두 개가 리프 세 개의 범위를 나눕니다.'}
  }

  if(id==='lock'){
    const stored=Number(rows.at(-1)!.cells[0])
    const owner=mode&&step>0&&!done&&step!==3?(step<3?'A':'B'):''
    blocks.push({key:'row',x:0,y:60,label:String(stored),shape:'disk',w:101,d:66,h:24+(stored-10)*19,
      tone:done&&!mode?'coral':'mint',active:rows.length===1&&step>0,detail:'현재 저장된 수량은 '+stored+'입니다.',jump:frames.length-1})
    blocks.push({key:'gate',x:0,y:-75,w:95,shape:'lock',label:owner?owner+' 잠금':mode?'해제':'미사용',
      h:owner?37:14,tone:owner?'gold':'dim',detail:mode?'행을 잠근 작업만 수량을 갱신합니다.':'잠금 없이 읽으면 두 작업이 같은 값을 읽을 수 있습니다.',jump:2})
    for(const name of ['A','B']){
      const read=name==='A'?1:mode?4:2
      const write=name==='A'?3:frames.length-1
      const value=String(frames[read].rows[0].cells[name==='A'?0:1]).split(' · ')[1]
      const waiting=mode&&name==='B'&&step===2
      const active=step===read||step===write
      blocks.push({key:name,x:name==='A'?-162:162,y:0,label:name+'·'+(step<read?'–':value),w:91,h:active?39:25,
        tone:waiting?'coral':active?'gold':'blue',shape:'chip',active,
        detail:waiting?caption:name+'의 읽기 · '+(step<read?'아직 읽지 않았습니다.':'읽은 수량 '+value+' · 계산한 수량 '+(+value+1)),jump:read})
      if(waiting)links.push({from:name,to:'gate',dashed:true,tone:'coral',flow:true})
      else if(active)links.push({from:step===read?'row':name,to:step===read?name:'row',flow:true,tone:'gold'})
    }
    return {blocks,links,hint:'저장 수량 '+stored+' · '+(done?'최종 증가량 +'+(stored-10):'각 작업 옆 숫자는 읽어 둔 수량입니다.')}
  }
  return {blocks,hint:''}
}
