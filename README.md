# CS Lab

[학습실 열기](https://junseung0526.github.io/cs-lab/) · [커리큘럼](docs/CURRICULUM.md) · [배포 기록](../../actions)

개발자 취업 준비를 위한 한국어 학습 앱입니다. 처음에는 대시보드의 스택과 큐에서 A, B를 넣고 두 자료구조에서 어떤 값이 먼저 나오는지 비교해 보세요. 퀴즈에서 틀린 문제는 오답 노트에 남고 복습 카드의 다음 학습일이 앞당겨집니다.

## 앱 설치와 복습 알림

- 오른쪽 위 종 아이콘에서 [설정](https://junseung0526.github.io/cs-lab/#/settings)을 여세요. 설치 버튼이 보이지 않으면 기기별 설치 방법을 확인하세요.
- ‘오프라인 학습 준비 완료’가 뜨면 인터넷을 끊어도 학습과 실습을 이어갈 수 있습니다. 최신 릴리스와 외부 링크는 온라인에서 확인하세요.
- 매일 복습할 시각을 정하고 ‘알림 켜기’를 누르면 앱이 실행 중일 때 기기 현지 시각 기준으로 하루 한 번 알림을 시도합니다. 앱 종료 또는 절전 중에도 알림이 필요하면 ‘캘린더에 추가’로 받은 파일을 기기 캘린더에서 열고 알림을 허용하세요. 중복 알림을 피하려면 한 가지 방식만 켜세요.
- [학습 계획](https://junseung0526.github.io/cs-lab/#/plan)은 일차와 주차로 표시합니다. 설정에서 기간을 주 단위로 조절할 수 있습니다.

## 실험실

- [가상 데이터센터](https://junseung0526.github.io/cs-lab/#/datacenter)에서 서버 하나를 끄고 초당 1,500건을 처리해 보세요. 빈 슬롯을 눌러 서버를 늘리고 두 분산 방식의 오류 수를 비교할 수 있습니다.
- [개발자 작업실](https://junseung0526.github.io/cs-lab/#/workshop)에서 창문을 누르면 비가 내립니다. 개념 하나를 완료하면 선반에 책이 생기고, 퀴즈·면접·학습 시간에 따라 소품이 늘어납니다. 미리보기는 학습 기록을 바꾸지 않습니다.
- [인터넷 여행](https://junseung0526.github.io/cs-lab/#/journey)에서 주소를 입력하고 DNS 캐시와 첫 SYN 유실이 도착 시간에 주는 영향을 비교하세요. 지도 아래 막대를 끌거나 화살표 키로 패킷 이동을 되짚을 수 있습니다. 입력한 사이트에 접속하지 않으며, 지연과 데이터센터의 처리량은 교육용 모의 값입니다.

## 바로 연습하기

운영체제에서 동작 줄이기를 켜면 공중섬과 작업실의 시차 효과, 카드 회전, 창 확대가 생략됩니다. 키보드로는 Tab으로 이동하고 Enter 또는 Space로 버튼을 누릅니다. Esc로 검색창과 실습창을 닫을 수 있습니다.

- 대시보드의 공중섬을 누르면 실습창이 펼쳐집니다. 스택과 큐에 같은 블록을 넣고 꺼낼 수 있습니다. 드래그하거나 슬라이더를 움직여 각도를 조절하세요.
- [시뮬레이터](https://junseung0526.github.io/cs-lab/#/lab/graph)에서 스택·큐 외 실습 17개는 3D로 시작합니다. 좌우로 드래그하거나 시점 슬라이더로 회전하고, 물체를 눌러 상태를 확인하세요. 도표로 전환해도 현재 단계는 유지됩니다.
- [정렬](https://junseung0526.github.io/cs-lab/#/lab/sort)과 [CPU](https://junseung0526.github.io/cs-lab/#/lab/cpu) 실습은 입력값을 바꿔 비교할 수 있습니다.
- [오답 노트](https://junseung0526.github.io/cs-lab/#/wrong)에서 15분 복습을 열면 오답 원인에 맞춰 원리 확인, 변형 문제, 꼬리 질문 순서로 진행합니다.
- [면접 답변 비교](https://junseung0526.github.io/cs-lab/#/rehearse)는 스택과 큐, TCP, RAG 질문을 60초씩 두 번 연습합니다. 마지막에 비교 결과를 저장하면 [주간 실력 점검](https://junseung0526.github.io/cs-lab/#/stats)에 자가 점검 결과가 반영됩니다.
- 새 학습 계획의 기본 직무는 풀스택 개발자입니다. 기존 계획은 학습 계획 화면에서 순서를 유지한 채 전환할 수 있습니다.

## 실행

Node.js 24와 npm을 사용합니다.

```sh
cd frontend
npm ci
npm run dev
```

개발 주소는 [localhost:5173/cs-lab/](http://localhost:5173/cs-lab/)입니다. 단축키 ⌘ K 또는 Ctrl K로 용어와 메뉴를 찾을 수 있습니다. 설정에서 학습할 직무와 날짜, 난이도, 하루 학습 시간, 우선 분야를 정합니다.

```sh
npm run check
npx playwright install chromium --only-shell
npm run e2e
npm run preview
```

검사 순서는 린트, 타입 검사, Vitest, Vite 빌드입니다. 빌드 결과는 `frontend/dist`에 생성됩니다.

## 데이터와 콘텐츠

React와 TypeScript, Tailwind, shadcn/ui 방식의 로컬 버튼, React Flow, Recharts, Fuse.js로 구성했습니다. 학습 기록은 브라우저의 IndexedDB에 저장합니다. 기기를 바꿀 때는 설정에서 JSON을 내려받고 새 기기에서 가져옵니다. 파일에는 개인 메모와 면접 기록이 있으므로 개인 보관하세요. 브라우저 사이트 데이터를 지우면 그 기기의 학습 기록도 지워집니다.

[구조](docs/ARCHITECTURE.md) · [저장 및 제공자 인터페이스](docs/API.md) · [요구사항](docs/PRD.md) · [구현 순서](docs/ROADMAP.md) · [검증 기록](docs/PROGRESS.md)

## 배포

공개 저장소의 main으로 푸시하면 GitHub Actions가 검사 후 Pages에 정적 파일만 올립니다. Settings → Pages → Source에서 GitHub Actions를 선택합니다. 경로가 달라지면 `frontend/vite.config.ts`의 base를 변경하세요. 배포 실패 시 이전 사이트가 유지됩니다. 재실행은 Actions의 Pages에서 Run workflow를 선택합니다. 이전 버전으로 되돌릴 때는 해당 변경 커밋을 git revert하고 main에 푸시합니다.

앱 실행에는 환경변수와 API 키가 필요 없습니다. 실시간 외부 호출 없이 수록된 강의로 면접과 질문을 연습합니다.


[기술 트렌드](https://junseung0526.github.io/cs-lab/#/trends)의 공식 릴리스는 배포 시점과 매일 한국 시각 오전과 오후 7시 37분에 예약된 워크플로에서 갱신합니다. 일부 프로젝트 조회가 실패하면 이전 배포의 확인 시각과 정보를 유지합니다. 대시보드에서 읽지 않은 릴리스를 확인할 수 있습니다. 원문을 열면 해당 버전을 읽음으로 표시합니다. 저장한 버전은 새 버전이 발표된 후에도 저장 탭에 남고 JSON 백업에도 포함됩니다. 한국어 해설은 별도 편집합니다. 로컬에서 릴리스를 확인하려면 frontend에서 빌드한 뒤 Node.js 24로 `node scripts/releases.mjs`를 실행하고 미리보기를 엽니다.
