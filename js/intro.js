/* =========================================================================
   2026 YEPP · js/intro.js
   담당: A (인트로 · 공간 진입)

   Scene 01  히어로(어두운 호텔 → 호텔 위에 로고 '빰!' → 함께 흐려지며 사라짐) → 인트로 영상 반복 재생 → 화면 클릭
   Scene 02  공간 진입 전환 'entrance' (확대 + 블러 + 페이드) → 엘리베이터 내부(Scene 04)
   ※ Scene 03 엘리베이터 외부는 사용하지 않기로 해 제거했습니다. (git 기록에 남아 있음)

   장면 이동은 YEPP.app.goTo(), 전환 효과는 YEPP.registerTransition() 으로 등록합니다.
   ========================================================================= */

(function () {
  "use strict";

  const { utils, events } = YEPP;
  const dom = {};

  /* =======================================================================
     Scene 01 · 인트로
     ======================================================================= */
  function initIntro(sceneEl) {
    dom.intro = sceneEl;
    dom.video = utils.qs(".intro-video", sceneEl);
    dom.hero = utils.qs(".intro-hero", sceneEl);
    dom.heroMedia = utils.qsa(".intro-hero .media", sceneEl);

    // 화면 어디를 눌러도 진입 (장면 바깥 여백 포함). 클릭 영역 버튼의 클릭도 여기로 전달됨.
    utils.qs("#app").addEventListener("click", onIntroActivate);
    // 키보드: Enter / Space
    document.addEventListener("keydown", onIntroKey);
  }

  function onIntroActivate() {
    if (!YEPP.app || YEPP.app.scene !== "intro" || YEPP.app.isLocked()) return;
    startEntrance();
  }

  function onIntroKey(e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (!YEPP.app || YEPP.app.scene !== "intro") return;
    // 버튼에 포커스가 있으면 버튼 자체 클릭으로 처리되므로 중복 실행하지 않음
    if (
      e.target &&
      e.target.closest &&
      e.target.closest("button, a, input, select, textarea")
    )
      return;
    e.preventDefault();
    onIntroActivate();
  }

  function startEntrance() {
    // 히어로 도중이면 남은 단계를 멈춤 (보이던 화면 그대로 확대됨)
    stopHero();
    // Scene 02 순서 2: 영상 재생 중단 → 현재 프레임이 그대로 유지된 채 확대됨
    pauseVideo();
    YEPP.app.goTo("interior", { transition: "entrance" });
  }

  function playVideo() {
    const video = dom.video;
    if (!video || video.hidden || !video.getAttribute("src")) return;
    const playing = video.play();
    if (playing && playing.catch) playing.catch(() => {}); // 자동 재생이 막혀도 진입에는 영향 없음
  }

  function pauseVideo() {
    if (dom.video) dom.video.pause();
  }

  /** 영상을 첫 프레임(호텔 외관)으로 되감기 — 히어로가 가리는 동안 미리 해 두면 재생이 바로 시작됨 */
  function rewindVideo() {
    const video = dom.video;
    if (!video || !video.getAttribute("src") || video.currentTime === 0) return;
    try {
      video.currentTime = 0;
    } catch (err) {
      /* 아직 영상 정보를 읽기 전이면 어차피 처음부터 재생됨 */
    }
  }

  /** 영상을 처음 장면(호텔 외관)부터 재생 */
  function restartVideo() {
    rewindVideo();
    playVideo();
  }

  /* =======================================================================
     Scene 01 · 히어로 (첫 화면)
     ① 어두운 호텔 → ② 호텔 위에 로고 '빰!' → ③ 머무름 → ④ (선택) 로고만 먼저 걷힘
     → ⑤ 호텔 + 로고가 함께 흐려지며 사라지고 뒤에서 영상이 처음부터 재생
     영상은 ⑤에서 재생을 시작하므로, 히어로가 가리고 있는 동안에는 첫 프레임에 멈춰 있습니다.
     시간 · 배율 · 블러는 config.js → motion.introHero, 모양은 intro.css
     ======================================================================= */
  const HERO_STEPS = ["is-logo-in", "is-logo-out", "is-out", "is-done"];
  let heroToken = 0;

  /** 진행 중인 히어로 단계를 멈춤 (다음 단계로 넘어가지 않음) */
  function stopHero() {
    heroToken += 1;
  }

  /** 히어로를 첫 상태(어두운 호텔이 화면을 덮은 상태)로 되돌림 */
  function resetHero() {
    stopHero();
    if (dom.hero)
      utils.withoutTransition(dom.hero, () =>
        dom.hero.classList.remove(...HERO_STEPS),
      );
  }

  /** 히어로 없이 바로 영상 상태로 */
  function skipHero() {
    if (dom.hero)
      utils.withoutTransition(dom.hero, () =>
        dom.hero.classList.add("is-out", "is-done"),
      );
  }

  /** 히어로 이미지 두 장이 모두 로딩(또는 없음 확인)될 때까지 기다림 → true, 시간 초과 → false */
  function heroMediaReady(limit) {
    const settled = () =>
      dom.heroMedia.every(
        (el) => el.dataset.mediaState && el.dataset.mediaState !== "pending",
      );
    if (settled()) return Promise.resolve(true);
    return new Promise((resolve) => {
      const off = events.on("mediastate", () => {
        if (!settled()) return;
        finish(true);
      });
      const timer = setTimeout(
        () => finish(false),
        Math.max(0, Number(limit) || 0),
      );
      function finish(ok) {
        off();
        clearTimeout(timer);
        resolve(ok);
      }
    });
  }

  async function playHero() {
    const hero = dom.hero;
    if (!hero) {
      restartVideo();
      return;
    }
    resetHero();
    const token = heroToken;
    const alive = () => token === heroToken;
    const m = YEPP.motion("introHero");

    const ready = await heroMediaReady(m.waitLimit);
    if (!alive()) return;
    if (!ready) {
      // 이미지가 너무 늦으면 히어로 없이 영상부터
      skipHero();
      restartVideo();
      return;
    }

    // ① 어두운 호텔
    await utils.wait(m.delay);
    if (!alive()) return;

    // ② 로고 '빰!' + ③ 머무름
    hero.classList.add("is-logo-in");
    await utils.wait(m.logoDuration + m.hold);
    if (!alive()) return;

    // ④ (선택) 로고만 먼저 흐려지며 걷힘 — logoOutDuration 이 0 이면 건너뛰고 ⑤에서 호텔과 함께 흐려짐
    if (m.logoOutDuration > 0) {
      hero.classList.add("is-logo-out");
      await utils.wait(m.logoOutDuration + (m.pause || 0));
      if (!alive()) return;
    }

    // ⑤ 영상을 처음부터 재생하며 호텔 + 로고가 흐려지며 사라짐
    restartVideo();
    utils.reflow(hero);
    hero.classList.add("is-out");
    await utils.waitForTransition(hero, {
      property: "opacity",
      duration: m.duration,
    });
    if (!alive()) return;
    hero.classList.add("is-done");
    events.emit("herodone");
  }

  YEPP.registerScene("intro", {
    init: initIntro,
    enter() {
      playHero();
    },
    leave() {
      stopHero();
      pauseVideo();
    },
    reset() {
      utils.withoutTransition(dom.intro, () =>
        dom.intro.classList.remove("entrance-out"),
      );
      resetHero();
      pauseVideo();
      rewindVideo();
    },
  });

  /* =======================================================================
     Scene 02 · 공간 진입 전환
     인트로 장면(fromEl)이 확대 · 블러 · 페이드 되며 아래의 엘리베이터 내부 장면이 드러납니다.
     전환 전용 영상/이미지로 바꿀 때는 이 함수 내부만 교체하면 됩니다.
     (예: L05 .scene-transition 에 영상을 넣고 재생 종료를 기다린 뒤 resolve)
     ======================================================================= */
  YEPP.registerTransition("entrance", async ({ fromEl }) => {
    const m = YEPP.motion("entrance");
    utils.reflow(fromEl);
    fromEl.classList.add("entrance-out");
    const endedBy = await utils.waitForTransition(fromEl, {
      property: "opacity",
      duration: m.duration,
    });
    events.emit("transitiondone", { name: "entrance", endedBy });
    // 반환한 함수는 이전 장면이 숨겨진 뒤 '전환 효과 없이' 실행되어 확대 · 블러를 초기화합니다.
    return () => fromEl.classList.remove("entrance-out");
  });
})();
