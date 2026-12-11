/* =========================================================================
   2026 YEPP · js/elevator.js
   담당: B (엘리베이터 내부 · 층 선택 · 문 열림)

   Scene 04  엘리베이터 내부 — projects.js 데이터로 층수 버튼(투명 button) 생성
   Scene 05  층 선택 → 선택 표시 → 다른 버튼 비활성화 → 좌우 문 이동 → 종료 후 이동 요청

   페이지 이동 자체는 main.js 의 YEPP.app.navigateTo() 가 담당합니다.
   ========================================================================= */

(function () {
  'use strict';

  const { utils, events } = YEPP;
  const dom = {};
  const floors = new Map(); // floor → { hit, light, project }
  let busy = false;
  let runToken = 0; // 초기화되면 진행 중이던 문 열림 흐름을 무효화

  /* =======================================================================
     초기화
     ======================================================================= */
  function init(sceneEl) {
    dom.scene = sceneEl;
    dom.doorArea = utils.qs('.door-area', sceneEl);
    dom.doors = utils.qsa('.door-leaf', sceneEl);
    dom.behind = utils.qs('.door-behind', sceneEl);
    dom.hits = utils.qs('.floor-hits', sceneEl);
    dom.lights = utils.qs('.floor-lights', sceneEl);

    // 버튼 영역: floorArea 가 없으면 패널과 같은 영역
    const layout = CONFIG.layout.interior;
    const area = layout.floorArea || layout.panel;
    utils.applyRect(dom.hits, area);
    utils.applyRect(dom.lights, area);

    buildFloors();
    loadButtonImages();

    dom.hits.addEventListener('click', onFloorClick);
  }

  /* =======================================================================
     층수 버튼 생성
     ======================================================================= */

  /** config.floorButtons 설정으로 버튼 좌표 계산 (버튼 영역 기준 %) */
  function buildFloorRects(count) {
    const opt = CONFIG.floorButtons || {};
    const columns = Math.max(1, opt.columns || 2);
    const rows = Math.ceil(count / columns);
    const pad = Object.assign({ top: 0, right: 0, bottom: 0, left: 0 }, opt.padding);
    const gap = Object.assign({ x: 0, y: 0 }, opt.gap);
    const w = (100 - pad.left - pad.right - gap.x * (columns - 1)) / columns;
    const h = (100 - pad.top - pad.bottom - gap.y * (rows - 1)) / rows;

    const rects = [];
    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(i / columns);
      const col = i % columns;
      const visualRow = opt.order === 'top-down' ? row : rows - 1 - row;
      rects.push({
        x: pad.left + col * (w + gap.x),
        y: pad.top + visualRow * (h + gap.y),
        w,
        h,
      });
    }
    return rects;
  }

  function buildFloors() {
    const list = PROJECTS.slice().sort((a, b) => a.floor - b.floor);
    const rects = buildFloorRects(list.length);
    const overrides = (CONFIG.floorButtons && CONFIG.floorButtons.overrides) || {};
    const hitFrag = document.createDocumentFragment();
    const lightFrag = document.createDocumentFragment();

    floors.clear();
    list.forEach((project, i) => {
      const rect = Object.assign({}, rects[i], overrides[project.floor]);

      // L06 투명 클릭 영역
      const hit = document.createElement('button');
      hit.type = 'button';
      hit.className = 'layer floor-hit';
      hit.dataset.floor = String(project.floor);
      hit.setAttribute('aria-label', `${project.floor}층 · ${project.name}`);
      utils.applyRect(hit, rect);

      // L07 활성화 효과 (button-default / button-active 이미지)
      const light = document.createElement('div');
      light.className = 'layer floor-light';
      light.dataset.floor = String(project.floor);
      light.innerHTML =
        '<img class="floor-light-img floor-light-img--default" alt="" draggable="false">' +
        '<img class="floor-light-img floor-light-img--active" alt="" draggable="false">';
      utils.applyRect(light, rect);

      hitFrag.appendChild(hit);
      lightFrag.appendChild(light);
      floors.set(project.floor, { hit, light, project });
    });

    dom.hits.replaceChildren(hitFrag);
    dom.lights.replaceChildren(lightFrag);
  }

  /** 버튼 이미지가 있으면 적용, 없으면 CSS 플레이스홀더 사용 */
  function loadButtonImages() {
    const assets = CONFIG.assets.interior;
    Promise.all([utils.probeImage(assets.buttonDefault), utils.probeImage(assets.buttonActive)]).then(
      ([hasDefault, hasActive]) => {
        dom.lights.classList.toggle('has-default-image', hasDefault);
        dom.lights.classList.toggle('has-active-image', hasActive);
        floors.forEach(({ light }) => {
          const [imgDefault, imgActive] = light.querySelectorAll('img');
          if (hasDefault) imgDefault.src = assets.buttonDefault;
          if (hasActive) imgActive.src = assets.buttonActive;
        });
        events.emit('buttonimages', { hasDefault, hasActive });
      }
    );
  }

  /* =======================================================================
     Scene 05 · 층 선택 → 문 열림
     ======================================================================= */
  function onFloorClick(e) {
    const hit = e.target.closest('.floor-hit');
    if (!hit || hit.disabled) return;
    selectFloor(Number(hit.dataset.floor));
  }

  async function selectFloor(floor) {
    if (busy || !YEPP.app || YEPP.app.isLocked() || YEPP.app.scene !== 'interior') return;
    const entry = floors.get(floor);
    if (!entry) return;

    busy = true;
    const token = ++runToken;
    YEPP.app.lock();

    // 1~2. 선택 상태 표시
    entry.hit.classList.add('is-selected');
    entry.light.classList.add('is-active');
    // 3. 모든 버튼 일시 비활성화 (연속 클릭 방지)
    floors.forEach(({ hit }) => {
      hit.disabled = true;
    });
    utils.announce(`${floor}층`);
    events.emit('floorselect', { floor, project: entry.project });

    // 문 뒤 이미지: 층별 preview 가 있으면 사용, 없으면 기본 문 뒤 이미지
    setBehind(entry.project.preview);

    const m = YEPP.motion('door');
    await utils.wait(m.delay);
    if (token !== runToken) return;

    // 4~6. 좌우 문 이동 → 문 뒤 공간이 드러남
    utils.reflow(dom.doorArea);
    dom.doorArea.classList.add('is-open');
    events.emit('dooropen', { floor, project: entry.project });

    // 7. 두 문의 transitionend 를 기다림 (오지 않으면 대체 타이머로 종료)
    const endedBy = await Promise.all(
      dom.doors.map((door) => utils.waitForTransition(door, { property: 'transform', duration: m.duration }))
    );
    if (token !== runToken) return;
    events.emit('doorsopened', { floor, project: entry.project, endedBy });

    // 8. 선택한 층의 웹사이트로 이동 (main.js — 중복 이동 방지 포함)
    YEPP.app.navigateTo(entry.project);
  }

  function setBehind(preview) {
    const fallback = CONFIG.assets.interior.behindDoor;
    const src = preview || fallback;
    if (dom.behind.dataset.mediaSrc === src) return; // 이미 같은 이미지
    utils.bindMedia(dom.behind, src).then((state) => {
      // 미리보기 이미지가 없으면 기본 문 뒤 이미지로
      if (state === 'missing' && preview && preview !== fallback) utils.bindMedia(dom.behind, fallback);
    });
  }

  /* =======================================================================
     초기화 (복귀 · 뒤로 가기 · 개발 모드 이동)
     이전 층 선택, 문 위치, 애니메이션 실행 상태, 클릭 잠금을 모두 되돌립니다.
     ======================================================================= */
  function reset() {
    runToken += 1;
    busy = false;
    utils.withoutTransition(dom.doorArea, () => dom.doorArea.classList.remove('is-open'));
    floors.forEach(({ hit, light }) => {
      hit.disabled = false;
      hit.classList.remove('is-selected');
      light.classList.remove('is-active');
    });
    setBehind(null);
  }

  YEPP.registerScene('interior', {
    init,
    prepare: reset,
    reset,
    leave: reset,
    enter({ via } = {}) {
      // 키보드로 탑승한 경우 가장 낮은 층 버튼으로 포커스 (마우스 사용 시 포커스 링 없음)
      if (via !== 'transition') return;
      const first = floors.values().next().value;
      if (first) first.hit.focus({ preventScroll: true });
    },
  });

  // 개발 모드 · 테스트용
  YEPP.elevator = { selectFloor, reset, buildFloorRects };
})();
