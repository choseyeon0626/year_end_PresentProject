/* =========================================================================
   2026 YEPP · js/projects.js
   담당: C (구조·통합)

   1~17층에 연결되는 개별 웹사이트 정보입니다.

   floor     : 층 번호 (1~17, 중복 금지)
   id        : 프로젝트 폴더 이름과 맞추는 것을 권장
   name      : 프로젝트 이름 (스크린리더 · 개발 모드 표시용)
   path      : 메인 index.html 기준 상대 경로. 반드시 각 프로젝트의 index.html 을 가리킵니다.
   preview   : 문이 열릴 때 문 뒤에 보여줄 층별 미리보기 이미지 (선택, 없으면 null)
               예) 'assets/images/previews/project01.webp'
   confirmed : 실제 저장소에 폴더가 확인된 경로이면 true

   ※ 현재 값은 모두 임시입니다(confirmed: false).
     저장소에는 아직 projects/ 폴더가 없으며, 목표 구조(projects/projectNN/index.html)를
     기준으로 작성했습니다. 실제 폴더명이 정해지면 path · name 을 바꾸고 confirmed 를 true 로.
   ========================================================================= */

const PROJECTS = [
  { floor: 1,  id: 'project01', name: 'Project 01', path: './projects/project01/index.html', preview: null, confirmed: false },
  { floor: 2,  id: 'project02', name: 'Project 02', path: './projects/project02/index.html', preview: null, confirmed: false },
  { floor: 3,  id: 'project03', name: 'Project 03', path: './projects/project03/index.html', preview: null, confirmed: false },
  { floor: 4,  id: 'project04', name: 'Project 04', path: './projects/project04/index.html', preview: null, confirmed: false },
  { floor: 5,  id: 'project05', name: 'Project 05', path: './projects/project05/index.html', preview: null, confirmed: false },
  { floor: 6,  id: 'project06', name: 'Project 06', path: './projects/project06/index.html', preview: null, confirmed: false },
  { floor: 7,  id: 'project07', name: 'Project 07', path: './projects/project07/index.html', preview: null, confirmed: false },
  { floor: 8,  id: 'project08', name: 'Project 08', path: './projects/project08/index.html', preview: null, confirmed: false },
  { floor: 9,  id: 'project09', name: 'Project 09', path: './projects/project09/index.html', preview: null, confirmed: false },
  { floor: 10, id: 'project10', name: 'Project 10', path: './projects/project10/index.html', preview: null, confirmed: false },
  { floor: 11, id: 'project11', name: 'Project 11', path: './projects/project11/index.html', preview: null, confirmed: false },
  { floor: 12, id: 'project12', name: 'Project 12', path: './projects/project12/index.html', preview: null, confirmed: false },
  { floor: 13, id: 'project13', name: 'Project 13', path: './projects/project13/index.html', preview: null, confirmed: false },
  { floor: 14, id: 'project14', name: 'Project 14', path: './projects/project14/index.html', preview: null, confirmed: false },
  { floor: 15, id: 'project15', name: 'Project 15', path: './projects/project15/index.html', preview: null, confirmed: false },
  { floor: 16, id: 'project16', name: 'Project 16', path: './projects/project16/index.html', preview: null, confirmed: false },
  { floor: 17, id: 'project17', name: 'Project 17', path: './projects/project17/index.html', preview: null, confirmed: false },
];
