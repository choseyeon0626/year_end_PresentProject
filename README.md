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
│   │   ├── elevator/       exterior · interior · door-* · panel · button-*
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

### 필요한 리소스 목록 (기준 1920×1080, 현재 임시 좌표 기준)

| 파일 | 장면 · 레이어 | 영역 | 권장 크기 1x (2x) | 비고 |
| --- | --- | --- | --- | --- |
| `assets/videos/intro.mp4` | Scene 01 · L01 | 장면 전체 | 1920×1080 | H.264, 무음, 처음과 끝이 자연스럽게 이어지는 반복 영상 |
| `assets/images/intro-poster.webp` | Scene 01 · L01 | 장면 전체 | 1920×1080 | 영상 로딩 전 · 실패 시 표시 (영상 첫 프레임 권장) |
| `assets/images/elevator/exterior.webp` | Scene 03 · L01 | 장면 전체 | 1920×1080 | 엘리베이터 외관과 주변 공간 포함 |
| `assets/images/elevator/interior.webp` | Scene 04 · L01 | 장면 전체 | 1920×1080 | 벽 · 천장 · 바닥 · 문틀 포함. 문 영역은 문 이미지가 덮음 |
| `assets/images/elevator/door-behind.webp` | Scene 04 · L02 | 문 영역 | 346×626 (692×1253) | 문이 열릴 때 보이는 기본 전환 이미지 **(목표 구조 목록에 새로 추가한 파일)** |
| `assets/images/elevator/door-left.webp` | Scene 04 · L03 | 문 영역 왼쪽 절반 | 173×626 (346×1253) | |
| `assets/images/elevator/door-right.webp` | Scene 04 · L04 | 문 영역 오른쪽 절반 | 173×626 (346×1253) | |
| `assets/images/elevator/panel.webp` | Scene 04 · L05 | 버튼 패널 | 115×518 (230×1037) | |
| `assets/images/elevator/button-default.webp` | Scene 04 · L07 | 버튼 1개 | 약 39×41 (78×83) | 선택. 패널 이미지에 버튼이 그려져 있다면 `null` |
| `assets/images/elevator/button-active.webp` | Scene 04 · L07 | 버튼 1개 | 약 39×41 (78×83) | 선택된 층에만 표시 |
| `assets/images/previews/projectNN.webp` | Scene 04 · L02 | 문 영역 | 346×626 (692×1253) | 선택. `projects.js` 의 `preview` 에 경로 지정 시 해당 층의 문 뒤에 표시 |

> 크기는 `config.js` 의 임시 좌표로 계산한 값입니다. 좌표가 바뀌면 `너비 = 1920 × w%`, `높이 = 1080 × h%` 로 다시 계산하세요.
> (문 영역 안쪽 레이어는 문 영역 크기 기준)

### 레이어 구성

```
Scene 01 인트로            Scene 03 외부               Scene 04 내부
├─ L01 인트로 영상          ├─ L01 외부 배경            ├─ L01 내부 전체 배경
├─ L02 오브젝트 (빈 자리)    ├─ L02 오브젝트 (빈 자리)    ├─ 문 영역 (overflow: hidden)
├─ L03 움직이는 요소 (빈 자리)├─ L03 움직이는 요소 (빈 자리)│  ├─ L02 문 뒤 공간
├─ L04 클릭 영역 (화면 전체)  ├─ L04 엘리베이터 클릭 영역  │  ├─ L03 왼쪽 문
└─ L05 화면 전환 효과        └─ L05 전환 오버레이        │  └─ L04 오른쪽 문
                                                      ├─ L05 버튼 패널
                                                      ├─ L06 층수 버튼 클릭 영역 (투명 button 17개)
                                                      ├─ L07 버튼 활성화 효과 (클릭 통과)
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
| 버튼 패널 이미지 | `layout.interior.panel` | 장면 전체 |
| 층수 버튼이 놓이는 영역 | `layout.interior.floorArea` (`null` 이면 패널과 동일) | 장면 전체 |
| 층수 버튼 배열 | `floorButtons` (`columns`, `order`, `padding`, `gap`) | 버튼 영역 |
| 특정 층 버튼만 따로 | `floorButtons.overrides` 예) `17: { x: 12, y: 4, w: 34, h: 8 }` | 버튼 영역 |

**디자인 시안의 픽셀 값을 %로 바꾸기** — `x% = px ÷ 1920 × 100`, `y% = px ÷ 1080 × 100`
예) 시안에서 문이 (787, 292) 위치에 346×626 크기라면 → `{ x: 41, y: 27, w: 18, h: 58 }`

**실제 이미지 위에서 맞추는 순서**
1. 리소스를 넣고 개발 모드(`debug: true`)로 엽니다.
2. 점선(이미지 레이어)과 실선(클릭 영역) 테두리가 그림과 맞는지 봅니다.
3. 클릭 영역에 마우스를 올리면 테스트 패널에 현재 좌표가 표시됩니다.
4. `config.js` 의 값을 조정하고 새로고침합니다.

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
- 실제 이미지 · 영상 리소스와 그에 맞춘 좌표 · 크기, 기준 해상도와 화면 맞춤 방식(contain / cover)
- 층수 버튼 배열(열 수 · 순서)과 버튼 이미지 사용 여부
- Scene 02 · 탑승 전환을 전용 영상 · 이미지로 바꿀지 여부
- 담당자 A · B · C 실명
- 이 문서 상단의 서비스 개수(15개)와 기획서의 층 수(17개) 차이
- `hi-folde` 서브모듈의 용도 (브랜치 테스트용으로 보이며, 이번 작업에서는 건드리지 않음)
