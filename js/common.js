/* =========================================================================
   2026 YEPP · js/common.js
   담당: C (구조·통합)

   모든 스크립트가 함께 쓰는 전역 객체 YEPP 를 만듭니다.
     YEPP.utils        공통 유틸리티 (좌표 적용, 이미지/영상 로딩, 애니메이션 종료 대기 …)
     YEPP.events       공통 이벤트 (on / emit)
     YEPP.registerScene(id, controller)        장면 등록  (intro.js, elevator.js 에서 사용)
     YEPP.registerTransition(name, fn)         전환 효과 등록
     YEPP.motion(group)                        애니메이션 설정값 (동작 줄이기 반영)
     YEPP.app          장면 상태 관리 — main.js 에서 채웁니다.
   사용법은 README.md '공통 API' 항목을 참고하세요.
   ========================================================================= */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     DOM
     --------------------------------------------------------------------- */
  const qs = (selector, scope) => (scope || document).querySelector(selector);
  const qsa = (selector, scope) =>
    Array.from((scope || document).querySelectorAll(selector));

  /** 'a.b.c' 형태의 키로 객체 안의 값을 읽습니다. */
  function getPath(obj, path) {
    return String(path)
      .split(".")
      .reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
  }

  /** 강제 리플로우: 클래스 변경 직후 CSS 전환이 확실히 시작되도록 할 때 사용 */
  function reflow(el) {
    return el ? el.offsetWidth : 0;
  }

  /** config.js 의 CONFIG (const 전역은 window 속성이 아니므로 직접 확인) */
  const getConfig = () => (typeof CONFIG !== "undefined" ? CONFIG : {});

  const wait = (ms) =>
    new Promise((resolve) => setTimeout(resolve, Math.max(0, ms || 0)));
  const nextFrame = () =>
    new Promise((resolve) => requestAnimationFrame(() => resolve()));

  /* ---------------------------------------------------------------------
     좌표 (단위 %)
     요소에 --layer-x/y/w/h CSS 변수를 넣고, common.css 의 .layer 가 이를 사용합니다.
     --------------------------------------------------------------------- */
  const round = (n) => Math.round(Number(n) * 100) / 100;

  function rectText(rect) {
    if (!rect) return "";
    return `x ${round(rect.x)} · y ${round(rect.y)} · w ${round(rect.w)} · h ${round(rect.h)}`;
  }

  function applyRect(el, rect) {
    if (!el || !rect) return;
    ["x", "y", "w", "h"].forEach((key) => {
      if (typeof rect[key] === "number")
        el.style.setProperty(`--layer-${key}`, rect[key]);
    });
    el.dataset.rectText = rectText(rect);
  }

  /* ---------------------------------------------------------------------
     이미지 · 영상 로딩
     wrapper 요소(.media) 안의 <img> 또는 <video> 에 경로를 넣고 결과 상태를 클래스로 표시합니다.
       is-loaded   : 정상 로딩
       is-fallback : 영상 실패 → 포스터 이미지로 대체
       is-missing  : 파일 없음 → 회색 플레이스홀더 (common.css)
     --------------------------------------------------------------------- */
  const MEDIA_STATES = ["is-loaded", "is-fallback", "is-missing"];
  const basename = (path) => (path ? String(path).split("/").pop() : "");

  /**
   * 배포 버전 — index.html 의 <script src="js/config.js?v=…"> 에 적은 값
   * 이미지 · 영상 주소에도 같은 값을 붙여, 배포 직후 브라우저에 남아 있던 예전 파일과 섞이지 않게 합니다.
   * (GitHub Pages 는 파일을 10분 동안 캐시하므로, 같은 이름으로 교체한 사진이 예전 것으로 보일 수 있음)
   * 화면 표시용 경로(dataset.mediaSrc · 개발 모드 라벨)에는 붙이지 않습니다.
   */
  const ASSET_VERSION = (() => {
    const script = qs('script[src*="js/config.js"]');
    if (!script) return "";
    try {
      return new URL(script.src, location.href).searchParams.get("v") || "";
    } catch (e) {
      return "";
    }
  })();

  function versioned(src) {
    if (!src || !ASSET_VERSION) return src;
    return `${src}${String(src).includes("?") ? "&" : "?"}v=${encodeURIComponent(ASSET_VERSION)}`;
  }

  function setMediaState(el, state, src) {
    el.classList.remove(...MEDIA_STATES);
    if (state) el.classList.add(`is-${state}`);
    el.dataset.mediaState = state || "pending";
    el.dataset.mediaSrc = src || "";
    el.dataset.mediaFile = basename(src) || "경로 미지정";
    emit("mediastate", { el, state: state || "pending", src: src || "" });
  }

  /** 이미지 파일이 존재하는지 확인 (같은 경로는 한 번만 확인) */
  const probeCache = new Map();
  function probeImage(src) {
    if (!src) return Promise.resolve(false);
    if (!probeCache.has(src)) {
      probeCache.set(
        src,
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = versioned(src);
        }),
      );
    }
    return probeCache.get(src);
  }

  /**
   * wrapper 안의 <img>/<video> 에 리소스를 연결합니다.
   * @param {HTMLElement} el      .media 요소
   * @param {string|null} src     리소스 경로 (config.js)
   * @param {{poster?: string}} [options]  영상 실패 시 대체할 포스터 경로
   * @returns {Promise<'loaded'|'fallback'|'missing'|'stale'>}
   */
  function bindMedia(el, src, options) {
    const opts = options || {};
    const token = (el._mediaToken = (el._mediaToken || 0) + 1);
    const video = qs("video", el);
    const img = qs("img:not([data-media-fallback])", el);
    const fallbackImg = qs("img[data-media-fallback]", el);

    setMediaState(el, null, src);

    return new Promise((resolve) => {
      let settled = false;
      const done = (state, usedSrc) => {
        if (settled) return;
        settled = true;
        if (el._mediaToken !== token) return resolve("stale"); // 그 사이 다른 경로로 교체됨
        setMediaState(el, state, usedSrc);
        resolve(state);
      };

      if (!src) {
        done("missing", "");
        return;
      }

      if (video) {
        video.hidden = false;
        if (fallbackImg) fallbackImg.hidden = true;

        const cleanup = () => {
          video.removeEventListener("loadeddata", onReady);
          video.removeEventListener("error", onError);
        };
        const onReady = () => {
          cleanup();
          done("loaded", src);
        };
        const onError = () => {
          cleanup();
          video.hidden = true;
          probeImage(opts.poster).then((ok) => {
            if (ok && fallbackImg) {
              fallbackImg.src = versioned(opts.poster);
              fallbackImg.hidden = false;
              done("fallback", opts.poster);
            } else {
              done("missing", src);
            }
          });
        };

        video.addEventListener("loadeddata", onReady);
        video.addEventListener("error", onError);
        video.muted = true;
        video.defaultMuted = true;
        if (opts.poster) video.poster = versioned(opts.poster);
        video.src = versioned(src);
        return;
      }

      if (img) {
        img.onload = () => done("loaded", src);
        img.onerror = () => done("missing", src);
        img.src = versioned(src);
        return;
      }

      done("missing", src);
    });
  }

  /* ---------------------------------------------------------------------
     애니메이션 종료 처리
     --------------------------------------------------------------------- */

  /**
   * CSS transition 이 끝날 때까지 기다립니다.
   * transitionend 가 오지 않는 경우(탭 전환, 요소 숨김 등)를 대비해
   * duration + fallbackMargin 후에는 자동으로 끝난 것으로 처리합니다.
   * @returns {Promise<'event'|'cancel'|'timeout'|'instant'>}
   */
  function waitForTransition(el, options) {
    const opts = options || {};
    const duration = Number(opts.duration) || 0;
    const config = getConfig();
    const margin =
      typeof opts.margin === "number"
        ? opts.margin
        : (config.motion && config.motion.fallbackMargin) || 300;

    return new Promise((resolve) => {
      if (!el || duration <= 0) {
        requestAnimationFrame(() => resolve("instant"));
        return;
      }
      let settled = false;
      const finish = (how) => {
        if (settled) return;
        settled = true;
        el.removeEventListener("transitionend", onEnd);
        el.removeEventListener("transitioncancel", onCancel);
        clearTimeout(timer);
        resolve(how);
      };
      const matches = (e) =>
        e.target === el && (!opts.property || e.propertyName === opts.property);
      const onEnd = (e) => matches(e) && finish("event");
      const onCancel = (e) => matches(e) && finish("cancel");
      el.addEventListener("transitionend", onEnd);
      el.addEventListener("transitioncancel", onCancel);
      const timer = setTimeout(() => finish("timeout"), duration + margin);
    });
  }

  /** 전환 효과 없이 즉시 상태를 바꿉니다. (초기화 시 사용) */
  function withoutTransition(el, fn) {
    if (!el) return;
    el.classList.add("no-transition");
    try {
      fn();
    } finally {
      reflow(el);
      el.classList.remove("no-transition");
    }
  }

  /* ---------------------------------------------------------------------
     애니메이션 설정 · 동작 줄이기(prefers-reduced-motion)
     --------------------------------------------------------------------- */
  const reducedQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  let reducedOverride = null; // null = OS 설정을 따름 (개발 모드에서 강제 가능)

  function isReducedMotion() {
    if (reducedOverride !== null) return reducedOverride;
    return !!(reducedQuery && reducedQuery.matches);
  }

  /** 개발 모드 강제값 (null = OS 설정을 따름) */
  function getReducedMotionOverride() {
    return reducedOverride;
  }

  function setReducedMotionOverride(value) {
    reducedOverride = value === null ? null : !!value;
    emit("motionchange", {
      reduced: isReducedMotion(),
      override: reducedOverride,
    });
  }

  if (reducedQuery) {
    const onChange = () =>
      emit("motionchange", {
        reduced: isReducedMotion(),
        override: reducedOverride,
      });
    if (reducedQuery.addEventListener)
      reducedQuery.addEventListener("change", onChange);
    else if (reducedQuery.addListener) reducedQuery.addListener(onChange);
  }

  /** config.js 의 motion[group] 값 (동작 줄이기 설정이면 reduced 값으로 덮어씀) */
  function motion(group) {
    const all = getConfig().motion || {};
    const base = all[group] || {};
    const reduced =
      isReducedMotion() && all.reduced ? all.reduced[group] || {} : {};
    return Object.assign({}, base, reduced);
  }

  /* ---------------------------------------------------------------------
     공통 이벤트 — document 에 'yepp:이름' CustomEvent 로 전달됩니다.
     --------------------------------------------------------------------- */
  const PREFIX = "yepp:";

  function on(name, handler) {
    const listener = (e) => handler(e.detail || {}, e);
    document.addEventListener(PREFIX + name, listener);
    return () => document.removeEventListener(PREFIX + name, listener);
  }

  function emit(name, detail) {
    document.dispatchEvent(
      new CustomEvent(PREFIX + name, { detail: detail || {} }),
    );
  }

  /* ---------------------------------------------------------------------
     기타
     --------------------------------------------------------------------- */

  /** 상대 경로인지 확인 (http:, file:, C:, / 로 시작하는 경로는 false) */
  function isRelativePath(path) {
    if (typeof path !== "string" || !path.trim()) return false;
    if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(path)) return false;
    if (path.startsWith("/") || path.startsWith("\\")) return false;
    return true;
  }

  /** 스크린리더 안내 (index.html 의 #live-region) */
  function announce(message) {
    const region = document.getElementById("live-region");
    if (!region || !message) return;
    region.textContent = "";
    requestAnimationFrame(() => {
      region.textContent = message;
    });
  }

  /* ---------------------------------------------------------------------
     장면 · 전환 등록
     --------------------------------------------------------------------- */
  const scenes = {};
  const transitions = {};

  /**
   * 장면 컨트롤러 등록. 모든 메서드는 선택 사항입니다.
   *   init(sceneEl)   최초 1회 — 이벤트 연결, DOM 생성
   *   prepare()       전환 시작 직전 — 장면을 깨끗한 상태로
   *   enter({via})    장면 활성화 직후 — via: 'transition' | 'boot' | 'jump' | 'restore'
   *   leave()         다른 장면으로 넘어갈 때
   *   reset()         강제 초기화 (개발 모드 이동, 뒤로 가기 복원)
   */
  function registerScene(id, controller) {
    scenes[id] = controller || {};
  }

  /**
   * 전환 효과 등록.
   *   fn({ fromEl, toEl, fromId, toId }, options) → Promise<cleanup?>
   *   전환이 끝나면 resolve 하고, 원래 상태로 되돌리는 함수(cleanup)를 반환할 수 있습니다.
   *   cleanup 은 이전 장면이 숨겨진 뒤 '전환 효과 없이' 실행됩니다.
   */
  function registerTransition(name, fn) {
    transitions[name] = fn;
  }

  /* ---------------------------------------------------------------------
     공개
     --------------------------------------------------------------------- */
  window.YEPP = {
    utils: {
      qs,
      qsa,
      getPath,
      reflow,
      wait,
      nextFrame,
      rectText,
      applyRect,
      probeImage,
      bindMedia,
      versioned,
      waitForTransition,
      withoutTransition,
      isRelativePath,
      announce,
    },
    events: { on, emit },
    scenes,
    transitions,
    registerScene,
    registerTransition,
    motion,
    isReducedMotion,
    getReducedMotionOverride,
    setReducedMotionOverride,
    app: null, // main.js
  };
})();
