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
- 개발 모드(레이어 테두리 · 좌표 · 테스트 패널)는 **현재 꺼져 있어** 사이트에 개발 정보가 보이지 않습니다. 켜는 방법은 아래 '개발 모드' 참고
- 인트로를 건너뛰고 엘리베이터 내부로 바로 진입: `index.html?scene=interior`

### 배포 (GitHub Pages)

- 주소: https://choseyeon0626.github.io/year_end_PresentProject/ (`main` 에 병합되면 자동 배포)
- **배포 전에 `index.html` 의 버전 값(`?v=…`)을 새 값으로 바꿉니다.** CSS 4곳 · JS 6곳, 모두 같은 값으로 (예: `?v=20261216` → `?v=20261217`, 찾아 바꾸기로 한 번에)
  - GitHub Pages 는 파일을 브라우저에 10분 동안 저장(캐시)합니다. 값을 그대로 두면 배포 직후 새 `index.html` 과 예전 JS · CSS 가 섞여 **화면이 회색으로 멈출 수 있습니다.**
  - 이미지 · 영상 주소에는 `js/config.js?v=…` 의 값이 자동으로 붙습니다(`common.js` → `utils.versioned`). 같은 이름으로 사진을 바꿔도 예전 사진이 보이지 않습니다.
- 그래도 예전 화면이 보이면 **Cmd + Shift + R**(Windows: Ctrl + Shift + R)로 강력 새로고침하거나 10분 뒤 다시 엽니다.

### 사용자 흐름

```
Scene 01  히어로 — 어두운 호텔 → 호텔 위에 로고 '빰!' → 호텔 + 로고가 함께 흐려지며 사라지고 뒤에서 영상 재생 (약 5초)
          → 인트로 영상 반복 재생
   │  화면 클릭 (Enter / Space 도 가능 · 히어로 도중에 눌러도 바로 진입)
Scene 02  공간 진입 — 인트로가 중앙 기준으로 확대 + 블러 + 페이드, 아래에서 내부가 드러남
   │
Scene 04  엘리베이터 내부   (Scene 03 엘리베이터 외부는 흐름에서 제외)
   │  1~16층 중 하나 선택
Scene 05  선택 표시 → 다른 버튼 잠금 → 좌우 문 열림
   │  문이 다 열리기 직전부터 카메라가 문 중심으로 전진 → 빨려 들어가듯 확대 + 블러 + 페이드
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
│   │   ├── intro/          hero-hotel · hero-logo (히어로 · 첫 화면)
│   │   ├── elevator/       interior · door · button-active · button-default(보관) · door-behind
│   │   └── previews/       층별 문 뒤 미리보기 (선택)
│   └── icons/
├── css/
│   ├── common.css          초기화 · 레이어 공통 · 플레이스홀더 · 접근성 (C)
│   ├── main.css            장면 배치 · 표시/숨김 · 공통 전환 · 개발 모드 (C)
│   ├── intro.css           Scene 01 · 02 (A)
│   └── elevator.css        Scene 04 · 05 (B)
├── js/
│   ├── config.js           해상도 · 리소스 경로 · 좌표 · 애니메이션 · 개발 모드 (C)
│   ├── projects.js         1~16층 연결 정보 — 팀 구글 시트 기준 (C)
│   ├── common.js           공통 유틸리티 · 이벤트 · 등록 API (C)
│   ├── intro.js            Scene 01 · 02 (A)
│   ├── elevator.js         Scene 04 · 05 (B)
│   └── main.js             장면 상태 관리 · 이동 · 복귀 · 개발 모드 패널 (C)
└── (개별 웹사이트)          저장소 밖에 각자 배포 — 아래 '16개 층 연결' 참고
```

> 루트의 `style.css` 는 이전 카드형 허브에서 쓰던 파일로, 현재 `index.html` 에서는 사용하지 않습니다. (삭제하지 않고 남겨 둠)

### 담당 영역

| 담당 | 범위 | 파일 | 클래스 접두사 |
| --- | --- | --- | --- |
| A | 인트로 · 공간 진입 | `css/intro.css`, `js/intro.js`, 인트로 영상 | `intro-` `entrance-` |
| B | 엘리베이터 내부 · 층 선택 · 문 열림 · 문 안으로 진입 | `css/elevator.css`, `js/elevator.js`, 내부 · 문 · 패널 · 버튼 이미지 | `elevator-` `door-` `floor-` `dive-` |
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

### 적용된 리소스

| 파일 | 원본 크기 | 사용 위치 | 적용 방식 |
| --- | --- | --- | --- |
| `assets/videos/intro.mp4` | 1920×1080 (16:9) · 19.7초 · H.264 60fps · 10Mbps · 25MB | Scene 01 · L01 | 장면 전체에 반복 재생. 눈 내리는 호텔 외관 → 크리스마스 레스토랑 → 흰 빛 → 금색 별이 날아드는 호텔로 돌아와 처음부터 다시 재생. 히어로가 흐려지기 시작할 때 0초부터 재생됨. 원본 `edited_gentle_4k_loop`(3840×2160 · 166MB)은 GitHub 파일 한도(100MB)를 넘고 웹에서 너무 무거워, 화질 차이가 눈에 띄지 않는 선에서 1920×1080 으로 줄임. 영상에 소리(AAC)가 있지만 브라우저 자동 재생 규칙 때문에 음소거로 재생 |
| `assets/images/intro/hero-hotel.webp` | 1920×1080 | Scene 01 · L02-1 | 히어로 배경. 어둡게 처리된 호텔 야경 (영상 속 호텔과 같은 건물). 로고와 함께 흐려지며 사라지고 뒤의 영상이 드러남 |
| `assets/images/intro/hero-logo.png` | 1774×887, 배경 투명 | Scene 01 · L02-2 | 히어로 로고. 금색 'Year end Present Project'. 호텔 위 `layout.intro.heroLogo` 자리에 '빰!' 하고 나타남 (아래 '히어로' 참고). ※ 지금 파일(`Metallic Gold Cursive Project Logo.png`)은 팀 완성 화면 속 로고보다 색이 연한 금색 — 같은 색의 투명 로고가 오면 같은 이름으로 교체 |
| `assets/images/elevator/interior.webp` | 2816×1584 (16:9) · 413KB | Scene 04 · L01 | 장면 전체. 벽 · 천장 · 바닥 · 문틀 · 버튼 패널 · **1~16층 버튼**이 모두 그려진 사진. 문 자리는 초록색(크로마키)으로 비어 있음. 원본 `엘베_16층.png`(2816×1584 · 5.8MB)를 크기 그대로 WebP(품질 0.9)로 변환 — 원본과 평균 차이 255단계 중 약 1.4 |
| `assets/images/elevator/door.webp` | 608×1621 | Scene 04 · L03 · L04 | 문 한 짝 이미지. 같은 파일을 왼쪽 · 오른쪽 문에 사용. 문 한 짝 칸(내부 사진 원본 302×998px)보다 세로로 긴 비율이라 높이에 맞추고 좌우 바깥 여백만 약간 잘림(늘이거나 줄이지 않음) |
| `assets/images/elevator/button-active.webp` | 1024×1024, 배경 투명 | Scene 04 · L07 | 선택한 층 버튼 위에만 표시. 이미지 속 버튼 원(275~748px)을 사진 속 버튼 원(지름 53px)에 맞춰 겹침 |
| `assets/images/elevator/button-default.webp` | 1024×1024, 배경 투명 | 사용 안 함(보관) | 숫자 없는 버튼이라 겹치면 사진 속 층 숫자가 가려짐 → 기본 상태는 사진 그대로 둠 (`config.js` 에서 `null`) |

### 아직 필요한 리소스

| 파일 | 장면 · 레이어 | 영역 | 권장 크기 (내부 사진 2816×1584 기준 → 1920×1080 환산) | 비고 |
| --- | --- | --- | --- | --- |
| `assets/images/intro-poster.webp` | Scene 01 · L01 | 장면 전체 | 16:9 | 선택. 영상 로딩 전 · 실패 시 표시 (영상 첫 프레임 권장). 없어도 영상은 재생됨 |
| `assets/images/elevator/door-behind.webp` | Scene 04 · L02 | 문 영역 | 604×998 (412×680) | 문이 열릴 때 보이는 기본 이미지. 층에 `heroColor` 가 있으면 쓰지 않음. 둘 다 없으면 회색 플레이스홀더 |
| `assets/images/previews/projectNN.webp` | Scene 04 · L02 | 문 영역 | 604×998 (412×680) | 선택. `projects.js` 의 `preview` 에 경로 지정 시 해당 층의 문 뒤에 표시 |

> 비율이 16:9 가 아닌 리소스가 오면 `config.js` → `stage` 의 `width` · `height` 를 그 원본 비율로 바꾸세요.

### 레이어 구성

```
Scene 01 인트로              Scene 04 내부 (장면 전체가 '문 안으로 진입' 때 확대됨)
├─ L01 인트로 영상            ├─ L01 내부 전체 배경
├─ L02 히어로 (첫 화면)        ├─ 문 영역 (overflow: hidden)
│  ├─ L02-1 호텔 (배경)       │
│  └─ L02-2 로고 (투명)       │
├─ L03 움직이는 요소 (빈 자리) │  ├─ L02 문 뒤 공간
├─ L04 클릭 영역 (화면 전체)    │  ├─ L03 왼쪽 문 (door.webp)
└─ L05 화면 전환 효과          │  └─ L04 오른쪽 문 (door.webp)
                              ├─ L05 버튼 패널 (사진에 포함 · 분석 영역만)
                              ├─ L05-1 쓰지 않는 버튼 가림 (현재 없음 · 기능만 남겨 둠)
                              ├─ L06 층수 버튼 클릭 영역 (사진 속 버튼 위 투명 원형 button)
                              ├─ L07 버튼 활성화 효과 (button-active · 클릭 통과)
                              └─ L08 화면 전환 효과
```

- 모든 레이어는 같은 장면 상자(`.stage`) 기준 `position: absolute` 로 배치됩니다.
- '빈 자리' 레이어는 나중에 이미지 · 애니메이션 요소를 넣을 자리입니다. (클릭을 막지 않음)

### 히어로 (Scene 01 첫 화면)

| 순서 | 화면 | 시간 (`motion.introHero`) |
| --- | --- | --- |
| ① | 어두운 호텔 (`hero-hotel.webp`) | `delay` 0.5초 |
| ② | 호텔 위에 투명 로고(`hero-logo.png`)가 1.28배 · 흐릿한 상태로 순식간에 나타나 1배로 '빰!' 착지 → 살짝 튕기고 멈춤 | `logoDuration` 0.7초 |
| ③ | 호텔 + 로고 화면이 머무름 (팀 완성 화면과 같은 구성) | `hold` 2초 |
| ④ | (선택 · 현재 사용 안 함) 로고만 먼저 흐려지며 걷힘 | `logoOutDuration` 0 → 건너뜀 |
| ⑤ | 영상이 0초(호텔 외관)부터 재생되고, 그 위의 호텔 + 로고가 함께 흐려지며 사라짐 | `duration` 1.8초 |

- 호텔 이미지는 1920×1080 이라 장면 상자를 그대로 꽉 채웁니다.
- 로고 자리(`layout.intro.heroLogo` = x 25.677 · y 20.093 · w 48.6 · h 43.2 %)는 팀이 보내 준 완성 화면(호텔 + 로고)에 투명 로고를 겹쳐 맞춘 값입니다. 로고 이미지를 0.526배(933×467px)로 줄여 왼쪽 위 (493, 217)px 에 두면 글자 · 별이 완성 화면의 로고와 정확히 겹칩니다. '빰!' 은 이 상자의 가운데를 기준으로 커졌다 작아집니다.
- 히어로가 가리는 동안 영상은 첫 프레임에 멈춰 있다가 ⑤에서 재생을 시작합니다. (`index.html` 의 영상에 `autoplay` 없음 — `intro.js` 가 재생 시점을 정함)
- 이미지가 뜨기 전에는 레터박스와 같은 중립 배경(`--letterbox-bg`)이 보여, 영상이 먼저 비치지 않습니다.
- 히어로 도중에 화면을 누르면 남은 단계를 멈추고 그 화면 그대로 엘리베이터로 진입합니다.
- 인트로로 다시 들어올 때마다(`jump('intro')`) 처음부터 다시 재생합니다. `?scene=interior` 로 돌아올 때는 나오지 않습니다.
- 순서 · 모양을 바꿀 때: 시간 · 배율 · 블러는 `config.js` → `motion.introHero`, 단계 진행은 `intro.js` 의 `playHero()`, 모양은 `intro.css` 의 `.intro-hero` · `@keyframes intro-hero-bam`

---

## 좌표 · 클릭 영역 수정 방법 (`js/config.js`)

- 모든 좌표는 **% 단위** `{ x, y, w, h }` = 왼쪽, 위, 너비, 높이 입니다.
- 장면 상자가 화면에 맞춰 확대 · 축소되므로, 브라우저 크기가 바뀌어도 이미지와 클릭 영역이 어긋나지 않습니다.
- HTML 은 고치지 않고 **값만 바꾼 뒤 새로고침**하면 됩니다.

| 항목 | 위치 | 기준 상자 |
| --- | --- | --- |
| 중앙 문 영역 | `layout.interior.door` | 장면 전체 |
| 문 뒤 공간 · 왼쪽 문 · 오른쪽 문 | `layout.interior.behindDoor` / `doorLeft` / `doorRight` | **문 영역** |
| 버튼 패널 (분석 영역) | `layout.interior.panel` | 장면 전체 |
| 층수 버튼 하나하나 | `floorButtons.rects` 예) `7: { x: 67.978, y: 55.713, w: 1.882, h: 3.346 }` | 장면 전체 |
| 활성 버튼 이미지 속 원 위치 | `floorButtons.imageCircle` | 버튼 이미지 |
| 쓰지 않는 버튼 가림 (덮는 영역 · 보여 줄 사진 위치) | `floorButtons.covers` (현재 `{}`) 예) `18: { rect, from }` | 장면 전체 |

**원본 사진의 픽셀 값을 %로 바꾸기** — `x% = px ÷ 2816 × 100`, `y% = px ÷ 1584 × 100` (interior.webp 원본 기준)
예) 7층 버튼: 중심 (1940.75, 909) · 지름 53px → 왼쪽 위 (1914.25, 882.5) → `{ x: 67.978, y: 55.713, w: 1.882, h: 3.346 }`

### interior.webp 분석 결과 (원본 2816×1584 px)

| 요소 | 원본 위치 · 크기 (px) | config 값 (%) |
| --- | --- | --- |
| 문 영역 (초록 영역 1096~1698 × 457~1453, 경계의 옅은 초록 포함 + 가장자리 0.5px) | x 1095.5 · y 456.5 · 604×998 | `{ x: 38.903, y: 28.819, w: 21.449, h: 63.005 }` |
| 버튼 패널 (금색 판, 위아래 곡선 장식 포함) | x 1885.5 · y 368.5 · 183×980 | `{ x: 66.957, y: 23.264, w: 6.499, h: 61.869 }` |
| 층수 버튼 지름 (바깥 테두리 원) | 53 | `w: 1.882, h: 3.346` |
| 왼쪽 열 (홀수 층) 중심 x | 약 1941 (1940.75~1941.25) | `x: 67.978~67.995` |
| 오른쪽 열 (짝수 층) 중심 x | 약 2016 (2015.25~2016.5) | `x: 70.623~70.668` |
| 줄 간격 | 약 72 (1·2층 중심 y 약 1124 → 15·16층 약 619) | `y: 69.287` (1층) → `37.437` (15층) |
| 문 열림 · 닫힘 버튼 (연결 기능 없음) | 중심 y 약 1212 | 클릭 영역 만들지 않음 |
| 확대(문 안으로 진입) 중심 = 문 영역 중심 | (1397.5, 955.5) | `x 49.627 · y 60.322` (자동 계산) |

- 16층 사진은 이전 18버튼 사진과 구도는 비슷하지만 다시 그려진 사진이라 전체가 조금씩 달라, 문 영역 · 패널 · 버튼을 모두 새로 측정했습니다. 문 영역 비율(문 한 짝 302×998)은 이전과 같아 문 이미지는 그대로 씁니다.
- 사진 속 버튼은 완전한 격자가 아니어서(±1px), 버튼마다 측정한 중심을 그대로 씁니다. (각 값 옆 주석에 원본 px 중심이 있음)
- 사진 속 버튼은 **1~16층(16개)** 이고, 사이트도 **1~16층**입니다. `projects.js` 에 있는 층만 클릭 버튼이 만들어집니다.
- **쓰지 않는 버튼 가림** (`floorButtons.covers`)은 지금 비어 있습니다. 이전 18버튼 사진에서 18층을 가리던 기능으로, 나중에 사진에 쓰지 않는 버튼이 생기면 다시 쓸 수 있게 남겨 두었습니다.
  - 버튼 바로 위의 빈 금색 판을 같은 사진에서 복사해 덮고(색을 칠하지 않음), 가장자리는 mask 로 주변 판과 섞습니다 (`css/elevator.css` `.floor-cover`).
  - 가린 층은 클릭 영역을 만들지 않습니다. (프로젝트와 가림 설정이 둘 다 있으면 개발 모드에 경고)
- 사진에 버튼은 있는데 프로젝트도 가림 설정도 없는 층은 개발 모드에 경고로 표시됩니다.
- 클릭 영역은 사진 속 버튼과 같은 **원형**입니다(`border-radius: 50%`, 원 바깥 모서리는 클릭되지 않음).
- 버튼 위치는 원본 사진을 픽셀 단위로 분석(버튼 테두리 원 맞추기)한 뒤, 확대한 사진 위에 원을 겹쳐 18개(1~16층 + 열림 · 닫힘) 모두 일치하는 것을 확인했습니다. 사이트에서도 16개 활성 이미지를 모두 켜서 사진 속 버튼 테두리와 겹치는 것을 확인했습니다.

**실제 이미지 위에서 맞추는 순서**
1. 리소스를 넣고 개발 모드를 켭니다. (`config.js` 의 `debug: true` — 확인이 끝나면 다시 `false`)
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
| `introHero` | `delay` | 500 | ① 첫 화면(어두운 호텔)만 보이는 시간 (ms) |
| | `logoDuration` | 700 | ② 로고 '빰!' 등장 시간 — 0.05초 만에 거의 다 보이고, 0.3초에 1배로 착지, 살짝 튕긴 뒤 멈춤 |
| | `logoScale` | 1.28 | 로고 등장 시작 배율 (1.28배 → 1배). 튕김 크기도 이 값에 비례 (약 1.02배) |
| | `logoBlur` | 10 | 로고 등장 시작 블러 (px → 0) |
| | `hold` | 2000 | ③ 호텔 + 로고 화면이 머무는 시간 (ms) |
| | `logoOutDuration`, `logoOutBlur` | 0, 12 | ④ 로고만 먼저 흐려지며 걷히는 시간 · 블러. 0 이면 건너뛰고 로고가 호텔과 함께 ⑤에서 흐려짐 |
| | `pause` | 0 | ④를 쓸 때, 로고가 걷힌 뒤 호텔만 보이는 시간 (ms) |
| | `duration`, `blur` | 1800, 16 | ⑤ 호텔 + 로고가 흐려지며 사라지고 영상이 드러나는 시간 · 블러 |
| | `waitLimit` | 4000 | 히어로 이미지가 이 시간 안에 안 뜨면 히어로 없이 영상부터 재생 |
| `entrance` | `duration` | 1000 | Scene 02 전체 시간 (ms) |
| | `scale` | 2.5 | 확대 배율 (1배 → 2.5배) |
| | `blur` | 12 | 블러 (0px → 12px) |
| | `originX`, `originY` | 50, 50 | 확대 중심 (%) |
| | `easing`, `fadeEasing` | | 확대 · 블러 / 페이드 가속도 |
| `door` | `duration` | 1200 | 문 열림 시간 (ms) |
| | `travel` | 100 | 문 이동 거리 (문 한 짝 너비 대비 %) |
| | `delay` | 300 | 층 선택 표시 후 문이 움직이기 시작할 때까지 |
| | `easing` | | 문 가속도 |
| `dive` | `duration` | 1600 | 문 안으로 빨려 들어가는 전진 시간 (ms) |
| | `overlap` | 500 | 문이 다 열리기 몇 ms 전부터 전진을 시작할지 (0 = 문이 다 열린 뒤) |
| | `scale` | `'auto'` | 최종 확대 배율. `'auto'` = 문 영역이 화면을 가득 채우는 배율(4.66) × `overshoot` |
| | `overshoot` | 1.35 | `'auto'` 일 때 문을 지나 안쪽까지 더 들어가는 정도 → 약 6.29배 |
| | `originX`, `originY` | `'auto'` | 확대 중심 (%). `'auto'` = 문 영역 중심(사진 분석값 x 50 · y 60.49) |
| | `blur` | 8 | 전진 후반 절반 동안 더해지는 블러 (px) |
| | `fadeDuration` | 450 | 마지막 몇 ms 동안 화면이 사라질지 |
| | `easing` | | 천천히 출발 → 점점 빨라짐 (빨려 들어가는 느낌) |
| `fade` | `duration`, `easing` | 600 | 공통 페이드 |
| `fallbackMargin` | | 300 | `transitionend` 가 오지 않을 때 추가로 기다리는 시간 |
| `reduced` | 그룹별 덮어쓰기 | | OS '동작 줄이기' 설정 시 사용 (확대 · 블러 없이 짧은 페이드, 문은 즉시, 진입은 확대 없이 300ms 페이드, 히어로 로고는 확대 · 블러 없이 페이드) |

- 숫자 값은 CSS 변수로 자동 전달됩니다. 예) `door.duration` → `--door-duration: 1200ms`, `entrance.originX` → `--entrance-origin-x: 50%`, `introHero.logoScale` → `--intro-hero-logo-scale: 1.28`
  - 단위는 `duration` · `delay`(ms), `blur`(px), `travel` · `originX` · `originY`(%) 에만 붙습니다. 그 밖의 값(`logoDuration`, `logoBlur` 등)은 숫자만 전달되어 CSS 에서 `calc(var(--…) * 1ms)` 처럼 단위를 곱해 씁니다.
- 애니메이션이 끝나는 시점은 `transitionend` 이벤트로 판단하고, 이벤트가 오지 않으면 `duration + fallbackMargin` 후 자동으로 다음 단계로 넘어갑니다.

---

## 16개 층 연결 (`js/projects.js`)

층별 링크는 **팀 구글 시트**(층 · Client · Designer · Link)를 기준으로 옮겨 적었습니다. (2026-12-15)
<https://docs.google.com/spreadsheets/d/e/2PACX-1vQdw-EeyeTwhwhw0GibbdAIFJKYVOkuB2gQYHQBxnGFGUKPiZFnJEm6ovISGXM59oyWvLjsfQ5gg4r_/pubhtml>

| 층 | Client | Designer | 링크 | 히어로 색 (`heroColor`) |
| --- | --- | --- | --- | --- |
| 1 | 곽연서 | 최예린 | <https://yrdiary.netlify.app/> | `#fff3f8` |
| 2 | 곽연서 | 최예린 | <https://tickle-6honemzh.manus.space/> | `#ffffff` |
| 3 | 박지우(여) | 최인서 | <https://candid-gaufre-4bc56c.netlify.app> | `#fbf7f0` |
| 4 | 최인서 | 문연경 | <https://bespoke-fenglisu-a29647.netlify.app> | `#0a0d11` |
| 5 | 진어진 | 곽연서 | <https://ys-08.github.io/2601_Yeonseo-Mzip/> | `#ffffff` |
| 6 | 국다인 | 이연경 | <https://claude.ai/artifact/P3AuutauiadA9qtDRY6E4S> | `#0d1123` |
| 7 | 윤수아 | 박지우(여) | <https://silver-gnome-5ecda3.netlify.app> | `#ffffff` |
| 8 | 조세연 | 조은지 | <https://reliable-llama-d0a4b4.netlify.app/> | `#ca151c` |
| 9 | 박지우(남) | 강지윤 | <https://magenta-cobbler-b7756e.netlify.app/> | `#fafafa` |
| 10 | 안이현 | 조세연 | <https://choseyeon0626.github.io/2514_project/> | `#faf9f7` |
| 11 | 강지윤 | 박지우(남) | <https://soft-narwhal-3c7bd8.netlify.app/> | `#14161b` |
| 12 | 조은지 | 진어진 | <https://courageous-mochi-b41283.netlify.app/> | `#ffffff` |
| 13 | 최예린 | 박하얀 | <https://itgil-4u7s3pex.manus.space> | `#dfe7df` |
| 14 | 박하얀 | 안이현 | <https://spiffy-sopapillas-778c7d.netlify.app/#lab> | `#f1f2f5` |
| 15 | 이연경 | 윤수아 | <https://monthly-yoonsooah.netlify.app> | `#0a0a0a` |
| 16 | 문연경 | 국다인 | <https://ariadne-zzp9iftd.manus.space/> | `#f4f2ec` |

```js
{ floor: 1, id: 'floor01', client: '곽연서', designer: '최예린', path: 'https://yrdiary.netlify.app/', heroColor: '#fff3f8', preview: null, confirmed: true },
```

| 필드 | 설명 |
| --- | --- |
| `floor` | 층 번호 (1~16, 중복 금지) |
| `id` | 구분용 이름 (`floorNN`) |
| `client` · `designer` | 시트의 Client · Designer |
| `name` | 스크린리더 · 개발 모드 표시용 이름. 비워 두면 `곽연서 · 디자인 최예린` 처럼 자동 생성 |
| `path` | 이동할 주소. 각자 배포한 사이트의 **전체 주소(`https://…`)**, 또는 이 저장소 안 폴더라면 메인 `index.html` 기준 **상대 경로** |
| `heroColor` | 이동할 사이트 첫 화면(히어로)의 색. 문 뒤 공간 · 진입 마지막 화면에 쓰임 (아래 '문 뒤 히어로 색' 참고) |
| `preview` | 문 뒤에 보여줄 층별 미리보기 이미지 (선택, 없으면 `null` · `heroColor` 보다 우선) |
| `confirmed` | 시트 · 저장소에서 확인된 주소면 `true` |

- **시트의 링크가 바뀌면 `projects.js` 의 `path` 도 같이 바꿔야 합니다.** (사이트가 시트를 실시간으로 읽지는 않음)
- 이미지 · CSS 같은 **이 사이트의 리소스**는 계속 상대 경로만 씁니다. 전체 주소(`https://…`)는 층 링크(`path`)에만 허용합니다.
- 절대 경로(`/…`), 개인 PC 경로(`C:\…`, `file://…`)는 쓰지 않습니다. 잘못된 주소는 콘솔 경고와 개발 모드 패널에 표시됩니다.
- 페이지 이동은 문 열림 · 문 안으로 진입 애니메이션이 모두 끝난 뒤 `window.location.assign(path)` 로 현재 탭에서 일어납니다. (iframe 미사용)
- 개별 사이트에서 **브라우저 뒤로 가기**를 누르면 엘리베이터 내부로 돌아옵니다. (이동 직전에 메인 주소를 `?scene=interior` 로 바꿔 둠)

### 문 뒤 히어로 색 (`heroColor`)

층을 누르면 문 뒤 공간이 **그 층 사이트의 첫 화면(히어로) 색**으로 보이고, 문 안으로 빨려 들어가는 마지막 페이드에서 화면 전체(레터박스 포함)가 같은 색으로 채워진 뒤 그 사이트로 넘어갑니다.

- 측정 방법 (2026-12-15): 각 사이트를 1440×900 화면으로 열어 첫 화면을 캡처하고, **가장 넓게 차지하는 색**을 골랐습니다. 6층(claude.ai)은 앱 내장 브라우저 캡처에서 측정했습니다.
- 다른 사이트의 화면 색을 실시간으로 읽는 것은 브라우저 보안 규칙(다른 도메인) 때문에 불가능해서, 미리 측정한 값을 `projects.js` 에 적어 둡니다.
- 우선순위: 층별 `preview` 이미지 > `heroColor` > 기본 문 뒤 이미지(`door-behind.webp`) > 회색 플레이스홀더
- 코드: `js/elevator.js` `setBehind()` · `startDive()` (`--hero-color`, `--entry-color`), `css/elevator.css` `.door-behind.has-hero-color` · `html.is-entry-fill`
- 뒤로 가기로 돌아오면 색은 모두 원래대로 돌아갑니다.

### 개별 웹사이트에 넣을 '메인으로 돌아가기' 링크

개별 웹사이트 담당자가 자기 `index.html` 에 넣습니다. 폴더 깊이에 따라 경로가 달라집니다.

```html
<!-- projects/project01/index.html 처럼 두 단계 아래에 있을 때 -->
<a href="../../index.html?scene=interior">메인으로 돌아가기</a>

<!-- project01/index.html 처럼 최상위 폴더 바로 아래에 있을 때 -->
<a href="../index.html?scene=interior">메인으로 돌아가기</a>
```

※ 지금 16개 사이트는 모두 저장소 밖에 배포되어 있어 위 상대 경로로는 돌아올 수 없습니다. 외부 사이트에는 메인 허브 배포 주소에 `?scene=interior` 를 붙인 아래 주소를 넣으면 됩니다.

```html
<a href="https://choseyeon0626.github.io/year_end_PresentProject/?scene=interior">메인으로 돌아가기</a>
```

`?scene=interior` 가 붙으면 메인은 인트로를 건너뛰고 엘리베이터 내부로 진입하며 선택 층 · 문 위치 · 애니메이션 · 클릭 잠금 · 전환 효과를 모두 초기화합니다.
브라우저 뒤로 가기로 돌아와도 같은 상태로 복귀합니다. (이동 직전에 메인 주소를 `?scene=interior` 로 바꿔 둠)

---

## 개발 모드

**현재 꺼짐** — `js/config.js` 에서 `debug: false`, `debugOptions.allowUrlOverride: false` 라서 주소에 `?debug=1` 을 붙여도 켜지지 않습니다.
좌표 · 리소스를 다시 맞춰야 할 때만 아래 중 하나로 켜고, 끝나면 되돌립니다.
- `debug: true` 로 바꾸기 (항상 켜짐 — 이 상태로 main 에 올리지 않기)
- `allowUrlOverride: true` 로 바꾸고 주소 뒤에 `?debug=1` 을 붙이기 (주소에 붙였을 때만 켜짐)

**켜졌을 때**
- 이미지 레이어 점선 테두리 + 레이어 이름 · 파일명 라벨
- 리소스가 없는 레이어 가운데에 교체할 파일명
- 클릭 영역 실선 테두리 + 좌표 · 크기
- 1~16층 버튼 번호
- 화면 왼쪽 아래 테스트 패널
  - 현재 장면 · 상태(전환 중 / 클릭 잠금 등) · 선택된 층 · 연결 예정 경로 · 문 열림 / 진입 종료 방식
  - 확대 중심(문 영역 중심 %) · 최종 배율 · 시간 — 화면에는 노란 십자(+)로 확대 중심 표시
  - 현재 장면의 레이어 목록과 리소스 상태, 전체 경로
  - 인트로 / 내부로 바로 이동, 현재 장면 초기화, **확대 끝 화면**(블러 · 페이드 없이 확대가 끝난 순간의 구도 · 다시 누르면 원래대로), 라벨 켜기/끄기, 동작 줄이기 강제 전환
- `debugOptions.holdNavigation: true` 이면 문 안으로 진입한 뒤 바로 이동하지 않고 **이동 예정 경로**를 보여 줍니다.
  ('이 경로로 이동' / '문 닫고 다시 선택' 버튼 제공)

**꺼졌을 때** — 테두리 · 라벨 · 패널이 모두 사라지고 클릭 영역은 투명해지며, 층을 고르면 정상적으로 이동합니다.
개발 모드 화면 요소는 JS 가 `debug` 일 때만 만들고, 스타일은 `html.is-debug` 아래에만 있으므로 최종 화면에 섞이지 않습니다.

---

## 공통 API (`js/common.js`, `js/main.js`)

모든 스크립트는 전역 객체 `YEPP` 를 통해 협업합니다.

### 장면 이동 — `YEPP.app`

| 함수 | 설명 |
| --- | --- |
| `YEPP.app.goTo(id, { transition })` | 장면 이동. `id`: `'intro'` `'interior'`, `transition`: 등록된 전환 이름. 전환 중 · 이동 중 · 같은 장면이면 무시 |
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
YEPP.registerTransition('entrance', async ({ fromEl, toEl }) => {
  // 예) 진입 영상을 L05 전환 레이어에서 재생하고 끝날 때까지 기다리기
  return () => { /* 클래스 제거 등 — 이전 장면이 숨겨진 뒤 전환 효과 없이 실행됨 */ };
});
```

등록된 전환: `cut`, `fade` (main.js) · `entrance` (intro.js)
→ 전환 전용 영상 · 이미지가 준비되면 **`intro.js` 의 해당 전환 함수만** 교체하면 됩니다.

### 유틸리티 — `YEPP.utils`

| 함수 | 설명 |
| --- | --- |
| `applyRect(el, {x,y,w,h})` | 요소에 % 좌표 적용 |
| `bindMedia(el, src, { poster })` | `.media` 안 `<img>`/`<video>` 에 리소스 연결, 없으면 플레이스홀더 |
| `probeImage(src)` | 이미지 존재 여부 확인 (Promise&lt;boolean&gt;) |
| `versioned(src)` | 리소스 주소에 배포 버전(`?v=…`, `index.html` 의 `js/config.js?v=` 값)을 붙임. 직접 `img.src` 를 넣을 때 사용 |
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
| `divestart` / `diveend` | 문 안으로 진입 시작 / 완료 (끝나면 바로 이동) | `params` / `floor`, `project`, `endedBy` |
| `divepreview` | 개발 모드 '확대 끝 화면' 켜기 · 끄기 | `on` |
| `navigate` | 페이지 이동 요청 | `project`, `held` |
| `reset` | 강제 초기화 | `scene`, `via` |
| `mediastate` | 리소스 로딩 결과 | `el`, `state`, `src` |
| `motionchange` | 동작 줄이기 설정 변경 | `reduced` |

---

## 접근성

- 숨겨진 장면은 `inert` + `visibility: hidden` 으로 클릭 · 키보드 포커스를 받지 않습니다.
- 모든 클릭 영역은 `<button>` 이라 Tab / Enter / Space 로 조작할 수 있고, 키보드 사용 시에만 포커스 링이 보입니다.
- OS 의 '동작 줄이기(prefers-reduced-motion)' 설정 시 확대 · 블러 없이 짧은 페이드로 전환하고 문은 즉시 열리며, 문 안으로 진입도 확대 없이 짧은 페이드로 바뀝니다.

## Git 작업 규칙

- `main` 에서 직접 작업하지 않습니다. 각자 개인 브랜치에서 작업 후 Pull Request 로 병합합니다.
- 다른 사람의 개인 브랜치 · 개별 프로젝트 폴더 · 서브모듈을 수정하거나 삭제하지 않습니다.
- 강제 push 나 기존 기록을 바꾸는 명령(`push --force`, `rebase` 로 공유 기록 변경 등)을 쓰지 않습니다.
- `.DS_Store` 같은 시스템 파일은 커밋하지 않습니다.
- 공통 파일(C 담당)은 수정 전에 협의합니다.

## 아직 확정되지 않은 사항

- 문 뒤 이미지 (인트로 영상 · 내부 사진 · 문 · 버튼 이미지는 적용 완료)
- 인트로 영상의 소리: 지금은 음소거 재생. 소리를 내려면 사용자가 한 번 클릭한 뒤에 켜야 함(브라우저 규칙) → 필요 여부 결정
- 인트로 영상 오른쪽 아래에 생성 도구 워터마크(✦)가 보이는 구간이 있음 → 최종 영상에서 제거 필요 (코드로 가리지 않음)
- 문 뒤 공간은 지금 층별 히어로 색으로 채움. 사이트 디자인이 바뀌면 `heroColor` 를 다시 측정해야 함
- 히어로 색이 애매한 층: 3층(크림 배경 vs 흰 표), 7층(흰 바탕 vs 왼쪽 연한 하늘색 히어로), 9층(위쪽 그라데이션 띠 vs 거의 흰 바탕), 13층(왼쪽 크림 vs 오른쪽 연두) → 지금은 첫 화면에서 가장 넓은 색을 씀. 다른 색을 원하면 `heroColor` 만 바꾸면 됨
- 선택한 버튼의 활성 이미지에는 숫자가 없어, 선택 순간 사진 속 층 숫자가 가려짐 → 숫자가 있는 활성 이미지 또는 빛나는 테두리만 있는 이미지가 필요한지 결정
- 문 열림 연출: 지금은 문 이미지 두 짝을 코드로 좌우로 밀어 열고, 이어서 문 중심으로 확대(카메라 전진)함. 이후 규칙 문서(문을 코드로 움직이지 않고 문 쪽 확대 → 전환 영상 → 영상 종료 후 이동)로 바꿀지 결정. 전환 영상이 오면 적용 가능
- 문 이미지(`door.webp`) 오른쪽 아래에 생성 도구 워터마크(✦)가 보임 → 최종 리소스에서 제거 필요 (내부 사진은 새 파일에서 제거됨)
- Scene 02 진입 전환을 전용 영상 · 이미지로 바꿀지 여부
- Scene 03(엘리베이터 외부)은 흐름에서 제외함. 다시 필요해지면 이전 커밋(c3fd40e)의 `#scene-exterior` · `board` 전환을 되살리면 됨
- 담당자 A · B · C 실명
- 이 문서 상단의 서비스 개수(15개)와 실제 층 수(16개) 차이
- `hi-folde` 서브모듈의 용도 (브랜치 테스트용으로 보이며, 이번 작업에서는 건드리지 않음)
