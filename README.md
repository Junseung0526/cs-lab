# CS Lab

[학습실 열기](https://junseung0526.github.io/cs-lab/) · [커리큘럼](docs/CURRICULUM.md) · [배포 기록](../../actions)

개발자 취업 준비를 위한 한국어 학습 앱입니다. 처음에는 대시보드의 스택과 큐에서 A, B를 넣고 두 자료구조에서 어떤 값이 먼저 나오는지 비교해 보세요. 퀴즈에서 틀린 문제는 오답 노트에 남고 복습 카드의 다음 학습일이 앞당겨집니다.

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
