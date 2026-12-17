/* =========================================================================
   2026 YEPP · js/elevator.js
   담당: B (엘리베이터 내부 · 층 선택 · 문 열림 · 문 안으로 진입)

   Scene 04  엘리베이터 내부 — 사진 속 버튼 위치(config.floorButtons.rects)에
             projects.js 의 층마다 투명 button 생성 (버튼 디자인은 사진 그대로)
             쓰지 않는 버튼(config.floorButtons.covers)은 사진 속 빈 판을 복사해 덮어 가림
   Scene 05  층 선택 → 선택 표시 → 다른 버튼 비활성화 → 좌우 문 이동
             → 문이 열리는 동안 카메라가 문 중심으로 전진하며 빨려 들어감(dive)
             → 전진 종료 후 이동 요청

   페이지 이동 자체는 main.js 의 YEPP.app.navigateTo() 가 담당합니다.
   ========================================================================= */

(function () {
  "use strict";

  const { utils, events } = YEPP;
  const dom = {};
  const floors = new Map(); // floor → { hit, light, project }
  let busy = false;
  let runToken = 0; // 초기화되면 진행 중이던 문 열림 흐름을 무효화
  let previewing = false; // 개발 모드 '확대 끝 화면' 미리보기 중
  let entryColor = ""; // 선택한 층 사이트의 히어로 색 (projects.js heroColor)

  /* =======================================================================
     초기화
     ======================================================================= */
  function init(sceneEl) {
    dom.scene = sceneEl;
    dom.doorArea = utils.qs(".door-area", sceneEl);
    dom.doors = utils.qsa(".door-leaf", sceneEl);
    dom.behind = utils.qs(".door-behind", sceneEl);
    dom.hits = utils.qs(".floor-hits", sceneEl);
    dom.lights = utils.qs(".floor-lights", sceneEl);
    dom.covers = utils.qs(".floor-covers", sceneEl);

    // 버튼 좌표는 사진(장면 전체) 기준이므로 세 레이어 모두 장면 전체를 덮습니다.
    const full = { x: 0, y: 0, w: 100, h: 100 };
    utils.applyRect(dom.hits, full);
    utils.applyRect(dom.lights, full);
    if (dom.covers) utils.applyRect(dom.covers, full);

    buildCovers();
    buildFloors();
    loadButtonImages();
    applyDiveVars(diveParams());

    // 개발 모드: 확대 중심점 표시 (확대해도 제자리에 남는 점 = 카메라가 향하는 곳)
    if (YEPP.app && YEPP.app.debug) {
      dom.diveOrigin = document.createElement("div");
      dom.diveOrigin.className = "dive-origin";
      dom.diveOrigin.setAttribute("aria-hidden", "true");
      sceneEl.appendChild(dom.diveOrigin);
    }

    dom.hits.addEventListener("click", onFloorClick);
    events.on("motionchange", () => applyDiveVars(diveParams()));
  }

  /* =======================================================================
     층수 버튼 생성
     ======================================================================= */

  /** 사진 속 해당 층 버튼의 영역 (장면 기준 %) — config.floorButtons.rects */
  function floorRect(floor) {
    const rects = (CONFIG.floorButtons && CONFIG.floorButtons.rects) || {};
    return rects[floor] || null;
  }

  /**
   * 활성 이미지 영역: 이미지 안의 버튼 원(imageCircle)이 사진 속 버튼 원(rect)과 정확히 겹치도록
   * 이미지 전체 크기와 위치를 역산합니다. (이미지 비율은 그대로, 늘리거나 줄이지 않음)
   */
  function lightRect(rect) {
    const c = (CONFIG.floorButtons && CONFIG.floorButtons.imageCircle) || {
      x: 0,
      y: 0,
      w: 100,
      h: 100,
    };
    const w = (rect.w * 100) / c.w;
    const h = (rect.h * 100) / c.h;
    return { x: rect.x - (c.x / 100) * w, y: rect.y - (c.y / 100) * h, w, h };
  }

  /** 가림 설정이 있는 층 — config.floorButtons.covers */
  function coverOf(floor) {
    const covers = (CONFIG.floorButtons && CONFIG.floorButtons.covers) || {};
    return covers[floor] || null;
  }

  /**
   * L05-1 쓰지 않는 버튼 가림
   * 내부 사진 전체를 장면 크기로 덮개 안에 놓고, from 지점이 덮개 왼쪽 위에 오도록 옮깁니다.
   * → 덮개에는 사진 속 빈 판 부분이 원래 크기 그대로 보입니다. (색 · 필터 사용 안 함)
   */
  function buildCovers() {
    if (!dom.covers) return;
    const covers = (CONFIG.floorButtons && CONFIG.floorButtons.covers) || {};
    const src = CONFIG.assets.interior.background;
    const frag = document.createDocumentFragment();

    Object.keys(covers).forEach((key) => {
      const { rect, from } = covers[key] || {};
      if (!rect || !from || !src) return;

      const cover = document.createElement("div");
      cover.className = "layer floor-cover";
      cover.dataset.floor = key;
      utils.applyRect(cover, rect);

      const img = document.createElement("img");
      img.className = "floor-cover-img";
      img.alt = "";
      img.draggable = false;
      img.style.width = `${(100 / rect.w) * 100}%`;
      img.style.height = `${(100 / rect.h) * 100}%`;
      img.style.left = `${(-from.x / rect.w) * 100}%`;
      img.style.top = `${(-from.y / rect.h) * 100}%`;
      // 내부 사진이 없으면(플레이스홀더) 덮개도 숨김
      img.addEventListener("error", () => {
        cover.hidden = true;
      });
      img.src = utils.versioned(src);
      cover.appendChild(img);
      frag.appendChild(cover);

      // 개발 모드: 덮은 영역 테두리 (덮개 자체는 가장자리가 흐려 테두리를 따로 그림)
      if (YEPP.app && YEPP.app.debug) {
        const guide = document.createElement("div");
        guide.className = "layer floor-cover-guide";
        guide.dataset.floor = key;
        utils.applyRect(guide, rect);
        frag.appendChild(guide);
      }
    });

    dom.covers.replaceChildren(frag);
  }

  function buildFloors() {
    const list = PROJECTS.slice().sort((a, b) => a.floor - b.floor);
    const hitFrag = document.createDocumentFragment();
    const lightFrag = document.createDocumentFragment();

    floors.clear();
    list.forEach((project) => {
      const rect = floorRect(project.floor);
      if (!rect || coverOf(project.floor)) {
        // 사진에 해당 층 버튼이 없거나 가린 버튼이면 만들지 않음 (main.js validate() 가 경고 표시)
        return;
      }

      // L06 투명 클릭 영역 — 사진 속 원형 버튼과 같은 위치 · 크기
      const hit = document.createElement("button");
      hit.type = "button";
      hit.className = "layer floor-hit";
      hit.dataset.floor = String(project.floor);
      hit.setAttribute("aria-label", `${project.floor}층 · ${project.name}`);
      utils.applyRect(hit, rect);

      // L07 활성화 효과 (button-active 이미지를 버튼 원에 맞춰 겹침)
      const light = document.createElement("div");
      light.className = "layer floor-light";
      light.dataset.floor = String(project.floor);
      light.innerHTML =
        '<img class="floor-light-img floor-light-img--default" alt="" draggable="false">' +
        '<img class="floor-light-img floor-light-img--active" alt="" draggable="false">';
      utils.applyRect(light, lightRect(rect));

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
    Promise.all([
      utils.probeImage(assets.buttonDefault),
      utils.probeImage(assets.buttonActive),
    ]).then(([hasDefault, hasActive]) => {
      dom.lights.classList.toggle("has-default-image", hasDefault);
      dom.lights.classList.toggle("has-active-image", hasActive);
      floors.forEach(({ light }) => {
        const [imgDefault, imgActive] = light.querySelectorAll("img");
        if (hasDefault) imgDefault.src = utils.versioned(assets.buttonDefault);
        if (hasActive) imgActive.src = utils.versioned(assets.buttonActive);
      });
      events.emit("buttonimages", { hasDefault, hasActive });
    });
  }

  /* =======================================================================
     Scene 05 · 층 선택 → 문 열림
     ======================================================================= */
  function onFloorClick(e) {
    const hit = e.target.closest(".floor-hit");
    if (!hit || hit.disabled) return;
    selectFloor(Number(hit.dataset.floor));
  }

  async function selectFloor(floor) {
    if (
      busy ||
      !YEPP.app ||
      YEPP.app.isLocked() ||
      YEPP.app.scene !== "interior"
    )
      return;
    const entry = floors.get(floor);
    if (!entry) return;

    if (previewing) previewDive(false); // 개발 모드 미리보기 중이면 문을 닫은 상태로 되돌린 뒤 시작
    busy = true;
    const token = ++runToken;
    YEPP.app.lock();

    // 1~2. 선택 상태 표시
    entry.hit.classList.add("is-selected");
    entry.light.classList.add("is-active");
    // 3. 모든 버튼 일시 비활성화 (연속 클릭 방지)
    floors.forEach(({ hit }) => {
      hit.disabled = true;
    });
    utils.announce(`${floor}층`);
    events.emit("floorselect", { floor, project: entry.project });

    // 문 뒤 공간: 층별 preview 이미지 > 이동할 사이트의 히어로 색 > 기본 문 뒤 이미지
    setBehind(entry.project);

    const m = YEPP.motion("door");
    await utils.wait(m.delay);
    if (token !== runToken) return;

    // 4~6. 좌우 문 이동 → 문 뒤 공간이 드러남
    utils.reflow(dom.doorArea);
    dom.doorArea.classList.add("is-open");
    events.emit("dooropen", { floor, project: entry.project });

    // 7. 두 문의 transitionend 를 기다림 (오지 않으면 대체 타이머로 종료)
    const doorsDone = Promise.all(
      dom.doors.map((door) =>
        utils.waitForTransition(door, {
          property: "transform",
          duration: m.duration,
        }),
      ),
    ).then((endedBy) => {
      if (token === runToken)
        events.emit("doorsopened", { floor, project: entry.project, endedBy });
      return endedBy;
    });

    // 8. 문이 다 열리기 overlap(ms) 전에 카메라가 문 중심을 향해 전진 → 빨려 들어감
    const p = diveParams();
    await utils.wait(Math.max(0, m.duration - (p.overlap || 0)));
    if (token !== runToken) return;
    const diveEndedBy = await Promise.all([doorsDone, startDive(p)]).then(
      ([, how]) => how,
    );
    if (token !== runToken) return;
    events.emit("diveend", {
      floor,
      project: entry.project,
      endedBy: diveEndedBy,
    });

    // 9. 선택한 층의 웹사이트로 이동 (main.js — 중복 이동 방지 포함)
    YEPP.app.navigateTo(entry.project);
  }

  /* =======================================================================
     Scene 05 → 06 · 문 안으로 빨려 들어가기 (config.motion.dive)
     장면 전체를 문 영역 중심(사진 분석값)을 기준으로 확대합니다.
     이미지 자체를 바꾸지 않고, 카메라가 앞으로 나아가는 것처럼 장면을 확대 · 블러 · 페이드합니다.
     ======================================================================= */

  /** 확대 중심 · 배율 계산 — 'auto' 는 문 영역(layout.interior.door)에서 계산 */
  function diveParams() {
    const m = YEPP.motion("dive") || {};
    const door = CONFIG.layout.interior.door;
    const isAuto = (v) => v === "auto" || v === null || v === undefined;
    const fill = Math.max(100 / door.w, 100 / door.h); // 문 영역이 장면을 가득 채우는 배율
    return {
      duration: m.duration || 0,
      overlap: m.overlap || 0,
      blur: m.blur || 0,
      fadeDuration: Math.min(m.fadeDuration || 0, m.duration || 0),
      easing: m.easing || "ease-in",
      originX: isAuto(m.originX) ? door.x + door.w / 2 : m.originX,
      originY: isAuto(m.originY) ? door.y + door.h / 2 : m.originY,
      scale: isAuto(m.scale) ? fill * (m.overshoot || 1) : m.scale,
      fill,
      overshoot: m.overshoot || 1,
      autoScale: isAuto(m.scale),
      autoOrigin: isAuto(m.originX) && isAuto(m.originY),
    };
  }

  /** 계산값을 장면 요소의 CSS 변수로 전달 (css/elevator.css .elevator-scene.is-diving) */
  function applyDiveVars(p) {
    const style = dom.scene.style;
    style.setProperty("--dive-origin-x", `${p.originX}%`);
    style.setProperty("--dive-origin-y", `${p.originY}%`);
    style.setProperty("--dive-scale", String(p.scale));
    style.setProperty("--dive-duration", `${p.duration}ms`);
    style.setProperty("--dive-easing", p.easing);
    style.setProperty("--dive-blur", `${p.blur}px`);
    // 블러는 전진 시간의 후반 절반 동안, 페이드는 마지막 fadeDuration 동안
    style.setProperty("--dive-blur-delay", `${p.duration / 2}ms`);
    style.setProperty("--dive-blur-duration", `${p.duration / 2}ms`);
    style.setProperty("--dive-fade-delay", `${p.duration - p.fadeDuration}ms`);
    style.setProperty("--dive-fade-duration", `${p.fadeDuration}ms`);
  }

  function startDive(p) {
    stopPreview();
    applyDiveVars(p);
    utils.reflow(dom.scene);
    dom.scene.classList.add("is-diving");
    // 장면이 사라지며 드러나는 바탕(화면 전체)도 히어로 색으로 → 그 색 그대로 다음 사이트로 넘어감
    if (entryColor) {
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--entry-color", entryColor);
      rootStyle.setProperty(
        "--entry-fade-delay",
        `${p.duration - p.fadeDuration}ms`,
      );
      rootStyle.setProperty("--entry-fade-duration", `${p.fadeDuration}ms`);
      document.documentElement.classList.add("is-entry-fill");
    }
    events.emit("divestart", { params: p });
    // 페이드(opacity)는 전진이 끝나는 순간 함께 끝남 → 이 시점을 종료로 봄
    const property = p.fadeDuration > 0 ? "opacity" : "transform";
    return utils.waitForTransition(dom.scene, {
      property,
      duration: p.duration,
    });
  }

  /** 개발 모드: 블러 · 페이드 없이 확대가 끝난 순간의 구도만 보여 줌 (문은 열린 상태) */
  function previewDive(on) {
    previewing = typeof on === "boolean" ? on : !previewing;
    applyDiveVars(diveParams());
    utils.withoutTransition(dom.scene, () => {
      dom.scene.classList.toggle("is-dive-preview", previewing);
      dom.doorArea.classList.toggle("is-open", previewing);
    });
    events.emit("divepreview", { on: previewing });
    return previewing;
  }

  function stopPreview() {
    if (!previewing) return;
    previewing = false;
    utils.withoutTransition(dom.scene, () =>
      dom.scene.classList.remove("is-dive-preview"),
    );
    events.emit("divepreview", { on: false });
  }

  /** projects.js heroColor — #rgb / #rrggbb 만 사용 (잘못된 값이면 색 없이 기본 이미지) */
  function heroColorOf(project) {
    const value =
      project && typeof project.heroColor === "string"
        ? project.heroColor.trim()
        : "";
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? value : "";
  }

  /**
   * 문 뒤 공간 채우기 (project 가 없으면 기본 상태로)
   * 우선순위: 층별 preview 이미지 > 이동할 사이트의 히어로 색(heroColor) > 기본 문 뒤 이미지 > 회색
   */
  function setBehind(project) {
    const preview = project && project.preview;
    entryColor = heroColorOf(project);
    if (entryColor) dom.behind.style.setProperty("--hero-color", entryColor);
    else dom.behind.style.removeProperty("--hero-color");
    dom.behind.classList.toggle("has-hero-color", !!entryColor);

    const fallback = CONFIG.assets.interior.behindDoor;
    // 히어로 색이 있으면 기본 문 뒤 이미지는 쓰지 않음 (빈 경로 → 이미지 숨김, 색만 보임)
    const src = preview || (entryColor ? "" : fallback);
    if (dom.behind.dataset.mediaSrc === src) return; // 이미 같은 상태
    utils.bindMedia(dom.behind, src).then((state) => {
      // 미리보기 이미지가 없으면 히어로 색(있을 때) 또는 기본 문 뒤 이미지로
      if (state === "missing" && preview && !entryColor && preview !== fallback)
        utils.bindMedia(dom.behind, fallback);
    });
  }

  /** 진입 마지막 화면 색 되돌리기 */
  function clearEntryFill() {
    const root = document.documentElement;
    root.classList.remove("is-entry-fill");
    ["--entry-color", "--entry-fade-delay", "--entry-fade-duration"].forEach(
      (name) => root.style.removeProperty(name),
    );
  }

  /* =======================================================================
     초기화 (복귀 · 뒤로 가기 · 개발 모드 이동)
     이전 층 선택, 문 위치, 애니메이션 실행 상태, 클릭 잠금을 모두 되돌립니다.
     ======================================================================= */
  function reset() {
    runToken += 1;
    busy = false;
    utils.withoutTransition(dom.doorArea, () =>
      dom.doorArea.classList.remove("is-open"),
    );
    utils.withoutTransition(dom.scene, () =>
      dom.scene.classList.remove("is-diving", "is-dive-preview"),
    );
    if (previewing) {
      previewing = false;
      events.emit("divepreview", { on: false });
    }
    floors.forEach(({ hit, light }) => {
      hit.disabled = false;
      hit.classList.remove("is-selected");
      light.classList.remove("is-active");
    });
    clearEntryFill();
    setBehind(null);
  }

  YEPP.registerScene("interior", {
    init,
    prepare: reset,
    reset,
    leave: reset,
    enter({ via } = {}) {
      // 키보드로 탑승한 경우 가장 낮은 층 버튼으로 포커스 (마우스 사용 시 포커스 링 없음)
      if (via !== "transition") return;
      const first = floors.values().next().value;
      if (first) first.hit.focus({ preventScroll: true });
    },
  });

  // 개발 모드 · 테스트용
  YEPP.elevator = {
    selectFloor,
    reset,
    floorRect,
    lightRect,
    coverOf,
    diveParams,
    previewDive,
  };
})();
