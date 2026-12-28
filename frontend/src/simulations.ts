type Value = string | number
export type Row = { label: string; cells: Value[]; focus: number[]; style: 'cards' | 'path' | 'bars' | 'sorting' | 'timeline' }
type Frame = { caption: string; rows: Row[] }

function row(label: string, cells: Value[], focus: number[] = [], style: Row['style'] = 'cards'): Row {
  return { label, cells: [...cells], focus: focus.filter(i => i >= 0 && i < cells.length), style }
}

function path(label: string, cells: Value[], focus: number[] = []) {
  return row(label, cells, focus, 'path')
}

function frame(caption: string, ...rows: Row[]): Frame {
  return { caption, rows }
}

function sequence(name: string, modes: [string, string], ref: string, run: (alternate: boolean) => Frame[]) {
  return { name, modes, ref, run }
}

function exchange(actors: string[], messages: [number, string, string][]) {
  const history: string[] = []
  return messages.map(([recipient, message, caption]) => {
    history.push(message)
    return frame(caption, row('현재 처리', actors, [recipient]), row('통신 기록', history, [history.length - 1]))
  })
}

export const sortExample = [5, 2, 4, 1, 3]
export const cpuExample = [4, 2, 1].map(burst => ({arrival: 0, burst}))

export function parseSort(text: string) {
  const parts = text.trim().split(/\s*,\s*|\s+/)
  if (parts.length < 2 || parts.length > 8 || !parts.every(value => /^-?\d{1,2}$/.test(value))) return
  return parts.map(Number)
}

export function parseJobs(arrivals: string[], bursts: string[]) {
  if (arrivals.length !== 3 || bursts.length !== 3 ||
      !arrivals.every(value => /^\d$/.test(value)) || !bursts.every(value => /^[1-9]$/.test(value))) return
  return arrivals.map((value, i) => ({arrival: Number(value), burst: Number(bursts[i])}))
}

export function sortFrames(insertion: boolean, values = sortExample) {
  const data = [...values]
  const frames = [frame('작은 값부터 왼쪽에 오도록 정렬합니다.', row('데이터', data, [], 'sorting'))]
  for (let i = 1; i < data.length; i++) {
    for (let j = insertion ? i : 1; insertion ? j > 0 : j <= data.length - i; insertion ? j-- : j++) {
      const [a, b] = [data[j - 1], data[j]]
      if (a > b) [data[j - 1], data[j]] = [b, a]
      frames.push(frame(a > b ? `${a} > ${b}이므로 두 자리를 바꿉니다.` : `${a} ≤ ${b}이므로 순서를 유지합니다.`,
        row('비교한 위치', data, [j - 1, j], 'sorting')))
      if (insertion && a <= b) break
    }
  }
  frames.push(frame('오름차순 정렬을 마쳤습니다.', row('정렬 완료', data, [], 'sorting')))
  return frames
}

export function cpuFrames(roundRobin: boolean, jobs = cpuExample) {
  const names = ['A', 'B', 'C']
  const left = jobs.map(job => job.burst)
  const queue: number[] = []
  const timeline: string[] = []
  const snapshot = (caption: string) => frame(caption,
    row('남은 시간', jobs.map(({arrival}, i) => names[i] + ' · ' + (arrival > timeline.length ? '미도착' : left[i])),
      [names.indexOf(timeline.at(-1) ?? '')]),
    row('실행 순서 · 한 칸은 1단위', timeline, [timeline.length - 1], 'timeline'))
  const admit = () => jobs.forEach(({arrival}, i) => {
    if (arrival === timeline.length) queue.push(i)
  })
  admit()
  const frames = [snapshot('같이 도착하면 A, B, C 순입니다. ' + (roundRobin
    ? '1단위마다 새로 도착한 작업을 먼저 줄에 넣고 실행하던 작업을 맨 뒤에 둡니다.'
    : '먼저 시작한 작업을 끝까지 실행합니다.'))]
  const limit = Math.max(...jobs.map(job => job.arrival)) + left.reduce((sum, n) => sum + n, 0)
  while (timeline.length < limit && left.some(n => n > 0)) {
    const current = queue.shift()
    timeline.push(current === undefined ? '쉼' : names[current])
    admit()
    if (current === undefined) {
      frames.push(snapshot(`시각 ${timeline.length} · 실행할 작업이 없어 1단위 쉬었습니다.`))
      continue
    }
    left[current]--
    if (left[current]) {
      if (roundRobin) queue.push(current)
      else queue.unshift(current)
    }
    frames.push(snapshot(`시각 ${timeline.length} · ${names[current]} 1단위 실행 · ${left[current] ? roundRobin ? '할당 시간이 끝나 맨 뒤로 이동합니다.' : '끝날 때까지 CPU를 유지합니다.' : '작업을 마칩니다.'}`))
  }
  return frames
}

export const labs = {
  stack: sequence('스택과 큐', ['스택 · LIFO', '큐 · FIFO'], 'https://docs.python.org/3/tutorial/datastructures.html', queue => {
    const data: string[] = []
    const out: string[] = []
    const name = queue ? '큐' : '스택'
    const frames = [frame(queue ? '오른쪽에서 넣고 왼쪽에서 꺼냅니다.' : '오른쪽 끝이 스택의 맨 위입니다.', row(name, data))]
    for (const item of ['A', 'B', 'C', 'D']) {
      data.push(item)
      frames.push(frame(`${queue ? 'Enqueue' : 'Push'} · ${item}를 오른쪽 끝에 넣습니다.`, row(name, data, [data.length - 1])))
    }
    while (data.length) {
      const item = (queue ? data.shift() : data.pop())!
      out.push(item)
      frames.push(frame(`${queue ? 'Dequeue' : 'Pop'} · ${queue ? '가장 먼저' : '가장 늦게'} 들어온 ${item}를 꺼냅니다.`,
        row(name, data), path('출력 순서', out, [out.length - 1])))
    }
    return frames
  }),

  array: sequence('중간에 값 삽입하기', ['배열', '연결 리스트'], 'https://opendatastructures.org/ods-python/2_Array_Based_Lists.html', linked => {
    const data = ['A', 'B', 'C', 'D']
    if (linked) return [
      frame('머리 노드에서 시작해 B를 찾습니다.', path('리스트', data, [0])),
      frame('B의 다음 노드 C를 확인합니다.', path('리스트', data, [1])),
      frame('새 노드 X가 C를 가리키게 합니다.', path('리스트', data), path('새 연결', ['X', 'C'], [0])),
      frame('B의 다음 노드를 X로 바꾸면 삽입이 끝납니다.', path('리스트', ['A', 'B', 'X', 'C', 'D'], [1, 2])),
    ]
    data.push('·')
    const frames = [frame('남는 공간이 한 칸 있는 배열에서 B 뒤에 X를 넣어 봅니다.', row('배열', data, [2]))]
    for (const i of [3, 2]) {
      data[i + 1] = data[i]
      data[i] = '·'
      frames.push(frame(`${data[i + 1]}를 오른쪽으로 한 칸 옮깁니다.`, row('배열', data, [i + 1])))
    }
    data[2] = 'X'
    frames.push(frame('빈자리에 X를 기록합니다.', row('배열', data, [2])))
    return frames
  }),

  sort: sequence('정렬 과정 비교', ['버블 정렬', '삽입 정렬'], 'https://visualgo.net/en/sorting', sortFrames),

  graph: sequence('그래프 탐색', ['DFS · 깊이 우선', 'BFS · 너비 우선'], 'https://opendatastructures.org/ods-python/12_3_Graph_Traversal.html', bfs => {
    const edges: Record<string, string[]> = { A: ['B', 'C'], B: ['D', 'E'], C: ['F', 'G'] }
    const pending = ['A']
    const visited: string[] = []
    const snapshot = (caption: string) => frame(caption,
      row('간선', ['A → B, C', 'B → D, E', 'C → F, G']),
      row(bfs ? '큐 · 왼쪽부터' : '스택 · 오른쪽부터', pending, [bfs ? 0 : pending.length - 1]),
      path('방문 순서', visited, [visited.length - 1]))
    const frames = [snapshot('A에서 출발합니다. 자식은 알파벳순으로 방문합니다.')]
    while (pending.length) {
      const node = (bfs ? pending.shift() : pending.pop())!
      visited.push(node)
      const children = edges[node] ?? []
      pending.push(...(bfs ? children : children.toReversed()))
      frames.push(snapshot(`${node} 방문 · ${children.length ? children.join(', ') + '를 대기열에 넣습니다.' : '더 연결된 자식이 없습니다.'}`))
    }
    return frames
  }),

  cpu: sequence('프로세스 스케줄링', ['선착순 · FCFS', '라운드 로빈'], 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf', cpuFrames),

  deadlock: sequence('교착 상태와 예방', ['순환 대기', '획득 순서 통일'], 'https://www.postgresql.org/docs/current/explicit-locking.html', ordered => {
    const states = [
      frame('두 작업이 각각 두 자원에 대한 배타적인 잠금을 요청합니다.', row('자원 소유자', ['A · 없음', 'B · 없음'])),
      frame('작업 1이 A를 잠급니다.', row('자원 소유자', ['A · 작업 1', 'B · 없음'], [0])),
    ]
    return ordered ? [...states,
      frame('작업 2도 A부터 요청해 기다립니다.', path('대기', ['작업 2', 'A', '작업 1'], [0])),
      frame('작업 1이 B까지 확보해 작업을 마칩니다.', row('자원 소유자', ['A · 작업 1', 'B · 작업 1'], [1])),
      frame('작업 1이 해제한 뒤 작업 2가 A, B 순으로 잠급니다.', row('자원 소유자', ['A · 작업 2', 'B · 작업 2'], [0, 1])),
    ] : [...states,
      frame('작업 2가 B를 잠급니다.', row('자원 소유자', ['A · 작업 1', 'B · 작업 2'], [1])),
      frame('작업 1은 B가 풀려야 진행할 수 있습니다.', path('대기', ['작업 1', 'B', '작업 2'], [1])),
      frame('작업 2도 A를 기다려 서로 멈춥니다. 실제 DB는 한쪽을 중단해 해결할 수 있습니다.', path('순환 대기', ['작업 1', 'B', '작업 2', 'A', '작업 1'], [1, 3])),
    ]
  }),

  memory: sequence('가상 메모리 페이지 교체', ['FIFO', 'LRU'], 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf', lru => {
    const requests = [1, 2, 3, 1, 4, 1, 2]
    const slots = [0, 0, 0]
    const order: number[] = []
    let faults = 0
    const frames = [frame('페이지 세 개를 담을 수 있는 메모리입니다.', row('요청', requests), row('프레임', ['·', '·', '·']))]
    requests.forEach((page, i) => {
      const hit = slots.includes(page)
      let removed = 0
      if (!hit) {
        faults++
        removed = order.length === slots.length ? order.shift()! : 0
        slots[slots.indexOf(removed)] = page
      }
      if (hit && lru) order.splice(order.indexOf(page), 1)
      if (!hit || lru) order.push(page)
      frames.push(frame(`${page}번 ${hit ? '적중' : removed ? '부재 · ' + removed + '번 페이지 교체' : '부재 · 빈 프레임 사용'} (누적 부재 ${faults}회)`,
        row('요청', requests, [i]), row('프레임', slots.map(v => v || '·'), [slots.indexOf(page)]), path('교체 우선순위', order, [0])))
    })
    return frames
  }),

  tcp: sequence('TCP 연결 수립', ['정상 연결', '첫 SYN 유실'], 'https://www.rfc-editor.org/rfc/rfc9293.html', lost => exchange(['클라이언트', '서버'], [
    [0, '연결 시작', '클라이언트의 첫 순서 번호는 10, 서버는 50으로 가정합니다.'],
    ...(lost ? [[0, 'SYN 유실', '첫 SYN이 도착하지 않아 타이머가 만료됩니다.'] as [number, string, string]] : []),
    [1, 'SYN →', (lost ? '재전송한' : '첫') + ' SYN(SEQ=10)이 서버에 도착합니다.'],
    [0, '← SYN + ACK', '서버는 SEQ=50과 다음 기대 번호 ACK=11을 보냅니다.'],
    [1, 'ACK →', '클라이언트의 SEQ=11, ACK=51을 서버가 받으면 양쪽 모두 연결된 상태입니다.'],
  ])),

  http: sequence('HTTP 요청과 응답', ['첫 요청', '캐시 재검증'], 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/304', cache => exchange(['브라우저', '웹 서버'], [
    [0, 'GET /guide', cache ? '예전 응답의 ETag가 "v1"이고 재검증이 필요합니다.' : '저장된 사본이 없습니다.'],
    [1, cache ? 'If-None-Match: "v1"' : 'GET →', cache ? '서버는 요청의 태그가 현재 태그와 일치하는지 비교합니다.' : '서버가 요청한 문서를 찾습니다.'],
    [0, cache ? '← 304' : '← 200', cache ? '일치합니다. 서버는 본문 없이 304를 반환하고 브라우저는 저장한 본문을 씁니다.' : '서버가 200 OK와 문서 본문, ETag를 보냅니다.'],
  ])),

  dns: sequence('DNS 조회 과정', ['캐시 없음', '캐시 적중'], 'https://www.rfc-editor.org/rfc/rfc1034.html', hit => {
    const route = hit ? ['재귀 리졸버', '브라우저'] : ['재귀 리졸버', '루트', '.com', '권한 서버', '브라우저']
    const explanations = hit ? ['리졸버에 유효 기간이 남은 주소가 있습니다.', '추가 질의 없이 저장된 주소를 반환합니다.'] :
      ['브라우저가 리졸버에 www.example.com의 주소를 요청합니다.', '리졸버가 루트에서 .com 담당 서버를 안내받습니다.', '.com 담당 서버가 example.com의 권한 서버를 알려 줍니다.', '권한 서버에서 요청한 주소를 받습니다.', '리졸버가 결과를 저장하고 브라우저에 답합니다.']
    return explanations.map((caption, i) => frame(caption, path('조회 단계', route, [i]), row('완료한 단계', route.slice(0, i + 1), [i])))
  }),

  index: sequence('데이터베이스 인덱스', ['순차 탐색', 'B+ 트리'], 'https://www.postgresql.org/docs/current/btree.html', tree => {
    const keys = [3, 7, 12, 18, 21, 25, 32, 41, 52]
    const target = 32
    const frames = [frame('키 32에 대응하는 행의 위치를 찾습니다.', row('키', keys))]
    if (tree) {
      frames.push(frame('루트에서 경계 키 12와 32를 비교합니다. 32 이상은 오른쪽으로 갑니다.', row('루트', [12, 32], [1]), row('리프', ['3, 7', '12, 18, 21, 25', '32, 41, 52'], [2])))
    }
    const candidates = tree ? keys.slice(6) : keys
    for (const [i, key] of candidates.entries()) {
      frames.push(frame(key === target ? '32를 찾았습니다. 해당 행의 위치를 확인합니다.' : `${key}는 32와 달라 다음 키를 확인합니다.`, row(tree ? '선택한 리프' : '테이블', candidates, [i])))
      if (key === target) break
    }
    return frames
  }),

  lock: sequence('트랜잭션과 락', ['잠금 없는 읽기', '행 잠금'], 'https://www.postgresql.org/docs/current/explicit-locking.html', locked => {
    const frames = [
      frame('두 트랜잭션이 수량에 1씩 더합니다. 각자 값을 읽고 계산한 결과를 저장합니다.', row('저장된 수량', [10])),
      frame('A가 수량을 읽습니다.', row('읽은 값', ['A · 10', 'B · 대기'], [0]), row('저장된 수량', [10])),
      frame(locked ? 'B의 FOR UPDATE가 A의 행 잠금 해제를 기다립니다.' : 'B도 같은 값을 읽습니다.', row('읽은 값', ['A · 10', locked ? 'B · 대기' : 'B · 10'], [1]), row('저장된 수량', [10])),
      frame('A가 11을 저장하고 커밋합니다.', row('저장된 수량', [11], [0])),
    ]
    if (locked) frames.push(frame('READ COMMITTED에서 B가 갱신된 행을 잠그고 11을 읽습니다.', row('읽은 값', ['A · 종료', 'B · 11'], [1]), row('저장된 수량', [11])))
    frames.push(frame(locked ? 'B가 12를 저장해 두 변경이 모두 반영됩니다.' : 'B가 앞서 읽은 10에 1을 더해 11을 저장합니다. A의 갱신이 사라졌습니다.', row('저장된 수량', [locked ? 12 : 11], [0])))
    return frames
  }),

  rag: sequence('RAG 파이프라인', ['문서 검색', '검색 결과 없음'], 'https://arxiv.org/abs/2005.11401', miss => {
    const query = miss ? '반품 기한' : '배송 비용'
    const docs = ['배송 비용 0원', '교환 신청 가능']
    const matches = docs.filter(doc => doc.includes(query))
    return [
      frame('예시 안내서의 두 문단을 각각 검색 대상으로 등록합니다.', row('문서', docs)),
      frame('여기서는 문구가 그대로 들어 있는 문단만 찾습니다.', row('질문', [query], [0]), row('문서', docs)),
      frame(matches.length ? '일치한 문단을 질문과 함께 전달합니다.' : '관련 문단이 없어 전달할 근거가 없습니다.', row('질문', [query]), row('근거', matches, [0])),
      frame('준비된 응답 예시입니다. 근거가 부족할 때 답변을 유보하도록 설정했습니다.', path('처리 순서', ['검색', '근거 확인', '응답'], [2]), row('답변', [miss ? '확인이 필요합니다.' : '배송비는 무료입니다.'], [0])),
    ]
  }),

  embedding: sequence('임베딩 벡터 유사도', ['코사인 유사도', '내적'], 'https://developers.google.com/machine-learning/clustering/dnn-clustering/supervised-similarity', dot => {
    const candidates = [[1, 0], [2, 2], [0, 1]]
    const scores: number[] = []
    const frames = [frame('질의 벡터 (1, 0)에 대한 점수를 구합니다.', row('문서 벡터', candidates.map(v => v.join(', '))))]
    candidates.forEach(([x, y], i) => {
      const score = dot ? x : x / Math.hypot(x, y)
      scores.push(score)
      frames.push(frame(`${dot ? '내적' : '내적 ÷ 두 벡터의 길이 곱'} = ${score.toFixed(3)}`, row('문서 벡터', candidates.map(v => v.join(', ')), [i]), row('점수', scores.map(v => v.toFixed(3)), [i])))
    })
    frames.push(frame(dot ? '길이가 긴 (2, 2)의 내적이 가장 큽니다.' : '방향이 같은 (1, 0)의 점수가 가장 높습니다.',
      row('가장 가까운 문서', candidates.map(v => v.join(', ')), [scores.indexOf(Math.max(...scores))])))
    return frames
  }),

  attention: sequence('어텐션 가중치', ['질의 A', '질의 B'], 'https://arxiv.org/abs/1706.03762', second => {
    const query = second ? [0, 2] : [2, 0]
    const keys = [[1, 0], [0, 1], [0, 0]]
    const values = [2, 4, 1]
    const logits = keys.map(([x, y]) => (x * query[0] + y * query[1]) / Math.sqrt(2))
    const sum = logits.reduce((s, v) => s + Math.exp(v), 0)
    const weights = logits.map(v => Math.exp(v) / sum)
    const output = weights.reduce((s, v, i) => s + v * values[i], 0)
    const focus = [weights.indexOf(Math.max(...weights))]
    const scores = row('점수', logits.map(v => v.toFixed(2)), focus)
    const attention = row('가중치', weights.map(w => w.toFixed(3)), focus)
    return [
      frame('세 토큰과 하나의 질의를 사용합니다. 각 토큰에는 키와 값이 있습니다.', row('질의', [query.join(', ')]), row('키', keys.map(k => k.join(', '))), row('값', values)),
      frame('질의와 각 키의 내적을 키 차원의 제곱근 √2로 나눕니다.', row('키', keys.map(k => k.join(', ')), focus), scores),
      frame('Softmax로 각 점수의 지수 값을 전체 지수 값의 합으로 나눕니다.', scores, attention),
      frame('각 값에 대응하는 가중치를 곱해 더합니다. 표시는 반올림합니다.', attention, row('값', values, focus), row('가중합', [output.toFixed(3)], [0])),
    ]
  }),

  agent: sequence('AI 에이전트 도구 호출', ['실행 승인', '실행 거절'], 'https://www.anthropic.com/engineering/building-effective-agents', denied => {
    const steps = ['요청', '계획', '승인 확인', ...(denied ? ['중단'] : ['도구 호출', '결과 확인'])]
    const messages = ['내일 오전 10시 모의 면접 일정을 등록해 달라고 요청합니다.', '에이전트가 일정 추가 도구와 인자를 선택합니다.', '캘린더에 쓰기 전에 사용자의 결정을 기다립니다.',
      ...(denied ? ['사용자가 거절해 호출을 중단합니다.'] : ['사용자가 승인해 일정 추가 도구에 인자를 넘깁니다.', '도구가 반환한 등록 결과를 확인하고 응답합니다.'])]
    return messages.map((caption, i) => frame(caption, path('진행 과정', steps, [i]), row('예시 일정', i === 4 ? ['10:00 모의 면접'] : [], [0])))
  }),

  mcp: sequence('MCP 도구 통신', ['지원 도구', '없는 도구'], 'https://modelcontextprotocol.io/specification/2025-06-18/basic/lifecycle', missing => exchange(['MCP 클라이언트', 'MCP 서버'], [
    [1, 'initialize →', '클라이언트가 지원하는 프로토콜 버전과 기능을 보냅니다.'],
    [0, '← capabilities', '서버가 합의 가능한 버전과 도구 지원 정보를 돌려줍니다.'],
    [1, 'notifications/initialized →', '클라이언트가 초기화 완료를 알립니다.'],
    [1, 'tools/list →', '사용 가능한 도구의 목록을 요청합니다.'],
    [0, '← add', '서버가 덧셈 도구와 입력 형식을 반환합니다.'],
    [1, missing ? 'tools/call: sub →' : 'tools/call: add →', missing ? '목록에 없는 뺄셈 도구를 요청한 경우입니다.' : '입력값 2와 3을 보내 덧셈을 요청합니다.'],
    [0, missing ? '← error' : '← 5', missing ? '서버가 알 수 없는 도구라는 오류를 보냅니다.' : '서버가 도구 실행 결과를 돌려줍니다.'],
  ])),

  balance: sequence('로드 밸런싱', ['라운드 로빈', '최소 연결'], 'https://nginx.org/en/docs/http/load_balancing.html', least => {
    const active = [3, 1, 0]
    const history: string[] = []
    const frames = [frame('서버 성능은 같고 기존 연결이 유지됩니다. 최소 연결 수가 같으면 이 예제에서는 앞 서버가 우선입니다.', row('활성 연결 수', active, [], 'bars'))]
    for (let i = 0; i < 6; i++) {
      const next = least ? active.indexOf(Math.min(...active)) : i % active.length
      const id = ['A', 'B', 'C'][next]
      active[next]++
      history.push(id)
      frames.push(frame(`${i + 1}번 요청 · ${least ? '활성 연결이 가장 적은' : '순서에 따른'} 서버 ${id}에 연결합니다.`, row('서버 A, B, C', active, [next], 'bars'), path('배정 기록', history, [i])))
    }
    return frames
  }),
}

export const guides: Record<keyof typeof labs, string> = {
  stack: '접시를 쌓으면 맨 위부터, 줄을 서면 맨 앞부터 꺼내요. A, B, C, D 중 누가 먼저 나올까요?',
  array: '붙어 있는 칸에 끼워 넣으려면 뒤쪽 값들을 밀어야 해요. 화살표로 이은 목록에서는 무엇이 바뀔까요?',
  sort: '버블 정렬은 큰 값을 오른쪽으로 밀어요. 삽입 정렬은 카드를 한 장씩 뽑아 앞쪽에서 알맞은 자리를 찾아요.',
  graph: '깊이 우선은 한 갈래를 끝까지, 너비 우선은 출발점에서 가까운 곳부터 살펴봐요. B 다음에 어디로 갈까요?',
  cpu: 'CPU 하나를 여러 작업이 나눠 써요. 번갈아 실행할 때 짧은 작업 C가 언제 끝나는지 비교해 보세요.',
  deadlock: '두 사람이 열쇠를 하나씩 손에 쥔 채 상대방의 열쇠를 기다려요. 항상 A부터 잡는 규칙을 지키면 어떻게 될까요?',
  memory: '자리가 꽉 차면 페이지 하나를 빼야 해요. 처음 넣은 페이지와 가장 오래 안 쓴 페이지 중 어느 쪽을 빼야 할까요?',
  tcp: '대화를 시작하기 전 양쪽이 서로의 첫 번호를 확인해요. 첫 메시지가 사라져도 연결할 수 있을까요?',
  http: '브라우저는 문서에 붙은 이름표로 내용이 바뀌었는지 물어볼 수 있어요. 같은 문서를 다시 받아야 할까요?',
  dns: '사이트 이름에 해당하는 주소를 찾아요. 주소를 기억하는 동안은 어디까지 물어보면 될까요?',
  index: '책을 첫 장부터 넘기는 방법과 목차로 범위를 좁히는 방법을 비교해 보세요.',
  lock: '혼자서 한 번씩 더하면 12가 돼요. 동시에 더할 때도 같은 결과가 나오는지 확인해 보세요.',
  rag: '참고 자료를 찾아 질문에 함께 붙여요. 자료에 답이 없는 질문도 시도해 보세요.',
  embedding: '숫자의 쌍을 화살표라고 생각해 보세요. 방향만 볼 때와 길이까지 볼 때 어떤 문서가 더 가까울까요?',
  attention: '질의는 무엇을 찾는지, 키는 각 항목의 특징, 값은 가져올 정보예요. 질의를 바꾸며 어느 값에 더 집중하는지 살펴보세요.',
  agent: '일정을 직접 바꾸는 도구는 허락을 받은 뒤에만 실행해요. 거절하면 어느 단계에서 멈출까요?',
  mcp: '두 프로그램이 대화 규칙을 맞추고 도구 목록을 주고받아요. 목록에 없는 도구를 부르면 어떻게 될까요?',
  balance: '손님을 차례로 안내할 때와 가장 한산한 창구로 보낼 때 줄의 길이를 비교해 보세요.',
}

export const simulations: Record<string, string> = Object.fromEntries(
  Object.entries(labs).map(([key, lab]) => [key, lab.name]),
)

