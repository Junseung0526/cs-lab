export function tripHost(input: string) {
  const value = input.trim()
  if (!/^https:\/\/[^/?#\s]+/i.test(value) || /[\s\\]/.test(value) || value.split(/[/?#]/)[2].includes('@')) return
  try {
    const { hostname, username, password } = new URL(value)
    if (!username && !password && hostname.length <= 253 && hostname.includes('.') &&
      !/^\d+(\.\d+){3}$/.test(hostname) && hostname.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return hostname
  } catch {
    return
  }
}

export const stops = ['DNS', 'TCP', 'TLS', '요청', 'DB', '응답', '렌더링'] as const
type Stop = typeof stops[number]
export type Route = 'query' | 'answer' | 'up' | 'down' | 'lost' | 'read' | 'result' | 'local'

export function itinerary(rtt: number, cached: boolean, lost: boolean) {
  let elapsed = 0
  const leg = (stop: Stop, route: Route, ms: number, title: string, detail: string, topic: string) => {
    elapsed += ms
    return { stop, route, ms, elapsed, title, detail, topic }
  }
  return [
    ...(cached ? [leg('DNS','local',0,'이미 아는 주소예요','브라우저에 유효한 IP 주소가 남아 있어 DNS 질의를 건너뜁니다.','dns')] : [
      leg('DNS','query',rtt/2,'이 도메인의 IP 주소는?','브라우저가 운영체제를 통해 DNS 리졸버에 주소를 물어봅니다.','dns'),
      leg('DNS','answer',rtt/2,'IP 주소를 찾았어요','리졸버가 알고 있는 IP 주소를 돌려줍니다. 이제 서버에 연결할 수 있어요.','dns'),
    ]),
    ...(lost ? [leg('TCP','lost',1000,'첫 SYN이 사라졌어요','응답이 오지 않아 재전송 타이머가 끝날 때까지 기다립니다. 여기서는 1초로 가정해요.','tcp')] : []),
    leg('TCP','up',rtt/2,lost?'SYN 재전송':'SYN · 연결을 열어도 될까요?','클라이언트가 자신의 첫 순서 번호를 서버에 알립니다.','tcp'),
    leg('TCP','down',rtt/2,'SYN + ACK · 연결할 준비 완료','서버가 첫 번호를 확인하고 자기 번호도 보냅니다. 브라우저는 다음 전송에서 ACK로 답해요.','tcp'),
    leg('TLS','up',rtt/2,'ACK와 함께 TLS 시작','TCP 연결을 마무리하며 ClientHello를 보냅니다. 이 예시는 새 TLS 1.3 연결을 사용해요.','tls'),
    leg('TLS','down',rtt/2,'서버 신원 확인','서버가 보낸 인증서를 검증하고 통신에 쓸 키를 만듭니다.','tls'),
    leg('요청','up',rtt/2,'GET · 페이지 요청','브라우저가 TLS 협상을 마치고 암호화된 HTTP/1.1 요청을 보냅니다.','http'),
    leg('DB','read',4,'웹 서버에서 데이터 조회','이 예시에서 서버는 페이지를 만들기 위해 데이터베이스에 글 목록을 요청합니다.','index'),
    leg('DB','result',8,'목록을 받아 HTML 만들기','조회한 글 목록을 서버가 HTML 문서에 채워 넣습니다.','index'),
    leg('응답','down',rtt/2,'200 OK · 문서 도착','서버가 성공 상태 코드와 HTML을 보냅니다. 브라우저가 응답을 복호화해요.','http'),
    leg('렌더링','local',16,'브라우저에 페이지가 떴어요','브라우저가 문서를 해석하고 요소의 위치를 계산해 화면을 그립니다.','http'),
  ]
}
