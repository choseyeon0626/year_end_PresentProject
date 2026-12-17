/* =========================================================================
   2026 YEPP · js/main.js
   담당: C (구조·통합)

   - 전체 장면 상태 관리 (intro / interior)
   - 장면 전환 제어 · 클릭 잠금
   - 초기 화면 결정 (?scene=interior 이면 인트로 생략)
   - 프로젝트 페이지 이동 · 메인 복귀 / 뒤로 가기 처리
   - 개발 모드 (레이어 라벨 · 테스트 패널)

   intro.js · elevator.js 보다 나중에 로드되어야 합니다. (index.html 스크립트 순서)
   ========================================================================= */

(function () {
  "use strict";

  const { utils, events } = YEPP;
  const root = document.documentElement;

  const SCENE_NAMES = {
    intro: "Scene 01 · 인트로",
    interior: "Scene 04 · 엘리베이터 내부",
  };

  const state = {
    scene: null, // 현재 장면 id
    locked: false, // 전환 · 문 열림 중 클릭 잠금
    navigating: false, // 페이지 이동 시작됨 (중복 이동 방지)
    debug: false,
    token: 0, // 진행 중인 전환을 무효화할 때 증가
    issues: [], // 설정 검사 결과
  };
  const sceneEls = {};
  const dom = {};

  /* =======================================================================
     1. 설정 적용
     ======================================================================= */
  function resolveDebug() {
    let enabled = !!CONFIG.debug;
    const options = CONFIG.debugOptions || {};
    if (options.allowUrlOverride !== false) {
      const value = new URLSearchParams(window.location.search).get("debug");
      if (value === "1" || value === "true") enabled = true;
      if (value === "0" || value === "false") enabled = false;
    }
    return enabled;
  }

  function applyStage() {
    const stage = CONFIG.stage || {};
    root.style.setProperty("--stage-w", stage.width || 1920);
    root.style.setProperty("--stage-h", stage.height || 1080);
    root.dataset.stageFit = stage.fit === "cover" ? "cover" : "contain";
  }

  /** config.motion 의 값을 CSS 변수로 전달  예) door.duration → --door-duration: 1200ms */
  const CSS_UNITS = {
    duration: "ms",
    delay: "ms",
    blur: "px",
    travel: "%",
    originX: "%",
    originY: "%",
  };
  const kebab = (text) => text.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

  function applyMotion() {
    const groups = CONFIG.motion || {};
    root.classList.toggle("is-reduced-motion", YEPP.isReducedMotion());
    Object.keys(groups).forEach((group) => {
      if (
        group === "reduced" ||
        !groups[group] ||
        typeof groups[group] !== "object"
      )
        return;
      const values = YEPP.motion(group);
      Object.keys(values).forEach((key) => {
        const value = values[key];
        const css =
          typeof value === "number"
            ? `${value}${CSS_UNITS[key] || ""}`
            : String(value);
        root.style.setProperty(`--${kebab(group)}-${kebab(key)}`, css); // 예) introHero.logoScale → --intro-hero-logo-scale
      });
    });
  }

  /* =======================================================================
     2. 레이어 좌표 · 리소스 연결
     data-rect="interior.door"   → CONFIG.layout.interior.door
     data-asset="interior.doorLeft" → CONFIG.assets.interior.doorLeft
     ======================================================================= */
  function bindLayout() {
    utils.qsa("[data-rect]").forEach((el) => {
      const rect = utils.getPath(CONFIG.layout, el.dataset.rect);
      if (!rect) {
        console.warn(
          `[YEPP] config.js layout.${el.dataset.rect} 값이 없습니다.`,
        );
        return;
      }
      utils.applyRect(el, rect);
    });
  }

  function bindAssets() {
    utils.qsa("[data-asset]").forEach((el) => {
      const src = utils.getPath(CONFIG.assets, el.dataset.asset);
      const poster = el.dataset.posterAsset
        ? utils.getPath(CONFIG.assets, el.dataset.posterAsset)
        : undefined;
      utils.bindMedia(el, src, { poster });
    });
  }

  /* =======================================================================
     3. 장면 상태
     ======================================================================= */
  function call(controller, method, arg) {
    if (!controller || typeof controller[method] !== "function") return;
    try {
      controller[method](arg);
    } catch (err) {
      console.error(`[YEPP] 장면 ${method}() 실행 중 오류`, err);
    }
  }

  /** 한 장면만 보이고 조작 가능하게. 나머지는 숨김 + inert (클릭 · 포커스 차단) */
  function activate(id, via) {
    const from = state.scene;
    Object.keys(sceneEls).forEach((sid) => {
      const el = sceneEls[sid];
      const isCurrent = sid === id;
      el.classList.toggle("is-active", isCurrent);
      el.inert = !isCurrent;
      if (isCurrent) el.removeAttribute("aria-hidden");
      else el.setAttribute("aria-hidden", "true");
    });
    state.scene = id;
    root.dataset.scene = id;
    events.emit("scenechange", { from, to: id, via });
    if (via === "transition")
      utils.announce(sceneEls[id].getAttribute("aria-label"));
  }

  function lock() {
    state.locked = true;
    root.classList.add("is-locked");
    events.emit("lockchange", { locked: true });
  }

  function unlock() {
    state.locked = false;
    root.classList.remove("is-locked");
    events.emit("lockchange", { locked: false });
  }

  /**
   * 다른 장면으로 이동합니다.
   * @param {string} toId                 'intro' | 'interior'
   * @param {{transition?: string, options?: object}} [options]
   *        transition: 등록된 전환 이름 ('cut' | 'fade' | 'entrance' …)
   * @returns {Promise<boolean>} 실제로 이동했으면 true
   */
  async function goTo(toId, options) {
    const opts = options || {};
    const name = opts.transition || "cut";
    const toEl = sceneEls[toId];
    if (!toEl) {
      console.warn(`[YEPP] 없는 장면입니다: ${toId}`);
      return false;
    }
    // 전환 중 · 이동 중 · 같은 장면이면 무시 (빠른 연속 클릭 방지)
    if (state.locked || state.navigating || toId === state.scene) return false;

    const fromId = state.scene;
    const fromEl = sceneEls[fromId];
    const token = ++state.token;
    lock();
    events.emit("transitionstart", { name, from: fromId, to: toId });
    call(YEPP.scenes[toId], "prepare");

    let cleanup = null;
    const transition = YEPP.transitions[name];
    if (name !== "cut" && !transition)
      console.warn(
        `[YEPP] 등록되지 않은 전환입니다: ${name} — 즉시 전환합니다.`,
      );

    if (fromEl && transition && name !== "cut") {
      fromEl.inert = true;
      fromEl.classList.add("is-over"); // 이전 장면: 위에서 사라짐
      toEl.classList.add("is-under"); // 다음 장면: 아래에 미리 깔림 (아직 조작 불가)
      try {
        cleanup = await transition(
          { fromEl, toEl, fromId, toId },
          opts.options,
        );
      } catch (err) {
        console.error(
          `[YEPP] '${name}' 전환 중 오류 — 전환 없이 이동합니다.`,
          err,
        );
      }
      if (token !== state.token) return false; // 전환 도중 초기화(개발 모드 이동 · 뒤로 가기)됨
    }

    call(YEPP.scenes[fromId], "leave");
    activate(toId, "transition");
    if (fromEl) {
      // 이전 장면이 숨겨진 뒤, 확대 · 블러 · 페이드 상태를 전환 효과 없이 원래대로
      utils.withoutTransition(fromEl, () => {
        fromEl.classList.remove("is-over");
        if (typeof cleanup === "function") cleanup();
      });
    }
    toEl.classList.remove("is-under");
    unlock();
    events.emit("transitioncomplete", { name, from: fromId, to: toId });
    call(YEPP.scenes[toId], "enter", { via: "transition" });
    return true;
  }

  /**
   * 전환 없이 특정 장면으로 즉시 이동하며 모든 상태를 초기화합니다.
   * (최초 진입, 메인 복귀, 뒤로 가기 복원, 개발 모드 이동에서 사용)
   * 초기화 항목: 층 선택 · 문 위치 · 애니메이션 · 클릭 잠금 · 전환 효과 · 이동 상태
   */
  function jump(toId, via) {
    const target = sceneEls[toId] ? toId : "intro";
    state.token += 1;
    state.navigating = false;

    Object.keys(sceneEls).forEach((sid) => {
      const el = sceneEls[sid];
      utils.withoutTransition(el, () => {
        el.classList.remove("is-over", "is-under", "is-fade-out");
        el.style.removeProperty("--fade-duration");
        el.style.removeProperty("--fade-easing");
      });
    });
    Object.keys(YEPP.scenes).forEach((sid) => call(YEPP.scenes[sid], "reset"));
    Object.keys(YEPP.scenes).forEach((sid) => {
      if (sid !== target) call(YEPP.scenes[sid], "leave");
    });

    unlock();
    events.emit("reset", { scene: target, via });
    activate(target, via);
    call(YEPP.scenes[target], "enter", { via });
  }

  /* =======================================================================
     4. 기본 전환 효과
     ======================================================================= */
  YEPP.registerTransition("cut", async () => null);

  /** 공통 페이드: 이전 장면이 투명해지며 아래 장면이 드러남 */
  YEPP.registerTransition("fade", async ({ fromEl }, options) => {
    const m = Object.assign({}, YEPP.motion("fade"), options);
    fromEl.style.setProperty("--fade-duration", `${m.duration}ms`);
    if (m.easing) fromEl.style.setProperty("--fade-easing", m.easing);
    utils.reflow(fromEl);
    fromEl.classList.add("is-fade-out");
    await utils.waitForTransition(fromEl, {
      property: "opacity",
      duration: m.duration,
    });
    return () => {
      fromEl.classList.remove("is-fade-out");
      fromEl.style.removeProperty("--fade-duration");
      fromEl.style.removeProperty("--fade-easing");
    };
  });

  /* =======================================================================
     5. 프로젝트 페이지 이동 (Scene 06)
     ======================================================================= */

  /** 이동 전에 현재 주소를 ?scene=interior 로 바꿔 두면, 뒤로 가기로 돌아왔을 때 내부 화면으로 복귀 */
  function rememberReturnScene() {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get("scene") === "interior") return;
      url.searchParams.set("scene", "interior");
      window.history.replaceState(window.history.state, "", url.href);
    } catch (err) {
      /* file:// 등 일부 환경에서는 주소 변경이 막힐 수 있음 — 이동에는 영향 없음 */
    }
  }

  /** 층 링크로 쓸 수 있는 주소: 저장소 안 상대 경로 또는 배포된 사이트의 전체 주소(http/https) */
  function isProjectLink(path) {
    return (
      utils.isRelativePath(path) ||
      /^https?:\/\/[^\s]+$/i.test(String(path || "").trim())
    );
  }

  function leaveTo(project) {
    rememberReturnScene();
    window.location.assign(project.path); // 현재 탭에서 이동
  }

  /**
   * 선택한 층의 웹사이트로 이동합니다. 문 열림 애니메이션이 끝난 뒤 elevator.js 가 호출합니다.
   * 개발 모드 + holdNavigation 이면 이동하지 않고 '이동 예정 경로' 패널을 띄웁니다.
   */
  function navigateTo(project) {
    if (!project || state.navigating) return false; // 중복 이동 방지
    state.navigating = true;
    if (!isProjectLink(project.path)) {
      console.warn(
        `[YEPP] ${project.floor}층 path 가 상대 경로나 https 주소가 아닙니다: ${project.path}`,
      );
    }
    const hold =
      state.debug &&
      !!(CONFIG.debugOptions && CONFIG.debugOptions.holdNavigation);
    events.emit("navigate", { project, held: hold });
    if (!hold) leaveTo(project);
    return true;
  }

  /* =======================================================================
     6. 초기 화면 · 메인 복귀 · 뒤로 가기
     ======================================================================= */

  /** ?scene=interior → 인트로를 생략하고 엘리베이터 내부로 진입 */
  function resolveInitialScene() {
    const requested = new URLSearchParams(window.location.search).get("scene");
    return requested && sceneEls[requested] ? requested : "intro";
  }

  /** 브라우저 뒤로 가기로 캐시된 페이지가 복원될 때 (문이 열린 상태 그대로 돌아오는 것 방지) */
  function onPageShow(e) {
    if (e.persisted) jump(resolveInitialScene(), "restore");
  }

  /* =======================================================================
     7. 설정 검사 (콘솔 경고 · 개발 모드 패널 표시)
     ======================================================================= */
  function collectPaths(obj, prefix, out) {
    Object.keys(obj || {}).forEach((key) => {
      const value = obj[key];
      const name = `${prefix}.${key}`;
      if (value && typeof value === "object") collectPaths(value, name, out);
      else if (typeof value === "string") out.push([name, value]);
    });
    return out;
  }

  function validate() {
    const issues = [];
    if (typeof PROJECTS === "undefined" || !Array.isArray(PROJECTS)) {
      issues.push("projects.js 의 PROJECTS 를 찾을 수 없습니다.");
    } else {
      const seen = new Set();
      PROJECTS.forEach((p, i) => {
        const tag = `projects.js ${i + 1}번째 항목`;
        if (typeof p.floor !== "number")
          issues.push(`${tag}: floor 가 숫자가 아닙니다.`);
        if (seen.has(p.floor))
          issues.push(`${tag}: ${p.floor}층이 중복되었습니다.`);
        seen.add(p.floor);
        if (!isProjectLink(p.path))
          issues.push(
            `${tag}: path 는 상대 경로 또는 https 주소여야 합니다 (${p.path}).`,
          );
        if (p.preview && !utils.isRelativePath(p.preview))
          issues.push(`${tag}: preview 는 상대 경로여야 합니다.`);
      });
    }
    collectPaths(CONFIG.assets, "assets", []).forEach(([name, path]) => {
      if (!utils.isRelativePath(path))
        issues.push(`config.js ${name}: 상대 경로여야 합니다 (${path}).`);
    });
    // 사진 속 버튼 좌표 ↔ 프로젝트 층 대조
    const rects = (CONFIG.floorButtons && CONFIG.floorButtons.rects) || {};
    const covers = (CONFIG.floorButtons && CONFIG.floorButtons.covers) || {};
    const projectFloors = new Set(
      (typeof PROJECTS !== "undefined" && Array.isArray(PROJECTS)
        ? PROJECTS
        : []
      ).map((p) => p.floor),
    );
    projectFloors.forEach((floor) => {
      if (covers[floor])
        issues.push(
          `${floor}층: projects.js 에 프로젝트가 있지만 버튼을 가리도록 설정되어(floorButtons.covers) 클릭 영역을 만들지 않았습니다.`,
        );
      else if (!rects[floor])
        issues.push(
          `${floor}층: 사진 속 버튼 좌표(floorButtons.rects)가 없어 버튼을 만들지 않았습니다.`,
        );
    });
    Object.keys(rects).forEach((key) => {
      if (!projectFloors.has(Number(key)) && !covers[key])
        issues.push(
          `${key}층: 사진에는 버튼이 있지만 projects.js 에 프로젝트가 없어 클릭 영역을 만들지 않았습니다. (가리려면 floorButtons.covers 에 추가)`,
        );
    });
    issues.forEach((msg) => console.warn(`[YEPP] ${msg}`));
    state.issues = issues;
  }

  /* =======================================================================
     8. 개발 모드 (CONFIG.debug)
     화면 요소는 debug 일 때만 생성되며, 스타일은 html.is-debug 아래에만 적용됩니다.
     ======================================================================= */
  const DOOR_END = {
    event: "transitionend",
    cancel: "transitioncancel",
    timeout: "대체 타이머",
    instant: "즉시(지속시간 0)",
  };
  const MEDIA_STATUS = {
    loaded: "리소스 있음",
    fallback: "포스터로 대체",
    missing: "없음 → 플레이스홀더",
    pending: "불러오는 중",
  };

  const Debug = {
    el: null,
    f: {},
    phase: null,
    held: null,

    init() {
      const options = CONFIG.debugOptions || {};
      root.classList.toggle("show-labels", options.showLabels !== false);
      this.build();
      utils.qsa("[data-layer]").forEach((el) => this.label(el));

      events.on("scenechange", () => this.render());
      events.on("lockchange", () => this.render());
      events.on("motionchange", () => this.render());
      events.on("mediastate", ({ el }) => {
        this.label(el);
        this.renderLayers();
        this.renderSource();
      });
      events.on("buttonimages", () => this.renderLayers());
      events.on("transitionstart", ({ name }) => {
        this.phase =
          {
            entrance: "Scene 02 · 공간 진입 전환 중",
          }[name] || `전환 중 (${name})`;
        this.render();
      });
      events.on("transitioncomplete", () => {
        this.phase = null;
        this.render();
      });
      events.on("floorselect", ({ floor, project }) => {
        this.phase = "Scene 05 · 층 선택됨";
        this.f.floor.textContent = `${floor}층 · ${project.name} (${project.id})`;
        this.f.path.textContent = `${project.path}${project.confirmed ? "" : "  [미확인 주소]"}`;
        this.f.door.textContent = "—";
        this.render();
      });
      events.on("dooropen", () => {
        this.phase = "Scene 05 · 문 열리는 중";
        this.render();
      });
      events.on("doorsopened", ({ endedBy }) => {
        this.f.door.textContent = `문: ${(endedBy || []).map((how) => DOOR_END[how] || how).join(" / ")}`;
        this.render();
      });
      events.on("divestart", () => {
        this.phase = "Scene 05 · 문 안으로 빨려 들어가는 중";
        this.render();
      });
      events.on("diveend", ({ endedBy }) => {
        this.phase = "Scene 05 · 진입 완료";
        this.f.door.textContent = `${this.f.door.textContent} · 진입: ${DOOR_END[endedBy] || endedBy}`;
        this.render();
      });
      events.on("divepreview", ({ on }) => {
        const btn = utils.qs('[data-debug-action="dive-preview"]', this.el);
        if (btn) btn.setAttribute("aria-pressed", String(on));
        this.phase = on ? "확대 끝 화면 미리보기 (블러 · 페이드 제외)" : null;
        this.render();
      });
      events.on("navigate", ({ project, held }) => {
        if (held) this.showHold(project);
        this.render();
      });
      events.on("reset", () => {
        this.phase = null;
        this.hideHold();
        this.f.floor.textContent = "—";
        this.f.path.textContent = "—";
        this.f.door.textContent = "—";
        this.render();
      });

      dom.app.addEventListener("pointerover", (e) => this.hover(e));
      window.addEventListener("resize", () => this.renderStage());
    },

    build() {
      const hud = document.createElement("aside");
      hud.className = "debug-hud";
      hud.setAttribute("aria-label", "개발 모드 테스트 패널");
      hud.innerHTML = `
        <div class="debug-hud__head">
          <strong>DEV</strong>
          <span data-debug="scene"></span>
          <button type="button" data-debug-action="collapse" aria-expanded="true">접기</button>
        </div>
        <div class="debug-hud__body">
          <dl class="debug-hud__rows">
            <dt>상태</dt><dd data-debug="status"></dd>
            <dt>선택 층</dt><dd data-debug="floor">—</dd>
            <dt>연결 경로</dt><dd data-debug="path">—</dd>
            <dt>전환 종료</dt><dd data-debug="door">—</dd>
            <dt>확대 중심</dt><dd data-debug="dive">—</dd>
            <dt>클릭 영역</dt><dd data-debug="hover">클릭 영역에 마우스를 올리면 좌표 표시</dd>
            <dt>장면 상자</dt><dd data-debug="stage"></dd>
            <dt>원본 해상도</dt><dd data-debug="source">—</dd>
            <dt>동작 줄이기</dt><dd data-debug="motion"></dd>
          </dl>
          <ul class="debug-hud__layers" data-debug="layers"></ul>
          <div class="debug-hud__actions">
            <button type="button" data-debug-goto="intro">01 인트로</button>
            <button type="button" data-debug-goto="interior">04 내부</button>
            <button type="button" data-debug-action="reset">현재 장면 초기화</button>
            <button type="button" data-debug-action="dive-preview" aria-pressed="false">확대 끝 화면</button>
            <button type="button" data-debug-action="labels">라벨</button>
            <button type="button" data-debug-action="motion">동작 줄이기 전환</button>
          </div>
          <div class="debug-hud__hold" data-debug="hold" hidden>
            <p>문 안으로 진입 완료 · 이동 예정 경로 (개발 모드라 이동을 보류함)</p>
            <code data-debug="hold-path"></code>
            <p class="debug-hud__warn" data-debug="hold-note"></p>
            <div class="debug-hud__actions">
              <button type="button" data-debug-action="go">이 경로로 이동</button>
              <button type="button" data-debug-action="back">문 닫고 다시 선택</button>
            </div>
          </div>
          <p class="debug-hud__warn" data-debug="issues" hidden></p>
          <p class="debug-hud__hint">최종 화면 확인: 주소 뒤에 ?debug=0 · 원래대로 ?debug=1</p>
        </div>`;
      document.body.appendChild(hud);
      this.el = hud;
      utils.qsa("[data-debug]", hud).forEach((node) => {
        this.f[node.dataset.debug] = node;
      });

      // 좁은 화면(모바일)에서는 장면을 가리지 않도록 접힌 상태로 시작
      if (window.innerWidth < 720) {
        hud.classList.add("is-collapsed");
        const toggle = utils.qs('[data-debug-action="collapse"]', hud);
        toggle.textContent = "펼치기";
        toggle.setAttribute("aria-expanded", "false");
      }

      if (state.issues.length) {
        this.f.issues.hidden = false;
        this.f.issues.textContent = `설정 경고 ${state.issues.length}건 — ${state.issues.slice(0, 3).join(" / ")}${state.issues.length > 3 ? " … (콘솔 확인)" : ""}`;
      }

      hud.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;
        if (btn.dataset.debugGoto) return jump(btn.dataset.debugGoto, "jump");
        switch (btn.dataset.debugAction) {
          case "collapse": {
            const collapsed = hud.classList.toggle("is-collapsed");
            btn.textContent = collapsed ? "펼치기" : "접기";
            btn.setAttribute("aria-expanded", String(!collapsed));
            break;
          }
          case "reset":
            jump(state.scene, "jump");
            break;
          case "labels":
            root.classList.toggle("show-labels");
            this.render();
            break;
          case "motion": {
            // OS 설정 따름 → 강제 켬 → 강제 끔 → OS 설정 따름
            const order = [null, true, false];
            const current = YEPP.getReducedMotionOverride();
            YEPP.setReducedMotionOverride(
              order[(order.indexOf(current) + 1) % order.length],
            );
            break;
          }
          case "dive-preview":
            if (state.scene !== "interior") jump("interior", "jump");
            if (YEPP.elevator && !state.locked) YEPP.elevator.previewDive();
            break;
          case "go":
            if (this.held) leaveTo(this.held);
            break;
          case "back":
            jump("interior", "jump");
            break;
          default:
        }
      });
    },

    label(el) {
      if (
        !el ||
        !el.dataset ||
        !el.dataset.layer ||
        el.classList.contains("layer-slot")
      )
        return;
      const lines = [el.dataset.layer];
      if (el.classList.contains("media")) {
        // 라벨에는 파일명만 (전체 경로는 테스트 패널의 레이어 목록에 표시)
        const configured = el.dataset.asset
          ? utils.getPath(CONFIG.assets, el.dataset.asset)
          : "";
        const shown = el.dataset.mediaSrc;
        const file = (path) => String(path).split("/").pop();
        const size = this.naturalSize(el);
        lines.push(
          configured
            ? `${file(configured)}${size ? ` · 원본 ${size.w}×${size.h}` : ""}`
            : "(경로 미지정)",
        );
        if (shown && shown !== configured)
          lines.push(`→ 표시 중: ${file(shown)}`);
      }
      if (
        el.matches(".hotspot, .door-area, .analysis-area") &&
        el.dataset.rectText
      ) {
        lines.push(`${el.dataset.rectText} (%)`);
      }
      el.dataset.debugLabel = lines.join("\n");
    },

    statusText() {
      if (state.navigating)
        return this.held
          ? "Scene 06 · 이동 보류 (개발 모드)"
          : "Scene 06 · 페이지 이동 중";
      if (this.phase)
        return `${this.phase}${state.locked ? " · 클릭 잠금" : ""}`;
      return state.locked ? "클릭 잠금" : "대기 · 클릭 가능";
    },

    render() {
      if (!this.el) return;
      this.f.scene.textContent = SCENE_NAMES[state.scene] || state.scene || "—";
      this.f.status.textContent = this.statusText();
      const override = YEPP.getReducedMotionOverride();
      this.f.motion.textContent = `${YEPP.isReducedMotion() ? "켜짐" : "꺼짐"} (${override === null ? "OS 설정 따름" : "개발 모드에서 강제"})`;
      utils
        .qs('[data-debug-action="labels"]', this.el)
        .setAttribute(
          "aria-pressed",
          String(root.classList.contains("show-labels")),
        );
      this.renderStage();
      this.renderLayers();
    },

    renderStage() {
      const stage = utils.qs("#stage");
      if (!stage || !this.f.stage) return;
      const box = stage.getBoundingClientRect();
      const s = CONFIG.stage;
      this.f.stage.textContent = `기준 ${s.width}×${s.height} · ${root.dataset.stageFit} · 현재 ${Math.round(box.width)}×${Math.round(box.height)}px`;
      this.renderSource(box);
      this.renderDive();
    },

    renderDive() {
      if (!this.f.dive || !YEPP.elevator || !YEPP.elevator.diveParams) return;
      const p = YEPP.elevator.diveParams();
      const n = (v, d = 2) =>
        Number(v)
          .toFixed(d)
          .replace(/\.?0+$/, "");
      this.f.dive.textContent =
        `x ${n(p.originX)}% · y ${n(p.originY)}%${p.autoOrigin ? " (문 영역 중심)" : ""} · 배율 ${n(p.scale)}×` +
        (p.autoScale
          ? ` (문이 화면을 채우는 ${n(p.fill)}× × ${n(p.overshoot)})`
          : "") +
        ` · ${p.duration}ms`;
    },

    /** 이미지 · 영상 원본 크기 (불러오기 전이면 null) */
    naturalSize(el) {
      const media =
        el && utils.qs("img:not([hidden]), video:not([hidden])", el);
      if (!media || el.dataset.mediaState === "missing") return null;
      const w = media.naturalWidth || media.videoWidth;
      const h = media.naturalHeight || media.videoHeight;
      return w && h ? { w, h } : null;
    },

    /** 현재 장면의 기준 이미지(배경) — 원본 크기 · 실제 표시 크기 · 배율 · 비율 일치 여부 */
    sceneSource() {
      const sceneEl = sceneEls[state.scene];
      if (!sceneEl) return null;
      const el = utils.qs(
        '.media[data-rect$=".background"], .media[data-rect$=".video"]',
        sceneEl,
      );
      const size = this.naturalSize(el);
      if (!size) return null;
      return {
        el,
        file: (el.dataset.mediaSrc || "").split("/").pop(),
        ...size,
      };
    },

    renderSource(box) {
      if (!this.f.source) return;
      const src = this.sceneSource();
      if (!src) {
        this.f.source.textContent = "이 장면의 기준 이미지 없음 (플레이스홀더)";
        return;
      }
      const stageBox = box || utils.qs("#stage").getBoundingClientRect();
      const s = CONFIG.stage;
      const diff =
        Math.abs(src.w / src.h - s.width / s.height) / (s.width / s.height);
      this.f.source.textContent =
        `${src.file} ${src.w}×${src.h} → 표시 ${Math.round(stageBox.width)}×${Math.round(stageBox.height)}px (×${(stageBox.width / src.w).toFixed(2)})` +
        (diff > 0.005
          ? ` · ⚠ 장면 비율(${s.width}:${s.height})과 다름 → config.stage 수정 필요`
          : " · 비율 일치");
    },

    layerStatus(el) {
      if (el.classList.contains("layer-slot")) return "빈 자리";
      if (el.classList.contains("media")) {
        const size = this.naturalSize(el);
        return `${MEDIA_STATUS[el.dataset.mediaState || "pending"] || ""}${size ? ` · ${size.w}×${size.h}` : ""}`;
      }
      if (el.classList.contains("floor-hits")) {
        const total = Object.keys(
          (CONFIG.floorButtons && CONFIG.floorButtons.rects) || {},
        ).length;
        const hidden = Object.keys(
          (CONFIG.floorButtons && CONFIG.floorButtons.covers) || {},
        );
        return `버튼 ${el.children.length}개 (사진 속 버튼 ${total}개${hidden.length ? ` · ${hidden.join(", ")}층 가림` : ""})`;
      }
      if (el.classList.contains("floor-covers")) {
        const shown = utils
          .qsa(".floor-cover:not([hidden])", el)
          .map((c) => `${c.dataset.floor}층`);
        return shown.length
          ? `${shown.join(", ")} 버튼을 바로 위 빈 판(같은 사진)으로 덮음`
          : "가린 버튼 없음";
      }
      if (el.classList.contains("floor-lights")) {
        const d = CONFIG.assets.interior.buttonDefault
          ? el.classList.contains("has-default-image")
            ? "있음"
            : "없음"
          : "표시 안 함";
        const a = el.classList.contains("has-active-image")
          ? "있음"
          : "없음 → 개발 모드에서만 회색";
        return `default ${d} · active ${a}`;
      }
      if (el.classList.contains("analysis-area"))
        return `분석 영역 · ${el.dataset.rectText || ""}`;
      return el.dataset.rectText || "";
    },

    renderLayers() {
      const list = this.f.layers;
      const sceneEl = sceneEls[state.scene];
      if (!list || !sceneEl) return;
      const items = utils.qsa("[data-layer]", sceneEl).map((el) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        const status = document.createElement("span");
        name.textContent = el.dataset.layer;
        status.textContent = this.layerStatus(el);
        li.append(name, status);
        if (el.classList.contains("media")) {
          const path = document.createElement("small");
          path.textContent =
            el.dataset.mediaSrc ||
            utils.getPath(CONFIG.assets, el.dataset.asset) ||
            "(경로 미지정)";
          li.append(path);
        }
        return li;
      });
      list.replaceChildren(...items);
    },

    hover(e) {
      const target =
        e.target && e.target.closest
          ? e.target.closest(".hotspot, .floor-hit")
          : null;
      if (!target || !this.f.hover) return;
      // 원본 이미지 픽셀로도 표시 (사진에서 직접 측정한 값과 비교용)
      const src = this.sceneSource();
      const r = ["x", "y", "w", "h"].map((k) =>
        parseFloat(getComputedStyle(target).getPropertyValue(`--layer-${k}`)),
      );
      const px =
        src && r.every((v) => !Number.isNaN(v))
          ? ` · 원본 ${src.file} 기준 x ${((r[0] / 100) * src.w).toFixed(1)} y ${((r[1] / 100) * src.h).toFixed(1)} · ${((r[2] / 100) * src.w).toFixed(1)}×${((r[3] / 100) * src.h).toFixed(1)}px`
          : "";
      if (target.classList.contains("floor-hit")) {
        const project = (PROJECTS || []).find(
          (p) => String(p.floor) === target.dataset.floor,
        );
        this.f.hover.textContent = `${target.dataset.floor}층 버튼 · ${target.dataset.rectText} (장면 기준 %)${px}`;
        // 층을 고르기 전에는 마우스를 올린 층의 연결 예정 경로를 보여 줌
        if (project && !state.locked)
          this.f.path.textContent = `${project.path}${project.confirmed ? "" : "  [미확인 주소]"}  (마우스 위치)`;
      } else {
        this.f.hover.textContent = `${target.dataset.layer} · ${target.dataset.rectText} (장면 기준 %)${px}`;
      }
    },

    showHold(project) {
      this.held = project;
      this.f.hold.hidden = false;
      this.f["hold-path"].textContent = project.path;
      this.f["hold-note"].textContent = project.confirmed
        ? ""
        : "확인되지 않은 주소입니다. 주소가 틀리면 이동 시 404 페이지가 열립니다.";
    },

    hideHold() {
      this.held = null;
      if (this.f.hold) this.f.hold.hidden = true;
    },
  };

  /* =======================================================================
     공개 API — intro.js / elevator.js 에서 사용
     ======================================================================= */
  YEPP.app = {
    get scene() {
      return state.scene;
    },
    get debug() {
      return state.debug;
    },
    isLocked: () => state.locked,
    isNavigating: () => state.navigating,
    lock,
    unlock,
    goTo,
    jump,
    navigateTo,
    sceneElement: (id) => sceneEls[id] || null,
  };

  /* =======================================================================
     시작
     ======================================================================= */
  function boot() {
    dom.app = utils.qs("#app");
    utils.qsa(".scene[data-scene]").forEach((el) => {
      sceneEls[el.dataset.scene] = el;
    });

    state.debug = resolveDebug();
    root.classList.toggle("is-debug", state.debug);

    applyStage();
    applyMotion();
    events.on("motionchange", applyMotion);

    bindLayout();
    bindAssets();
    validate();

    // 각 장면 초기화 (intro.js, elevator.js 에서 등록)
    Object.keys(sceneEls).forEach((id) =>
      call(YEPP.scenes[id], "init", sceneEls[id]),
    );

    if (state.debug) Debug.init();

    window.addEventListener("pageshow", onPageShow);
    jump(resolveInitialScene(), "boot");
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
