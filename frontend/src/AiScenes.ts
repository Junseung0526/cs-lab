import type {SceneInput,Scene} from './scene'

export default function aiScene({id,mode,step,frames}:SceneInput):Scene {
  const blocks:Scene['blocks']=[]
  const links:NonNullable<Scene['links']>=[]
  const {rows,caption}=frames[step]
  const initial=frames[0].rows
  const final=frames.at(-1)!.rows

  if(id==='rag'){
    const query=frames[1].rows[0].cells[0]
    const evidence=frames[2].rows[1].cells
    const found=evidence.length>0
    const done=step===3
    blocks.push({key:'query',x:-166,y:6,label:'질문',w:78,shape:'chip',tone:'blue',active:step===1,
      detail:'검색할 문구 · '+query,jump:1})
    initial[0].cells.forEach((doc,i)=>{
      const key='doc'+i
      const selected=step>=2&&evidence.includes(doc)
      blocks.push({key,x:selected?36:-24,y:selected?4:i?76:-72,w:106,d:52,h:selected?38:16,
        label:String(doc).split(' ')[0],shape:'file',tone:selected?'gold':step<2?'paper':'dim',
        active:selected||step===0,detail:'문단 '+(i+1)+' · '+doc,jump:0})
      links.push({from:'query',to:key,flow:step===1,dashed:step===0||step>=2&&!selected})
      if(selected) links.push({from:key,to:'answer',flow:done,tone:'gold'})
    })
    if(!found&&step>=2) links.push({from:'query',to:'answer',dashed:true,tone:'coral'})
    blocks.push({key:'answer',x:170,y:4,w:90,h:done?48:18,shape:'disk',active:done,
      label:done?(found?'0원':'유보'):'응답',tone:done?(found?'mint':'coral'):'dim',
      detail:done?String(final[1].cells[0]):'검색한 문단을 근거로 답변을 만듭니다.',jump:3})
    return {blocks,links,hint:step<2?'검색어 “'+query+'” · 두 문단 중 일치하는 문구를 찾아보세요.':
      '근거 '+evidence.length+'건 · '+(done?final[1].cells[0]:found?'선택된 문단만 답변에 전달합니다.':'안내서에 반품 기한이 없습니다.')}
  }

  if(id==='embedding'){
    const scores=frames.at(-2)!.rows[1].cells
    const metric=mode?'내적':'코사인 유사도'
    blocks.push({key:'origin',x:-94,y:83,label:'원점',shape:'disk',w:54,h:14,tone:'paper',
      detail:'질의 벡터 (1, 0)은 원점에서 오른쪽으로 한 칸 나아갑니다.',jump:0})
    rows[0].cells.forEach((pair,i)=>{
      const [x,y]=String(pair).split(',').map(Number)
      const active=rows[0].focus.includes(i)
      const measured=step>i
      const key='vector'+i
      blocks.push({key,x:-94+x*83,y:83-y*83,label:measured?String(scores[i]):x+','+y,
        w:70,h:measured?14+Number(scores[i])*26:14,active,tone:active?'gold':measured?'mint':'blue',
        detail:'문서 ('+pair+') · '+metric+' '+scores[i],jump:i+1})
      links.push({from:'origin',to:key,flow:active,tone:active?'gold':'blue',dashed:!measured})
    })
    const best=final[0].focus[0]
    return {blocks,links,hint:step===frames.length-1?'최고점 · ('+final[0].cells[best]+')의 '+metric+' '+scores[best]:
      '질의 (1, 0) · 바닥 위치는 문서 좌표, 높이는 '+metric+' 점수입니다.'}
  }

  if(id==='attention'){
    const weights=final[0].cells
    const scores=frames[1].rows[1].cells
    const summed=step===3
    blocks.push({key:'query',x:-170,y:0,w:84,shape:'chip',label:mode?'질의 B':'질의 A',tone:'blue',active:!step,
      detail:'질의 벡터 ('+initial[0].cells[0]+')',jump:0})
    initial[1].cells.forEach((pair,i)=>{
      const key='key'+i
      const weight=Number(weights[i])
      const active=step>0&&frames[1].rows[1].focus.includes(i)
      const value=initial[2].cells[i]
      blocks.push({key,x:0,y:(i-1)*84,w:92,d:42,h:step>=2?12+weight*48:18,
        label:step===0?'K'+(i+1):String(step===1?scores[i]:weights[i]),
        tone:active?'gold':'lilac',active,
        detail:'키 ('+pair+') · 값 '+value+' · 점수 '+scores[i]+' · 가중치 '+weights[i]})
      links.push({from:'query',to:key,flow:step===1,tone:'blue'})
      links.push({from:key,to:'sum',flow:summed,dashed:step<2,width:step<2?2:2+weight*12,tone:active?'gold':'lilac'})
    })
    blocks.push({key:'sum',x:170,y:0,w:88,shape:'disk',h:summed?48:22,label:summed?String(final[2].cells[0]):'가중합',
      active:summed,tone:summed?'mint':'dim',detail:'각 토큰의 값에 가중치를 곱한 뒤 합칩니다.',jump:3})
    return {blocks,links,hint:step<2?'가운데 세 토큰의 값은 위에서부터 '+initial[2].cells.join(', ')+'입니다.':
      '굵은 연결일수록 큰 가중치입니다. 토큰을 눌러 값과 점수를 비교하세요.'}
  }

  if(id==='agent'){
    const denied=mode===1&&step===3
    const allowed=mode===0&&step>=3
    const schedule=rows[1].cells[0]
    blocks.push(
      {key:'actor',x:-169,y:22,w:82,label:step===0?'요청':'계획',shape:'chip',tone:'blue',active:step<2,
        detail:frames[step?1:0].caption,jump:1},
      {key:'gate',x:0,y:allowed?-66:20,w:82,h:allowed?14:54,shape:allowed?'box':'lock',label:denied?'거절':allowed?'승인':'잠금',
        active:step===2||denied,tone:denied?'coral':allowed?'mint':'gold',detail:allowed?'사용자가 도구 호출을 승인했습니다.':denied?'사용자가 거절해 도구를 호출하지 않습니다.':frames[2].caption,jump:2},
      {key:'calendar',x:168,y:22,w:86,h:schedule?44:18,shape:'file',label:schedule?'10:00':'일정',
        active:allowed,tone:allowed?'mint':'dim',detail:schedule?String(schedule):'등록된 일정이 없습니다.'},
    )
    if(allowed) links.push({from:step===3?'actor':'calendar',to:step===3?'calendar':'actor',tone:'mint',flow:true})
    else links.push({from:'actor',to:'gate',flow:step===2,tone:denied?'coral':'gold',dashed:step<2})
    return {blocks,links,hint:'도구 호출 '+Number(allowed)+'회 · '+(denied?'거절되어 일정은 그대로입니다.':schedule?'등록 확인 · '+schedule:'아직 등록된 일정이 없습니다.')}
  }

  if(id==='mcp'){
    const server=rows[0].focus[0]===1
    const message=String(rows[1].cells.at(-1))
    const failed=mode===1&&step===6
    const label=['초기화','기능','준비','목록','add',mode?'sub':'add',failed?'오류':'5'][step]
    blocks.push(
      {key:'client',x:-166,y:20,w:104,d:58,h:32,label:'클라이언트',shape:'chip',tone:'blue',active:!server,
        detail:'MCP 클라이언트 · '+(server?'메시지를 보냈습니다.':'서버의 응답을 받았습니다.'),jump:0},
      {key:'service',x:166,y:20,w:88,d:58,h:66,label:'서버',shape:'server',tone:'mint',active:server,
        detail:'MCP 서버 · '+(step>=4?'지원 도구는 add입니다.':'초기화 후 지원 도구 목록을 제공합니다.'),jump:4},
      {key:'message',x:server?45:-45,y:-68,w:82,shape:'file',label,active:true,tone:failed?'coral':'gold',detail:caption},
    )
    links.push({from:server?'client':'service',to:server?'service':'client',flow:true,tone:failed?'coral':'gold'})
    return {blocks,links,hint:message+' · '+(server?'클라이언트에서 서버로':'서버에서 클라이언트로')}
  }
  return {blocks,hint:''}
}
