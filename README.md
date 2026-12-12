# MoA Frontend
MoA(인플루언서 댓글 선착순 플리마켓) 모바일 웹 화면 레포.

## 레포 구성 (moamarket)
| 레포 | 내용 |
|---|---|
| [Backend](https://github.com/moamarket/Backend) | Spring Boot API, 기획과 설계 문서(`docs/`), 하네스 |
| Frontend (여기) | 모바일 웹 화면 |
| [Infra](https://github.com/moamarket/Infra) | 배포 설정 (EC2 docker compose) |

## 지금 상태
- React + Vite SPA, 화면은 네이버 블로그 모바일을 닮게 (Backend D-45, `docs/decisions/ADR-010`). 목데이터(D-42)로 먼저 만든 뒤 실제 API로 연결함.
- 화면 흐름 기준: `prototype/moa-prototype.html` (브라우저로 열면 됨).
- API 모양은 Backend `docs/features/*.md` 3장.
- 배포: Vercel, main에 머지되면 자동 배포 (Backend D-46, `docs/decisions/ADR-011`). `vercel.json`이 새로고침 404를 막고, EC2 주소가 생기면 `/api`, `/images`를 EC2로 넘기는 rewrites를 그 앞에 추가한다.

## 실행
화면은 백엔드가 떠 있어야 동작한다. Backend 레포에서 `./gradlew bootRun`을 먼저 띄운다 (도커가 켜져 있으면 MySQL도 같이 뜸).
```
npm install
npm run dev     # http://localhost:5173, /api와 /images는 localhost:8080 백엔드로 프록시
npm run build
npm run lint
```

## 처음 클론했다면
```
git config core.hooksPath .githooks
```
커밋 메시지 형식(`type : 변경`)과 develop, main 직접 푸시를 검사하는 hook이 켜진다.
