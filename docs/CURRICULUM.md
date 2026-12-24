# 커리큘럼

여섯 분야의 39개 강의에 기술 용어 226개를 묶었다. 주제가 긴 단원은 한 강의 안에서 서로 비교한다. 예를 들어 임베딩과 의미 검색을 배운 뒤 검색 증강 생성에서 검색 결과가 답변의 근거가 되는 과정을 살펴본다.

| 분야 | 강의 수 | 권장 순서 |
| --- | ---: | --- |
| 컴퓨터 과학 | 9 | 자료구조와 탐색 → 운영체제 → TCP와 DNS |
| 백엔드 | 7 | HTTP → 데이터베이스 → 실시간 통신과 API → 캐시와 메시징 |
| AI | 8 | 머신러닝 → 어텐션과 임베딩 → RAG와 미세조정 → 에이전트와 평가 |
| 클라우드 | 7 | 리눅스 → 컨테이너와 배포 → 서비스 모델과 부하 분산 → 관측성 |
| 아키텍처 | 4 | 책임 분리 → 서비스 경계 → CQRS와 분산 저장 |
| 보안 | 4 | 인증과 인가 → 웹 입력과 전송 보호 → 에이전트의 권한 |

## 강의를 읽는 법

1. 정의를 읽고 배경에 나온 문제를 자신의 말로 설명한다.
2. 동작 단계와 코드를 따라가며 결과를 먼저 예측한다. 실습이 있는 단원에서는 조건을 바꿔 관찰한다.
3. 사용 사례를 바탕으로 장점과 단점, 다른 선택지와 흔한 오해를 비교한다.
4. 확인 문제의 해설을 읽고 면접 질문에 답한다. 모범 답변과 대조한 뒤 꼬리 질문까지 연습한다.

## 자료 편집

[강의 JSON](../frontend/src/data/topics.json)의 한 항목이 한 강의다. [Topic 타입](../frontend/src/content.ts)에 맞춰 작성하고 원문 링크를 직접 확인한다. 출처는 각 강의의 배경을 더 읽을 수 있는 공식 문서와 대학 교재다. 비유, 예제 데이터, 문항은 학습용으로 구성했다.

- 학습 기록이 ID를 사용하므로 기존 ID를 재사용하거나 변경하지 않는다. 선수 주제에는 앞서 정의된 ID를 넣어 순환을 피한다.
- 난이도와 중요도는 1~3이다. 중요도는 학습 순서 조정을 위한 편집 기준이다. 실제 채용 빈도 집계는 제공하지 않는다.
- 용어에는 한글과 영문 표기를 함께 넣는다. 퀴즈는 중복 없는 세 선택지 중 정답 위치를 0부터 센다.
- 새 주제를 추가하면 개념도와 연결된 실습을 점검하고 frontend에서 `npm run check`를 실행한다.


## 심화 읽기

- 캐시나 메시지 큐를 설계할 때 같은 요청이 두 번 도착하는 상황과 한도를 초과한 상황을 구분한다. [HTTP 요청 제한](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429) · [PostgreSQL 중복 행 처리](https://www.postgresql.org/docs/current/sql-insert.html)
- 도구 호출을 구현할 때는 모델이 제안하는 정보와 실행기가 책임질 검사를 따라가 본다. [MCP 도구 명세](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) · [함수 호출](https://developers.openai.com/api/docs/guides/function-calling) · [A2A 규약](https://a2a-protocol.org/latest/)
- 로그인과 API 접근에서 ID 토큰과 액세스 토큰이 각각 어디로 전달되는지 그려 본다. [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html) · [OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749)
- 변경된 명령이 조회 화면에 보이는 과정과 중복 수신한 사건의 처리를 비교한다. [CQRS](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs) · [이벤트 소싱](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)
