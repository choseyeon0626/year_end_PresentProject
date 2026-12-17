/* =========================================================================
   2026 YEPP · js/projects.js
   담당: C (구조·통합)

   1~16층에 연결되는 개별 웹사이트 정보입니다.
   기준: 팀 구글 시트(층 · Client · Designer · Link) — 2026-12-15 에 옮겨 적음, 2026-12-17 시트 '링크 재연결 필요: 유' 층(1 · 3 · 8 · 11 · 13) 반영, 2026-12-18 4 · 6 · 7 · 12 · 14 · 16층 링크 재연결 · 전 층 히어로 색 재측정
   https://docs.google.com/spreadsheets/d/e/2PACX-1vQdw-EeyeTwhwhw0GibbdAIFJKYVOkuB2gQYHQBxnGFGUKPiZFnJEm6ovISGXM59oyWvLjsfQ5gg4r_/pubhtml
   시트의 링크가 바뀌면 이 파일의 path 도 같이 바꿔 주세요.

   floor     : 층 번호 (1~16, 중복 금지)
   id        : 구분용 이름 (floorNN)
   client    : 시트의 Client
   designer  : 시트의 Designer
   name      : 스크린리더 · 개발 모드 표시용 이름 (없으면 client · designer 로 자동 생성)
   path      : 이동할 주소. 각자 배포한 사이트의 전체 주소(https://…)
               또는 이 저장소 안 폴더라면 메인 index.html 기준 상대 경로(./폴더/index.html)
   heroColor : 이동할 사이트 첫 화면(히어로)의 색. 문이 열리면 문 뒤 공간이 이 색으로 보이고,
               문 안으로 들어가는 마지막 페이드도 이 색으로 끝나 그대로 그 사이트로 넘어갑니다.
               측정: 2026-12-15, 각 사이트를 1440×900 으로 열어 첫 화면에서 가장 넓게 차지하는 색
               (사이트 디자인이 바뀌면 다시 측정. 없으면 기본 문 뒤 이미지 → 회색)
   preview   : 문이 열릴 때 문 뒤에 보여줄 층별 미리보기 이미지 (선택, 없으면 null · heroColor 보다 우선)
               예) 'assets/images/previews/floor01.webp'
   confirmed : 시트 · 저장소에서 확인된 주소이면 true
   ========================================================================= */

const PROJECTS = [
  {
    floor: 1,
    id: "floor01",
    client: "곽연서",
    designer: "최예린",
    path: "https://yrdiarywithnav.netlify.app/", // 2026-12-17 시트 '링크 재연결' 반영
    heroColor: "#fff1f8", // 2026-12-17 재측정 — 물방울무늬 분홍 바탕
    preview: null,
    confirmed: true,
  },
  {
    floor: 2,
    id: "floor02",
    client: "곽연서",
    designer: "최예린",
    path: "https://tickle-6honemzh.manus.space/",
    heroColor: "#ffffff",
    preview: null,
    confirmed: true,
  },
  {
    floor: 3,
    id: "floor03",
    client: "박지우(여)",
    designer: "최인서",
    path: "https://6b215bb35c8f2c7c7c2cddef--astounding-nougat-faff91.netlify.app/",
    heroColor: "#ded0c2", // 2026-12-17 재측정 — 새 사이트(MOIR) 베이지 바탕
    preview: null,
    confirmed: true,
  },
  {
    floor: 4,
    id: "floor04",
    client: "최인서",
    designer: "문연경",
    path: "https://stellular-hotteok-3c5d89.netlify.app", // 2026-12-18 시트 '링크 재연결' 반영
    heroColor: "#0a0d11",
    preview: null,
    confirmed: true,
  },
  {
    floor: 5,
    id: "floor05",
    client: "진어진",
    designer: "곽연서",
    path: "https://ys-08.github.io/2601_Yeonseo-Mzip/",
    heroColor: "#ffffff",
    preview: null,
    confirmed: true,
  },
  {
    floor: 6,
    id: "floor06",
    client: "국다인",
    designer: "이연경",
    path: "https://lucent-melomakarona-b1bfcb.netlify.app/#scrapbook", // 2026-12-18 시트 '링크 재연결' 반영
    heroColor: "#fbf0dc", // 2026-12-18 재측정 — 새 사이트(달달상점) 스크랩북 크림 바탕 (분홍빛 바탕 #faefeb 와 거의 같은 넓이)
    preview: null,
    confirmed: true,
  },
  {
    floor: 7,
    id: "floor07",
    client: "윤수아",
    designer: "박지우(여)",
    path: "https://incomparable-strudel-524218.netlify.app", // 2026-12-18 시트 '링크 재연결' 반영
    heroColor: "#ffffff",
    preview: null,
    confirmed: true,
  },
  {
    floor: 8,
    id: "floor08",
    client: "조세연",
    designer: "조은지",
    path: "https://clever-basbousa-b46b67.netlify.app/", // 2026-12-17 시트 '링크 재연결' 반영
    heroColor: "#d89488", // 2026-12-17 재측정 — 빨강 · 분홍 체크무늬 식탁보에서 가장 넓은 중간 톤 (진한 빨강 칸은 #b42824)
    preview: null,
    confirmed: true,
  },
  {
    floor: 9,
    id: "floor09",
    client: "박지우(남)",
    designer: "강지윤",
    path: "https://magenta-cobbler-b7756e.netlify.app/",
    heroColor: "#fafafa",
    preview: null,
    confirmed: true,
  },
  {
    floor: 10,
    id: "floor10",
    client: "안이현",
    designer: "조세연",
    path: "https://choseyeon0626.github.io/2514_project/",
    heroColor: "#faf9f7",
    preview: null,
    confirmed: true,
  },
  {
    floor: 11,
    id: "floor11",
    client: "강지윤",
    designer: "박지우(남)",
    path: "https://deluxe-brioche-9cf75d.netlify.app/", // 2026-12-17 시트 '링크 재연결' 반영
    heroColor: "#14151b", // 2026-12-17 재측정 — 어두운 남색 바탕
    preview: null,
    confirmed: true,
  },
  {
    floor: 12,
    id: "floor12",
    client: "조은지",
    designer: "진어진",
    path: "https://dashing-otter-a50c90.netlify.app/", // 2026-12-18 시트 '링크 재연결' 반영
    heroColor: "#ffffff",
    preview: null,
    confirmed: true,
  },
  {
    floor: 13,
    id: "floor13",
    client: "최예린",
    designer: "박하얀",
    path: "https://itgil-4u7s3pex.manus.space",
    heroColor: "#f8f4e8", // 2026-12-17 재측정 — 크림 바탕 (지도도 같은 크림색)
    preview: null,
    confirmed: true,
  },
  {
    floor: 14,
    id: "floor14",
    client: "박하얀",
    designer: "안이현",
    path: "https://gentle-belekoy-b53864.netlify.app/#home", // 2026-12-18 시트 '링크 재연결' 반영
    heroColor: "#d2cfc8", // 2026-12-18 재측정 — 새 사이트(FITME) 마네킹 사진 배경의 회베이지
    preview: null,
    confirmed: true,
  },
  {
    floor: 15,
    id: "floor15",
    client: "이연경",
    designer: "윤수아",
    path: "https://monthly-yoonsooah.netlify.app",
    heroColor: "#0a0a0a",
    preview: null,
    confirmed: true,
  },
  {
    floor: 16,
    id: "floor16",
    client: "문연경",
    designer: "국다인",
    path: "https://heroic-naiad-1327f9.netlify.app", // 2026-12-18 시트 '링크 재연결' 반영
    heroColor: "#200204", // 2026-12-18 재측정 — 새 사이트(ARIADNE) 빨간 커튼의 어두운 주름 (밝은 빨강 칸은 #ac120c)
    preview: null,
    confirmed: true,
  },
];

// name 이 없으면 시트의 Client · Designer 로 채웁니다.  예) '곽연서 · 디자인 최예린'
PROJECTS.forEach((p) => {
  if (!p.name)
    p.name =
      p.client && p.designer
        ? `${p.client} · 디자인 ${p.designer}`
        : `${p.floor}층`;
});
