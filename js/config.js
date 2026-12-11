/* =========================================================================
   2026 YEPP · js/config.js
   담당: C (구조·통합) — A·B가 값을 바꿀 때는 C와 협의 후 수정합니다.

   이 파일 하나로 다음을 조정합니다.
     1) 개발 모드
     2) 기준 해상도와 화면 맞춤 방식
     3) 이미지·영상 리소스 경로
     4) 레이어 · 클릭 영역 좌표
     5) 층수 버튼 배열
     6) 애니메이션 시간 · 배율 · 거리

   좌표 규칙
     - 단위는 모두 % 입니다. { x, y, w, h } = 왼쪽, 위, 너비, 높이
     - 기준 상자는 항목마다 주석에 적어 두었습니다(장면 전체 / 문 영역 / 버튼 영역).
     - 브라우저 크기가 바뀌어도 장면과 함께 같은 비율로 확대·축소됩니다.

   경로 규칙
     - 모든 경로는 메인 index.html 기준의 상대 경로입니다. (/로 시작 금지, 개인 PC 경로 금지)
   ========================================================================= */

const CONFIG = {
  /* -----------------------------------------------------------------------
     1) 개발 모드
     true  : 레이어 테두리 · 파일명 · 좌표 · 층 번호 · 테스트 패널 표시
     false : 디버그 요소를 모두 숨기고 실제 리소스 중심으로 표시, 정상 링크 이동
     주소 뒤에 ?debug=1 / ?debug=0 을 붙이면 이 값보다 우선합니다.
     ----------------------------------------------------------------------- */
  debug: true,

  debugOptions: {
    // 개발 모드에서 문 열림 후 바로 이동하지 않고 '이동 예정 경로' 패널을 띄웁니다.
    // (아직 projects/ 폴더가 없어도 인터랙션을 끝까지 테스트하기 위함)
    holdNavigation: true,
    // 레이어 이름 · 파일 경로 라벨 표시 (테스트 패널에서 켜고 끌 수 있음)
    showLabels: true,
    // ?debug=1 / ?debug=0 주소 파라미터 허용
    allowUrlOverride: true,
  },

  /* -----------------------------------------------------------------------
     2) 기준 해상도 (임시: 1920×1080, 16:9)
     실제 화면 크기로 고정되지 않습니다. 이 비율의 '장면 상자'가 화면에 맞춰집니다.
     fit: 'contain' → 장면 전체가 보이도록 맞추고 남는 공간은 중립 배경
          'cover'   → 화면을 가득 채우고 넘치는 부분은 잘림
     ----------------------------------------------------------------------- */
  stage: {
    width: 1920,
    height: 1080,
    fit: 'contain',
  },

  /* -----------------------------------------------------------------------
     3) 리소스 경로
     파일이 없으면 자동으로 회색 플레이스홀더가 표시됩니다.
     파일을 같은 이름으로 넣기만 하면 교체되며, 이름을 바꿨다면 여기 경로만 수정합니다.
     ----------------------------------------------------------------------- */
  assets: {
    intro: {
      video: 'assets/videos/intro.mp4',
      poster: 'assets/images/intro-poster.webp', // 영상 로딩 전 · 실패 시 표시
    },
    exterior: {
      background: 'assets/images/elevator/exterior.webp',
    },
    interior: {
      background: 'assets/images/elevator/interior.webp',
      behindDoor: 'assets/images/elevator/door-behind.webp', // 문 뒤 기본 전환 이미지
      doorLeft: 'assets/images/elevator/door-left.webp',
      doorRight: 'assets/images/elevator/door-right.webp',
      panel: 'assets/images/elevator/panel.webp',
      buttonDefault: 'assets/images/elevator/button-default.webp', // 선택 사항(패널 이미지에 버튼이 그려져 있으면 null)
      buttonActive: 'assets/images/elevator/button-active.webp',
    },
  },

  /* -----------------------------------------------------------------------
     4) 레이어 · 클릭 영역 좌표 (단위 %)
     ※ 아래 수치는 구조 테스트용 임시값입니다. 실제 이미지가 오면 값만 조정하세요.
     ----------------------------------------------------------------------- */
  layout: {
    intro: {
      video: { x: 0, y: 0, w: 100, h: 100 }, // 기준: 장면 전체
      hit: { x: 0, y: 0, w: 100, h: 100 },   // 기준: 장면 전체 (화면 전체 클릭)
    },

    exterior: {
      background: { x: 0, y: 0, w: 100, h: 100 }, // 기준: 장면 전체
      hotspot: { x: 41, y: 27, w: 18, h: 58 },     // 기준: 장면 전체 — 엘리베이터 위치에 맞춰 조정
    },

    interior: {
      background: { x: 0, y: 0, w: 100, h: 100 }, // 기준: 장면 전체

      // 중앙 문 영역 (overflow: hidden 으로 문이 이 영역 밖으로 보이지 않음)
      door: { x: 41, y: 27, w: 18, h: 58 },       // 기준: 장면 전체

      // 아래 세 값은 '문 영역' 기준입니다.
      behindDoor: { x: 0, y: 0, w: 100, h: 100 },
      doorLeft: { x: 0, y: 0, w: 50, h: 100 },
      doorRight: { x: 50, y: 0, w: 50, h: 100 },

      // 문 바로 오른쪽 버튼 패널
      panel: { x: 62, y: 27, w: 6, h: 48 },       // 기준: 장면 전체

      // 층수 버튼이 배치되는 영역. null이면 panel과 같은 영역을 사용합니다.
      floorArea: null,                            // 기준: 장면 전체
    },
  },

  /* -----------------------------------------------------------------------
     5) 층수 버튼 배열 (기준: 버튼 영역 floorArea, 단위 %)
     기본은 2열 자동 배열이며, 특정 층만 overrides 로 따로 지정할 수 있습니다.
     ----------------------------------------------------------------------- */
  floorButtons: {
    columns: 2,
    order: 'bottom-up', // 'bottom-up' = 1층이 맨 아래, 'top-down' = 1층이 맨 위
    padding: { top: 6, right: 12, bottom: 6, left: 12 },
    gap: { x: 8, y: 2 },
    // 예) 17: { x: 12, y: 4, w: 34, h: 8 }  ← 17층 버튼만 직접 지정
    overrides: {},
  },

  /* -----------------------------------------------------------------------
     6) 애니메이션 (시간 단위 ms)
     숫자 값은 CSS 변수로도 자동 전달됩니다.  예) door.duration → --door-duration
     ----------------------------------------------------------------------- */
  motion: {
    // transitionend 이벤트가 오지 않을 때 대체 처리까지 추가로 기다리는 시간
    fallbackMargin: 300,

    // 공통 페이드 (임시 전환에 사용)
    fade: { duration: 600, easing: 'ease' },

    // Scene 02 · 공간 진입 (인트로 → 외부)
    entrance: {
      duration: 1000,
      scale: 2.5,     // 1배 → 2.5배
      blur: 12,       // 0px → 12px
      originX: 50,    // 확대 중심 X (%)
      originY: 50,    // 확대 중심 Y (%)
      easing: 'cubic-bezier(0.5, 0, 0.75, 0)',
      fadeEasing: 'ease-in',
    },

    // Scene 03 → 04 · 탑승 (임시 페이드, 추후 탑승 애니메이션으로 교체)
    board: { duration: 600, easing: 'ease' },

    // Scene 05 · 문 열림
    door: {
      duration: 1200,
      travel: 100,    // 문 이동 거리 (문 한 짝 너비 대비 %)
      delay: 300,     // 층 선택 표시 후 문이 움직이기 시작할 때까지
      easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
    },

    // OS의 '동작 줄이기(prefers-reduced-motion)' 설정 시 덮어쓰는 값
    reduced: {
      fade: { duration: 200 },
      entrance: { duration: 250, scale: 1, blur: 0 },
      board: { duration: 200 },
      door: { duration: 0, delay: 150 },
    },
  },
};
