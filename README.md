# year_end_PresentProject
#### 연말에 누군가 또는 나를 위해서 보내는 웹서비스 **2026YEPP**

**누군가** 또는 **나**를 대상으로 하는 웹사이트를 기획 디자인 제작 합니다.
누군가 또는 나에게 주는 선물 같은 연말 웹사이트를 만나보세요
15개의 개인 서비스를 하나의 웹사이트로 연결하여 배포 합니다.

---

## 통합 메인 허브 (엘리베이터) — 구조 · 인터랙션 프로토타입

> 이 메인 허브는 **구조와 인터랙션을 검증하기 위한 초안**입니다.
> 엘리베이터와 공간의 실제 모습은 담당자가 만든 **이미지 · 영상 리소스**로 완성합니다.
> 리소스가 없는 동안에는 회색 플레이스홀더가 자리를 대신합니다.

### 실행 방법

- `index.html` 을 브라우저로 엽니다. (VS Code Live Server 또는 `python3 -m http.server` 권장)
- 개발 모드를 끄고 최종 화면으로 보기: `index.html?debug=0`
- 인트로를 건너뛰고 엘리베이터 내부로 바로 진입: `index.html?scene=interior`

### 사용자 흐름

```
Scene 01  인트로 영상 반복 재생
   │  화면 클릭 (Enter / Space 도 가능)
Scene 02  공간 진입 — 인트로가 중앙 기준으로 확대 + 블러 + 페이드
   │
Scene 03  엘리베이터 외부
   │  엘리베이터(클릭 영역) 클릭 → 임시 페이드
Scene 04  엘리베이터 내부
   │  1~17층 중 하나 선택
Scene 05  선택 표시 → 다른 버튼 잠금 → 좌우 문 열림
   │  애니메이션 종료
Scene 06  개별 웹사이트로 이동 (현재 탭, 일반 링크)
   │  개별 사이트의 '메인으로 돌아가기' 또는 브라우저 뒤로 가기
Scene 04  엘리베이터 내부로 복귀 (선택 · 문 · 잠금 상태 초기화)
```

Scene 01~05 는 `index.html` 하나 안에서 장면 상태만 바뀌고, Scene 06 에서만 실제 페이지 이동이 일어납니다.

### 폴더 구조

```
year_end_PresentProject/
├── index.html              전체 장면 HTML 구조 (C)
├── assets/
│   ├── videos/             intro.mp4
│   ├── images/             intro-poster.webp
│   │   ├── elevator/       interior · door · button-active · button-default(보관) · exterior · door-behind
│   │   └── previews/       층별 문 뒤 미리보기 (선택)
│   └── icons/
├── css/
│   ├── common.css          초기화 · 레이어 공통 · 플레이스홀더 · 접근성 (C)
│   ├── main.css            장면 배치 · 표시/숨김 · 공통 전환 · 개발 모드 (C)
│   ├── intro.css           Scene 01 · 02 · 03 (A)
│   └── elevator.css        Scene 04 · 05 (B)
├── js/
│   ├── config.js           해상도 · 리소스 경로 · 좌표 · 애니메이션 · 개발 모드 (C)
│   ├── projects.js         1~17층 연결 정보 (C)
│   ├── common.js           공통 유틸리티 · 이벤트 · 등록 API (C)
│   ├── intro.js            Scene 01 · 02 · 03 (A)
│   ├── elevator.js         Scene 04 · 05 (B)
│   └── main.js             장면 상태 관리 · 이동 · 복귀 · 개발 모드 패널 (C)
└── projects/               개별 웹사이트 (아직 없음 — 아래 '17개 프로젝트 연결' 참고)
```

> 루트의 `style.css` 는 이전 카드형 허브에서 쓰던 파일로, 현재 `index.html` 에서는 사용하지 않습니다. (삭제하지 않고 남겨 둠)

### 담당 영역

| 담당 | 범위 | 파일 | 클래스 접두사 |
| --- | --- | --- | --- |
| A | 인트로 · 공간 진입 · 엘리베이터 외부 | `css/intro.css`, `js/intro.js`, 인트로 영상 · 외부 이미지 | `intro-` `entrance-` `exterior-` |
| B | 엘리베이터 내부 · 층 선택 · 문 열림 | `css/elevator.css`, `js/elevator.js`, 내부 · 문 · 패널 · 버튼 이미지 | `elevator-` `door-` `floor-` |
| C | 전체 구조 · 통합 | `index.html`, `css/common.css`, `css/main.css`, `js/common.js`, `js/main.js`, `js/config.js`, `js/projects.js`, `README.md` | `layer` `media` `hotspot` `scene` `debug-` |

- 공통 파일(C 담당)을 A · B 가 수정해야 할 때는 **먼저 변경 내용을 C 와 협의**합니다.
- A · B 의 스타일은 반드시 자기 접두사 클래스 안에서만 작성해 다른 장면에 영향을 주지 않게 합니다.

---

## 리소스 교체 방법

1. 아래 표의 **파일명 그대로** 해당 폴더에 넣으면 코드 수정 없이 바로 적용됩니다.
2. 파일명을 바꾸고 싶다면 `js/config.js` → `assets` 의 경로만 수정합니다.
3. 파일이 없으면 회색 플레이스홀더가 표시되고, 개발 모드에서는 그 자리에 교체할 파일명이 보입니다.
4. 이미지는 **레이어 상자와 같은 비율**로 내보내세요. 비율이 다르면 상자를 채우면서 가장자리가 잘립니다(`--media-fit: cover`).
5. 이미지 자체를 CSS 필터 등으로 변형하지 않습니다. (Scene 02 의 블러는 전환 효과로만 사용)

### 적용된 리소스 (엘리베이터 내부)

| 파일 | 원본 크기 | 사용 위치 | 적용 방식 |
| --- | --- | --- | --- |
| `assets/images/elevator/interior.webp` | 1344×756 (16:9) | Scene 04 · L01 | 장면 전체. 벽 · 천장 · 바닥 · 문틀 · 버튼 패널 · 층수 버튼이 모두 그려진 사진. 문 자리는 초록색(크로마키)으로 비어 있음 |
| `assets/images/elevator/door.webp` | 608×1621 | Scene 04 · L03 · L04 | 문 한 짝 이미지. 같은 파일을 왼쪽 · 오른쪽 문에 사용. 문 한 짝 칸(원본 144.5×478px)보다 세로로 긴 비율이라 높이에 맞추고 좌우 바깥 여백만 약간 잘림(늘이거나 줄이지 않음) |
| `assets/images/elevator/button-active.webp` | 1024×1024, 배경 투명 | Scene 04 · L07 | 선택한 층 버튼 위에만 표시. 이미지 속 버튼 원(275~748px)을 사진 속 버튼 원(지름 25px)에 맞춰 겹침 |
| `assets/images/elevator/button-default.webp` | 1024×1024, 배경 투명 | 사용 안 함(보관) | 숫자 없는 버튼이라 겹치면 사진 속 층 숫자가 가려짐 → 기본 상태는 사진 그대로 둠 (`config.js` 에서 `null`) |

### 아직 필요한 리소스

| 파일 | 장면 · 레이어 | 영역 | 권장 크기 (내부 사진 1344×756 기준 → 1920×1080 환산) | 비고 |
| --- | --- | --- | --- | --- |
| `assets/videos/intro.mp4` | Scene 01 · L01 | 장면 전체 | 16:9 (예: 1920×1080) | H.264, 무음, 처음과 끝이 자연스럽게 이어지는 반복 영상 |
| `assets/images/intro-poster.webp` | Scene 01 · L01 | 장면 전체 | 16:9 | 영상 로딩 전 · 실패 시 표시 (영상 첫 프레임 권장) |
| `assets/images/elevator/exterior.webp` | Scene 03 · L01 | 장면 전체 | 16:9 | 엘리베이터 외관과 주변 공간 포함 |
| `assets/images/elevator/door-behind.webp` | Scene 04 · L02 | 문 영역 | 289×478 (413×683) | 문이 열릴 때 보이는 기본 이미지. 없으면 회색 플레이스홀더 |
| `assets/images/previews/projectNN.webp` | Scene 04 · L02 | 문 영역 | 289×478 (413×683) | 선택. `projects.js` 의 `preview` 에 경로 지정 시 해당 층의 문 뒤에 표시 |

> 비율이 16:9 가 아닌 리소스가 오면 `config.js` → `stage` 의 `width` · `height` 를 그 원본 비율로 바꾸세요.

### 레이어 구성

```
Scene 01 인트로            Scene 03 외부               Scene 04 내부
├─ L01 인트로 영상          ├─ L01 외부 배경            ├─ L01 내부 전체 배경
├─ L02 오브젝트 (빈 자리)    ├─ L02 오브젝트 (빈 자리)    ├─ 문 영역 (overflow: hidden)
├─ L03 움직이는 요소 (빈 자리)├─ L03 움직이는 요소 (빈 자리)│  ├─ L02 문 뒤 공간
├─ L04 클릭 영역 (화면 전체)  ├─ L04 엘리베이터 클릭 영역  │  ├─ L03 왼쪽 문 (door.webp)
└─ L05 화면 전환 효과        └─ L05 전환 오버레이        │  └─ L04 오른쪽 문 (door.webp)
                                                      ├─ L05 버튼 패널 (사진에 포함 · 분석 영역만)
                                                      ├─ L06 층수 버튼 클릭 영역 (사진 속 버튼 위 투명 원형 button)
                                                      ├─ L07 버튼 활성화 효과 (button-active · 클릭 통과)
                                                      └─ L08 화면 전환 효과
```

- 모든 레이어는 같은 장면 상자(`.stage`) 기준 `position: absolute` 로 배치됩니다.
- '빈 자리' 레이어는 나중에 이미지 · 애니메이션 요소를 넣을 자리입니다. (클릭을 막지 않음)

---

## 좌표 · 클릭 영역 수정 방법 (`js/config.js`)

- 모든 좌표는 **% 단위** `{ x, y, w, h }` = 왼쪽, 위, 너비, 높이 입니다.
- 장면 상자가 화면에 맞춰 확대 · 축소되므로, 브라우저 크기가 바뀌어도 이미지와 클릭 영역이 어긋나지 않습니다.
- HTML 은 고치지 않고 **값만 바꾼 뒤 새로고침**하면 됩니다.

| 항목 | 위치 | 기준 상자 |
| --- | --- | --- |
| 엘리베이터 외부 클릭 영역 | `layout.exterior.hotspot` | 장면 전체 |
| 중앙 문 영역 | `layout.interior.door` | 장면 전체 |
| 문 뒤 공간 · 왼쪽 문 · 오른쪽 문 | `layout.interior.behindDoor` / `doorLeft` / `doorRight` | **문 영역** |
| 버튼 패널 (분석 영역) | `layout.interior.panel` | 장면 전체 |
| 층수 버튼 하나하나 | `floorButtons.rects` 예) `7: { x: 68.434, y: 57.329, w: 1.86, h: 3.307 }` | 장면 전체 |
| 활성 버튼 이미지 속 원 위치 | `floorButtons.imageCircle` | 버튼 이미지 |

**원본 사진의 픽셀 값을 %로 바꾸기** — `x% = px ÷ 1344 × 100`, `y% = px ÷ 756 × 100` (interior.webp 원본 기준)
예) 7층 버튼: 왼쪽 위 (919.75, 433.41) · 지름 25px → `{ x: 68.434, y: 57.329, w: 1.86, h: 3.307 }`

### interior.webp 분석 결과 (원본 1344×756 px)

| 요소 | 원본 위치 · 크기 (px) | config 값 (%) |
| --- | --- | --- |
| 문 영역 (초록 영역 528~815 × 219~695 + 가장자리 0.5px) | x 527.5 · y 218.5 · 289×478 | `{ x: 39.249, y: 28.902, w: 21.503, h: 63.228 }` |
| 버튼 패널 (금색 판) | x 905 · y 176 · 87×469 | `{ x: 67.336, y: 23.28, w: 6.473, h: 62.037 }` |
| 층수 버튼 지름 | 25 | `w: 1.86, h: 3.307` |
| 왼쪽 열 (홀수 층) 중심 x | 932.25 | `x: 68.434` |
| 오른쪽 열 (짝수 층) 중심 x | 966.75 | `x: 71.001` |
| 줄 간격 | 30.28 (1·2층 중심 y 536.75 → 17·18층 294.51) | `y: 69.345` (1·2층) → `37.303` (17·18층) |
| 문 열림 · 닫힘 버튼 (연결 기능 없음) | 중심 y 577.5 | 클릭 영역 만들지 않음 |

- 사진 속 버튼은 **1~18층(18개)** 입니다. `projects.js` 에 있는 층만 클릭 버튼이 만들어지고, 나머지(현재 18층)는 개발 모드에 경고로 표시됩니다.
- 클릭 영역은 사진 속 버튼과 같은 **원형**입니다(`border-radius: 50%`, 원 바깥 모서리는 클릭되지 않음).
- 버튼 위치는 원본 사진을 픽셀 단위로 분석한 뒤, 확대한 사진 위에 원을 겹쳐 18개 모두 일치하는 것을 확인했습니다.

**실제 이미지 위에서 맞추는 순서**
1. 리소스를 넣고 개발 모드(`debug: true`)로 엽니다.
2. 흰 점선(이미지 레이어) · 노란 점선(사진에서 분석한 문 · 패널 영역) · 하늘색 원(층수 버튼) · 흰 실선(클릭 영역)이 그림과 맞는지 봅니다.
3. 테스트 패널의 '원본 해상도'에서 기준 이미지 원본 크기 · 실제 표시 크기 · 비율 일치 여부를 확인합니다.
4. 클릭 영역에 마우스를 올리면 현재 좌표(%)와 원본 이미지 기준 px, 연결 예정 경로가 표시됩니다.
5. `config.js` 의 값을 조정하고 새로고침합니다.

기준 해상도와 화면 맞춤 방식은 `stage` 에서 바꿉니다.
`fit: 'contain'` (장면 전체가 보이고 남는 공간은 중립 배경) / `fit: 'cover'` (화면을 가득 채우고 넘치는 부분은 잘림)

---

## 애니메이션 설정 (`js/config.js` → `motion`)

| 그룹 | 값 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `entrance` | `duration` | 1000 | Scene 02 전체 시간 (ms) |
| | `scale` | 2.5 | 확대 배율 (1배 → 2.5배) |
| | `blur` | 12 | 블러 (0px → 12px) |
| | `originX`, `originY` | 50, 50 | 확대 중심 (%) |
| | `easing`, `fadeEasing` | | 확대 · 블러 / 페이드 가속도 |
| `board` | `duration`, `easing` | 600 | Scene 03 → 04 임시 페이드 |
| `door` | `duration` | 1200 | 문 열림 시간 (ms) |
| | `travel` | 100 | 문 이동 거리 (문 한 짝 너비 대비 %) |
| | `delay` | 300 | 층 선택 표시 후 문이 움직이기 시작할 때까지 |
| | `easing` | | 문 가속도 |
| `fade` | `duration`, `easing` | 600 | 공통 페이드 |
| `fallbackMargin` | | 300 | `transitionend` 가 오지 않을 때 추가로 기다리는 시간 |
| `reduced` | 그룹별 덮어쓰기 | | OS '동작 줄이기' 설정 시 사용 (확대 · 블러 없이 짧은 페이드, 문은 즉시) |

- 숫자 값은 CSS 변수로 자동 전달됩니다. 예) `door.duration` → `--door-duration: 1200ms`, `entrance.originX` → `--entrance-origin-x: 50%`
- 애니메이션이 끝나는 시점은 `transitionend` 이벤트로 판단하고, 이벤트가 오지 않으면 `duration + fallbackMargin` 후 자동으로 다음 단계로 넘어갑니다.

---

## 17개 프로젝트 연결 (`js/projects.js`)

```js
{ floor: 1, id: 'project01', name: 'Project 01', path: './projects/project01/index.html', preview: null, confirmed: false },
```

| 필드 | 설명 |
| --- | --- |
| `floor` | 층 번호 (1~17, 중복 금지) |
| `id` | 프로젝트 폴더 이름과 맞추는 것을 권장 |
| `name` | 프로젝트 이름 (스크린리더 · 개발 모드 표시용) |
| `path` | 메인 `index.html` 기준 **상대 경로**, 반드시 각 프로젝트의 `index.html` |
| `preview` | 문 뒤에 보여줄 층별 미리보기 이미지 (선택, 없으면 `null`) |
| `confirmed` | 실제 폴더가 확인된 경로면 `true` |

- **현재 17개 경로는 모두 임시값**입니다(`confirmed: false`). 저장소에 아직 `projects/` 폴더가 없어, 목표 구조(`projects/projectNN/index.html`)를 기준으로 작성했습니다.
- 실제 폴더가 정해지면 `path` 와 `name` 을 바꾸고 `confirmed: true` 로 표시합니다.
- 절대 경로(`/…`), 개인 PC 경로(`C:\…`, `file://…`)는 쓰지 않습니다. 잘못된 경로는 콘솔 경고와 개발 모드 패널에 표시됩니다.
- 페이지 이동은 문 열림 애니메이션이 끝난 뒤 `window.location.assign(path)` 로 현재 탭에서 일어납니다. (iframe 미사용)

### 개별 웹사이트에 넣을 '메인으로 돌아가기' 링크

개별 웹사이트 담당자가 자기 `index.html` 에 넣습니다. 폴더 깊이에 따라 경로가 달라집니다.

```html
<!-- projects/project01/index.html 처럼 두 단계 아래에 있을 때 -->
<a href="../../index.html?scene=interior">메인으로 돌아가기</a>

<!-- project01/index.html 처럼 최상위 폴더 바로 아래에 있을 때 -->
<a href="../index.html?scene=interior">메인으로 돌아가기</a>
```

`?scene=interior` 가 붙으면 메인은 인트로를 건너뛰고 엘리베이터 내부로 진입하며 선택 층 · 문 위치 · 애니메이션 · 클릭 잠금 · 전환 효과를 모두 초기화합니다.
브라우저 뒤로 가기로 돌아와도 같은 상태로 복귀합니다. (이동 직전에 메인 주소를 `?scene=interior` 로 바꿔 둠)

---

## 개발 모드

`js/config.js` 의 `debug: true` 일 때 켜집니다. 주소 뒤 `?debug=1` / `?debug=0` 으로 임시 전환할 수 있습니다.

**켜졌을 때**
- 이미지 레이어 점선 테두리 + 레이어 이름 · 파일명 라벨
- 리소스가 없는 레이어 가운데에 교체할 파일명
- 클릭 영역 실선 테두리 + 좌표 · 크기
- 1~17층 버튼 번호
- 화면 왼쪽 아래 테스트 패널
  - 현재 장면 · 상태(전환 중 / 클릭 잠금 등) · 선택된 층 · 연결 예정 경로 · 문 열림 종료 방식
  - 현재 장면의 레이어 목록과 리소스 상태, 전체 경로
  - 인트로 / 외부 / 내부로 바로 이동, 현재 장면 초기화, 라벨 켜기/끄기, 동작 줄이기 강제 전환
- `debugOptions.holdNavigation: true` 이면 문이 열린 뒤 바로 이동하지 않고 **이동 예정 경로**를 보여 줍니다.
  ('이 경로로 이동' / '문 닫고 다시 선택' 버튼 제공)

**꺼졌을 때** — 테두리 · 라벨 · 패널이 모두 사라지고 클릭 영역은 투명해지며, 층을 고르면 정상적으로 이동합니다.
개발 모드 화면 요소는 JS 가 `debug` 일 때만 만들고, 스타일은 `html.is-debug` 아래에만 있으므로 최종 화면에 섞이지 않습니다.

---

## 공통 API (`js/common.js`, `js/main.js`)

모든 스크립트는 전역 객체 `YEPP` 를 통해 협업합니다.

### 장면 이동 — `YEPP.app`

| 함수 | 설명 |
| --- | --- |
| `YEPP.app.goTo(id, { transition })` | 장면 이동. `id`: `'intro'` `'exterior'` `'interior'`, `transition`: 등록된 전환 이름. 전환 중 · 이동 중 · 같은 장면이면 무시 |
| `YEPP.app.jump(id)` | 전환 없이 즉시 이동 + 전체 상태 초기화 (복귀 · 뒤로 가기 · 개발 모드) |
| `YEPP.app.lock()` / `unlock()` / `isLocked()` | 클릭 잠금 |
| `YEPP.app.navigateTo(project)` | 프로젝트 페이지 이동 (중복 이동 방지, 개발 모드 보류 처리) |
| `YEPP.app.scene` | 현재 장면 id |

### 장면 · 전환 등록

```js
// 장면 컨트롤러 (모든 메서드 선택)
YEPP.registerScene('interior', {
  init(sceneEl) {},      // 최초 1회
  prepare() {},          // 이 장면으로 전환이 시작되기 직전
  enter({ via }) {},     // 장면이 활성화된 직후 ('transition' | 'boot' | 'jump' | 'restore')
  leave() {},            // 다른 장면으로 넘어갈 때
  reset() {},            // 강제 초기화
});

// 전환 효과: 끝나면 resolve, 원래 상태로 되돌리는 cleanup 함수를 반환
YEPP.registerTransition('board', async ({ fromEl, toEl }) => {
  // 예) 탑승 애니메이션 영상을 L05 전환 레이어에서 재생하고 끝날 때까지 기다리기
  return () => { /* 클래스 제거 등 — 이전 장면이 숨겨진 뒤 전환 효과 없이 실행됨 */ };
});
```

등록된 전환: `cut`, `fade` (main.js) · `entrance`, `board` (intro.js)
→ 전환 전용 영상 · 이미지가 준비되면 **`intro.js` 의 해당 전환 함수만** 교체하면 됩니다.

### 유틸리티 — `YEPP.utils`

| 함수 | 설명 |
| --- | --- |
| `applyRect(el, {x,y,w,h})` | 요소에 % 좌표 적용 |
| `bindMedia(el, src, { poster })` | `.media` 안 `<img>`/`<video>` 에 리소스 연결, 없으면 플레이스홀더 |
| `probeImage(src)` | 이미지 존재 여부 확인 (Promise&lt;boolean&gt;) |
| `waitForTransition(el, { property, duration })` | `transitionend` 대기 + 대체 타이머 |
| `withoutTransition(el, fn)` | 전환 효과 없이 즉시 상태 변경 |
| `wait(ms)`, `nextFrame()`, `reflow(el)` | 타이밍 보조 |
| `announce(text)` | 스크린리더 안내 |
| `isRelativePath(path)` | 상대 경로 검사 |

`YEPP.motion('door')` — 동작 줄이기 설정을 반영한 애니메이션 값

### 공통 이벤트 — `YEPP.events.on(name, handler)` / `emit(name, detail)`

| 이벤트 | 시점 | detail |
| --- | --- | --- |
| `scenechange` | 장면이 바뀜 | `from`, `to`, `via` |
| `transitionstart` / `transitioncomplete` | 장면 전환 시작 / 끝 | `name`, `from`, `to` |
| `lockchange` | 클릭 잠금 변경 | `locked` |
| `floorselect` | 층 선택 | `floor`, `project` |
| `dooropen` / `doorsopened` | 문 열림 시작 / 완료 | `floor`, `project`, `endedBy` |
| `navigate` | 페이지 이동 요청 | `project`, `held` |
| `reset` | 강제 초기화 | `scene`, `via` |
| `mediastate` | 리소스 로딩 결과 | `el`, `state`, `src` |
| `motionchange` | 동작 줄이기 설정 변경 | `reduced` |

---

## 접근성

- 숨겨진 장면은 `inert` + `visibility: hidden` 으로 클릭 · 키보드 포커스를 받지 않습니다.
- 모든 클릭 영역은 `<button>` 이라 Tab / Enter / Space 로 조작할 수 있고, 키보드 사용 시에만 포커스 링이 보입니다.
- OS 의 '동작 줄이기(prefers-reduced-motion)' 설정 시 확대 · 블러 없이 짧은 페이드로 전환하고 문은 즉시 열립니다.

## Git 작업 규칙

- `main` 에서 직접 작업하지 않습니다. 각자 개인 브랜치에서 작업 후 Pull Request 로 병합합니다.
- 다른 사람의 개인 브랜치 · 개별 프로젝트 폴더 · 서브모듈을 수정하거나 삭제하지 않습니다.
- 강제 push 나 기존 기록을 바꾸는 명령(`push --force`, `rebase` 로 공유 기록 변경 등)을 쓰지 않습니다.
- `.DS_Store` 같은 시스템 파일은 커밋하지 않습니다.
- 공통 파일(C 담당)은 수정 전에 협의합니다.

## 아직 확정되지 않은 사항

- 17개 개별 웹사이트의 실제 폴더명 · 경로 (`projects/projectNN/` 목표 구조 vs 기존 허브의 `site-a/` 방식)
- 인트로 영상 · 외부 사진 · 문 뒤 이미지 (내부 사진 · 문 · 버튼 이미지는 적용 완료)
- 층 수: 내부 사진의 버튼은 18개, `projects.js` 는 17개, 이후 규칙 문서는 16개 → 확정 필요
- 선택한 버튼의 활성 이미지에는 숫자가 없어, 선택 순간 사진 속 층 숫자가 가려짐 → 숫자가 있는 활성 이미지 또는 빛나는 테두리만 있는 이미지가 필요한지 결정
- 문 열림 연출: 지금은 문 이미지 두 짝을 코드로 좌우로 밀어 엶. 이후 규칙 문서(문을 코드로 움직이지 않고 문 쪽 확대 → 전환 영상 → 영상 종료 후 이동)로 바꿀지 결정. 전환 영상이 오면 적용 가능
- 내부 사진 · 문 이미지 오른쪽 아래에 생성 도구 워터마크(✦)가 보임 → 최종 리소스에서 제거 필요 (코드로 가리지 않음)
- Scene 02 · 탑승 전환을 전용 영상 · 이미지로 바꿀지 여부
- 담당자 A · B · C 실명
- 이 문서 상단의 서비스 개수(15개)와 기획서의 층 수(17개) 차이
- `hi-folde` 서브모듈의 용도 (브랜치 테스트용으로 보이며, 이번 작업에서는 건드리지 않음)
