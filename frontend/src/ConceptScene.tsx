import { useId } from 'react'
import './Diagram.css'

function label(x: number, y: number, value: string, active = false) {
  return <text x={x} y={y} className={active ? 'scene-accent' : undefined}>{value}</text>
}

function box(x: number, y: number, width: number, value: string, active = false, height = 36) {
  return <g className="scene-box" data-active={active}>
    <rect x={x-width/2} y={y-height/2} width={width} height={height} rx="9"/>
    {label(x,y,value)}
  </g>
}

function area(x:number,y:number,w:number,h:number) {
  return <rect className="scene-area" x={x} y={y} width={w} height={h} rx="12"/>
}

function meter(x: number, y: number, width: number, fraction: number, active: boolean) {
  return <g>
    <rect x={x} y={y} rx="5" width={width} height="10" fill="var(--line)"/>
    <rect x={x} y={y} rx="5" width={width*fraction} height="10" fill={active ? 'var(--accent)' : 'var(--muted)'}/>
  </g>
}

function Scene({id,step}:{id:string;step:number}){
  const mid = step === 1
  const end = step === 2
  const start = step === 0
  switch (id) {
    case 'stream':
      return <>
        {box(70,44,112,'서버',mid)}
        {box(310,44,126,'브라우저',end)}
        <path d="M248 33H138m6 -5 -6 5 6 5" className="scene-edge" data-active={start}/>
        {label(189,18,'GET /jobs')}
        <path d="M126 56h114l-6 -5m6 5-6 5" className="scene-edge" data-active={!start}/>
        {!start && <circle className="scene-event" r={5} cx={231} cy={56}/>}
        {label(190,83,start ? '이벤트 스트림 연결 요청' : 'data: '+(mid ? '40' : '100')+' ↵ ↵',true)}
        {area(26,106,328,60)}
        {label(120,124,'요약 작업')}
        {label(305,124,['대기','40%','100%'][step])}
        {meter(43,141,294,[0,.4,1][step],true)}
      </>
    case 'api':
      return <>
        {box(190,29,264,'{ lesson { title level } }',start)}
        {[['title','스택과 큐'],['level','1'],['body','본문']].map(([key,value],i)=>
          <g key={key}>
            <path className="scene-edge" data-active={!start && i<2} d={`M190 48L${70+i*120} 75`}/>
            {box(70+i*120,94,104,key,!start && i<2)}
            {label(70+i*120,133,start?'·':i===2?'제외':value)}
          </g>)}
        {label(190,166,end?'lesson  →  { title: "스택과 큐", level: 1 }':'필요한 두 필드만 선택',end)}
      </>
    case 'cache':
      return <>
        {box(68,88,106,'요청 앱',start)}
        {label(195,16,'강의 키 42')}
        <path className="scene-edge" data-active={!mid} d="M121 78L247 43l-9 -4m9 4-5 7"/>
        {box(308,43,110,end?'저장 완료':'캐시 없음',!mid)}
        {label(308,79,end?'TTL 60초':start?'조회 중':'MISS')}
        <path className="scene-edge" data-active={mid} d="M121 100l126 36m-9 3l9 -3 -6 -7"/>
        {box(308,136,110,'원본 DB',mid)}
        {box(175,116,82,'연결 풀',mid,30)}
        {label(120,157,['연결 대기','조회 후 연결 반환','다음 조회는 캐시 적중'][step],true)}
      </>
    case 'queue':
      return <>
        {label(86,21,'주문 #8 · 파티션 0')}
        {[6,7,8,9].map((offset,i)=><g key={offset}>
          {box(58+88*i,62,74,'위치 '+offset,offset===(end?9:8))}
        </g>)}
        <path className="scene-edge" d="M21 94h338l-7 -6m7 6-7 6"/>
        <g transform={`translate(${end?322:234} 0)`}>
          <path d="M0 107v-8l-5 5m5 -5l5 5" className="scene-edge" data-active/>
          {label(0,123,end?'다음 읽기':mid?'읽는 중':'발행',true)}
        </g>
        {label(190,161,['주문 이벤트를 위치 8에 저장','위치 8을 읽고 알림 저장','처리 완료 · 다음 위치 9를 커밋'][step])}
      </>
    case 'ml':
      return <>
        {label(103,19,'학습 데이터 6건')}
        {label(284,19,'검증 데이터 2건')}
        {area(15,32,175,90)}{area(214,32,151,90)}
        {['배송','결제','환불','배송','환불','결제'].map((v,i)=>
          <g key={i}>{box(64+i%2*77,58+Math.floor(i/2)*39,70,v,mid,32)}</g>)}
        {box(288,58,122,'환불 요청',end,32)}
        {box(288,97,122,'배송 지연',end,32)}
        {label(190,155,['두 묶음은 서로 겹치지 않음','학습 자료로만 분류 기준 조정','검증 예시 · 2건 중 2건 분류 성공'][step],true)}
      </>
    case 'tuning':
      return <>
        {label(92,19,'기본 가중치 고정')}
        {area(17,34,150,103)}
        {Array.from({length:16},(_,i)=><rect key={i} x={38+i%4*28} y={44+Math.floor(i/4)*21} width="24" height="18" rx="3" fill="var(--muted)" opacity={.35+(i%5)*.1}/>)}
        {label(188,86,'+')}
        {!start && <>
          {label(284,19,'학습할 두 행렬',true)}
          {[0,1,2,3].map(i=><g key={i}>
            <rect x="217" y={44+21*i} width="25" height="18" rx="3" fill="var(--accent)" opacity={end ? .9 - .1*i : .5}/>
            <rect x={263+25*i} y="77" width="22" height="18" rx="3" fill="var(--accent)" opacity={end ? .3 + .2*i : .5}/>
          </g>)}
          {label(252,86,'×')}
        </>}
        {label(190,161,['4 × 4 행렬의 값은 유지','4 × 1과 1 × 4를 곱해 같은 크기 생성','어댑터만 학습 후 검증 자료로 평가'][step],true)}
      </>
    case 'eval':
      return <>
        {label(104,20,'평가 질문 4개')}{label(257,20,'정답')}{label(332,20,'시간')}
        {['A','B'].map((version,i)=><g key={version}>
          {label(25,60+i*48,version)}
          {[0,1,2,3].map(n=><g key={n}>
            {box(62+n*40,60+i*48,34,start?String(n+1):n<2+i?'✓':'×',!start && n<2+i)}
          </g>)}
          {label(252,60+i*48,start?'–':(2+i)+'/4')}
          {label(329,60+i*48,end?(i?'180 ms':'90 ms'):'–',end)}
        </g>)}
        {label(190,158,['두 버전에 같은 질문을 사용','표시한 정답 기준으로 평점 계산','B가 한 문제 더 맞혔지만 응답은 더 느림'][step],true)}
      </>
    case 'linux':
      return <>
        {area(11,12,358,156)}
        {label(58,34,'PID')}{label(164,34,'상태')}{label(295,34,'RSS')}
        {box(58,76,68,'207',start)}
        {box(164,76,110,start?'확인 전':end?'R · 실행 가능':'S · 수면',mid)}
        {box(295,76,104,['확인 전','22 MiB','34 MiB'][step],end)}
        {meter(31,111,318,[0,.44,.68][step],true)}
        {label(190,146,['관찰 대상 · worker','첫 측정 · 메모리 22 MiB','다음 측정 · 12 MiB 증가'][step],true)}
      </>
    case 'docker':
      return <>
        {area(13,14,188,152)}
        {box(107,137,152,'기본 이미지',start)}
        {box(107,95,152,'앱 파일',start)}
        {box(107,52,152,end?'PID 1 · web':'실행 전',end)}
        <path d="M201 51h39M201 137h39" className="scene-edge" data-active={!start}/>
        {box(300,51,118,'네트워크',mid)}
        {box(300,137,118,'볼륨',mid)}
        {label(300,95,start?'미연결':end?'실행 중':'연결됨',true)}
      </>
    case 'kube':
      return <>
        {box(190,28,168,'희망 복제 수 2',start)}
        {box(190,88,118,'서비스',end)}
        {[66,314].map((x,i)=><g key={i}>
          {area(x-56,65,112,103)}
          {label(x,89,'노드 '+(i?'B':'A'))}
          {box(x,136,88,start?'빈자리':'파드 '+(i+1),mid || (end && i===0))}
        </g>)}
        {end && <path className="scene-edge" data-active d="M190 108v28h-75l7 -7m-7 7l7 7"/>}
        {label(190,155,end?'요청 한 건':mid?'배정 완료':'배정 전',true)}
      </>
    case 'deploy':
      return <>
        {label(64,22,'테스트')}{label(198,22,'결과물')}{label(318,22,'배포 상태')}
        {['빌드 검사','단위 검사','통합 검사'].map((name,i)=><g key={name}>
          {box(64,53+i*45,108,name+' ✓',start)}
        </g>)}
        <path className="scene-edge" data-active={!start} d="M118 98H153M244 98h20l-6 -5m6 5-6 5"/>
        {box(198,98,91,start?'대기':'v1.4',mid,66)}
        {box(319,72,103,end?'v1.4':'v1.3',end)}
        {label(319,123,end?'GET / → 200':'기존 버전',end)}
      </>
    case 'cloud':
      return <>
        {label(190,19,'사진을 올리면 작은 미리보기 만들기',start)}
        {['가상 머신','관리형 함수'].map((name,i)=><g key={name}>
          {area(13+i*184,37,170,129)}
          {label(98+i*184,58,name)}
          {box(98+i*184,94,148,start?'이미지 변환':i?'OS · 제공사':'OS · 사용자',mid)}
          {label(98+i*184,141,end?i?'호출·실행량':'인스턴스 시간':'과금 기준',end)}
        </g>)}
      </>
    case 'observe':
      return <>
        {label(190,17,'추적 ID · T42')}
        {['결제','재고','조회'].map((name,i)=><g key={name}>
          {label(50,53+i*42,name)}
          {(i===0 || !start) && <g className="scene-box" data-active={step===i}>
            <rect x={97+i*28} y={39+i*42} width={[252,180,94][i]} height={28} rx={6}/>
            {label(97+i*28+[126,90,47][i],53+i*42,end?[280,200,104][i]+' ms':'T42')}
          </g>}
        </g>)}
        {label(190,168,end?'재고 호출은 결제 시간에 포함됨':'같은 시간축에서 요청 추적',true)}
      </>
    case 'solid':
      return <>
        {box(74,88,122,'주문 계산',start)}
        {start && <>
          <path className="scene-edge" data-active d="M135 88L240 50m-105 38 105 38"/>
          {box(299,50,117,'봄 할인',true)}{box(299,126,117,'겨울 할인',true)}
        </>}
        {!start && <>
          <path className="scene-edge" data-active d="M135 88h117l-7 -6m7 6-7 6"/>
          {label(193,66,'계약')}
          {box(307,88,110,'할인 정책',mid)}
          {label(191,114,'apply(금액)')}
          {end && <>
            <path className="scene-edge" data-active d="M307 128v-20l-5 5m5-5 5 5"/>
            {box(307,147,117,'봄 할인',true)}
          </>}
        </>}
        {label(110,154,['계절마다 계산기 수정','동작을 한 곳에 정의','10% 할인 · 1만 원 → 9천 원'][step])}
      </>
    case 'micro':
      return <>
        {['상품 목록','주문 내역'].map((name,i)=><g key={name}>
          {area(11+i*186,12,172,110)}
          {label(97+i*186,34,name)}
          {box(97+i*186,69,138,i?'주문 #9':'상품 #2',mid)}
          {label(97+i*186,105,i?'당시 8천 원':'현재 1만 원',!mid)}
        </g>)}
        {label(190,150,['같은 상품이어도 금액의 의미가 달라요','현재가와 주문 금액은 별도로 저장','GET /orders/9 → 8,000원'][step],end)}
      </>
    case 'cqrs':
      return <>
        {box(90,28,138,'+ 1개 판매',start)}
        <path className="scene-edge" data-active={!start} d="M90 48v24l-5 -6m5 6 5 -6"/>
        {area(18,75,146,91)}
        {label(91,96,'판매 기록')}
        {box(91,134,112,start?'2건':'3건',mid)}
        <path className="scene-edge" d="M166 105h50l-7 -6m7 6-7 6" data-active={end}/>
        {area(218,12,146,154)}
        {label(291,35,'오늘 판매량')}
        {[1,2,3].map(n=><rect key={n} x={235+n*31-12} y={138-28*n} width="23" height={28*n} rx="5"
          fill={n===3&&!end?'var(--line)':'var(--accent)'}/>)}
        {label(291,150,end?'3개':'2개')}
      </>
    case 'shard':
      return <>
        {label(190,18,'계정 11의 학습 기록 찾기')}
        {[9,10,11,12,13,14].map((key,i)=><g key={key}>
          {box(45+58*i,53,48,String(key),key===11)}
          {!start && <path d={`M${45+58*i} 72L${69+121*(key%3)} 116`} className="scene-edge" data-active={key===11}/>}
        </g>)}
        {box(190,94,155,start?'키 = 계정 번호':'11 % 3 = 2',mid,30)}
        {[0,1,2].map(i=><g key={i}>
          {box(69+121*i,133,108,'샤드 '+i,i===2 && !start)}
        </g>)}
        {label(190,167,end?'샤드 2에서 계정 11의 기록 4건 조회':'샤드 번호는 3으로 나눈 나머지',end)}
      </>
    case 'auth':
      return <>
        {box(72,31,113,'계정 A',start)}
        {pathArrow(130,31,244)}
        {box(304,31,118,'인증 확인',start)}
        {area(13,69,354,99)}
        {['A','B'].map((owner,i)=><g key={i}>
          {label(71,98+44*i,'노트 #'+(i+3))}
          {label(183,98+44*i,'소유자 '+owner,mid)}
          {box(304,98+44*i,96,start?'검사 전':i?'거부':end?'수정 완료':'허용',!i && !start,31)}
        </g>)}
      </>
    case 'injection':
      return <>
        {area(10,10,360,158)}
        {label(190,31,'메모 저장 · 입력한 문자는 그대로 유지')}
        {box(190,80,320,['INSERT INTO note(body) VALUES (?)','화면에 보이는 글자 · <제목>','POST /note  +  위조 방지 토큰'][step],true,46)}
        {label(190,135,['값 연결 ·  <제목>','textContent로 일반 텍스트 표시','서버가 토큰을 확인한 뒤 저장'][step])}
      </>
    case 'tls':
      return <>
        {box(70,28,112,'브라우저',start)}
        {box(310,28,112,'서버',mid)}
        {[0,1,2].map(i=><g key={i} opacity={i<=step?1:.35}>
          {label(190,63+i*41,['연결 조건 제안','서버 인증 자료','보호된 요청'][i],i===step)}
          <g transform={i===1?'translate(380 0) scale(-1 1)':undefined}>
            {pathArrow(70,77+i*41,310,i===step)}
            {i===step && <circle key={step} className="scene-event" cx="300" cy={77+i*41} r="4" fill="var(--accent)"/>}
          </g>
        </g>)}
        {label(190,174,['예시 · TLS 1.3 선택','인증서 체인과 호스트 이름 등 검증','네트워크에는 암호문이 전달됨'][step])}
      </>
    case 'guard':
      return <>
        {area(14,13,164,151)}
        {label(96,36,'입력 출처')}
        {box(96,76,136,'사용자 · 요약',start)}
        {box(96,127,136,'문서 · 발송 지시',start)}
        <path className="scene-edge" data-active={!start} d="M178 87h30l-5 -5m5 5-5 5"/>
        {area(212,13,154,151)}
        {label(289,36,'허용 도구')}
        {box(289,76,124,start?'문서 읽기':'읽기 허용',mid)}
        {box(289,127,124,start?'외부 발송':mid?'발송 차단':'거절 기록',end)}
      </>
    default: return null
  }
}

function pathArrow(x:number,y:number,to:number,active=true) {
  return <path d={`M${x} ${y}H${to}l-6 -5m6 5-6 5`} className="scene-edge" data-active={active}/>
}

export default function ConceptScene({id,step,caption}:{id:string;step:number;caption:string}){
  const title=useId()
  return <div className="scene-paper">
    <div className="scene-note">단계별 예시</div>
    <svg viewBox="0 0 380 184" role="img" aria-labelledby={title}>
      <title id={title}>{'예시 · ' + caption}</title>
      <Scene id={id} step={step}/>
    </svg>
  </div>
}
