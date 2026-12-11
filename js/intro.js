/* =========================================================================
   2026 YEPP · js/intro.js
   담당: A (인트로 · 공간 진입 · 엘리베이터 외부)

   Scene 01  인트로 영상 반복 재생 → 화면 클릭
   Scene 02  공간 진입 전환 'entrance' (확대 + 블러 + 페이드)
   Scene 03  엘리베이터 외부 → 엘리베이터 클릭
             탑승 전환 'board' (현재는 임시 페이드 → 추후 탑승 애니메이션으로 교체)

   장면 이동은 YEPP.app.goTo(), 전환 효과는 YEPP.registerTransition() 으로 등록합니다.
   ========================================================================= */

(function () {
  'use strict';

  const { utils, events } = YEPP;
  const dom = {};

  /* =======================================================================
     Scene 01 · 인트로
     ======================================================================= */
  function initIntro(sceneEl) {
    dom.intro = sceneEl;
    dom.video = utils.qs('.intro-video', sceneEl);

    // 화면 어디를 눌러도 진입 (장면 바깥 여백 포함). 클릭 영역 버튼의 클릭도 여기로 전달됨.
    utils.qs('#app').addEventListener('click', onIntroActivate);
    // 키보드: Enter / Space
    document.addEventListener('keydown', onIntroKey);
  }

  function onIntroActivate() {
    if (!YEPP.app || YEPP.app.scene !== 'intro' || YEPP.app.isLocked()) return;
    startEntrance();
  }

  function onIntroKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (!YEPP.app || YEPP.app.scene !== 'intro') return;
    // 버튼에 포커스가 있으면 버튼 자체 클릭으로 처리되므로 중복 실행하지 않음
    if (e.target && e.target.closest && e.target.closest('button, a, input, select, textarea')) return;
    e.preventDefault();
    onIntroActivate();
  }

  function startEntrance() {
    // Scene 02 순서 2: 영상 재생 중단 → 현재 프레임이 그대로 유지된 채 확대됨
    pauseVideo();
    YEPP.app.goTo('exterior', { transition: 'entrance' });
  }

  function playVideo() {
    const video = dom.video;
    if (!video || video.hidden || !video.getAttribute('src')) return;
    const playing = video.play();
    if (playing && playing.catch) playing.catch(() => {}); // 자동 재생이 막혀도 진입에는 영향 없음
  }

  function pauseVideo() {
    if (dom.video) dom.video.pause();
  }

  YEPP.registerScene('intro', {
    init: initIntro,
    enter() {
      playVideo();
    },
    leave() {
      pauseVideo();
    },
    reset() {
      utils.withoutTransition(dom.intro, () => dom.intro.classList.remove('entrance-out'));
    },
  });

  /* =======================================================================
     Scene 02 · 공간 진입 전환
     인트로 장면(fromEl)이 확대 · 블러 · 페이드 되며 아래의 외부 장면이 드러납니다.
     전환 전용 영상/이미지로 바꿀 때는 이 함수 내부만 교체하면 됩니다.
     (예: L05 .scene-transition 에 영상을 넣고 재생 종료를 기다린 뒤 resolve)
     ======================================================================= */
  YEPP.registerTransition('entrance', async ({ fromEl }) => {
    const m = YEPP.motion('entrance');
    utils.reflow(fromEl);
    fromEl.classList.add('entrance-out');
    const endedBy = await utils.waitForTransition(fromEl, { property: 'opacity', duration: m.duration });
    events.emit('transitiondone', { name: 'entrance', endedBy });
    // 반환한 함수는 이전 장면이 숨겨진 뒤 '전환 효과 없이' 실행되어 확대 · 블러를 초기화합니다.
    return () => fromEl.classList.remove('entrance-out');
  });

  /* =======================================================================
     Scene 03 · 엘리베이터 외부
     ======================================================================= */
  function initExterior(sceneEl) {
    dom.exterior = sceneEl;
    dom.hotspot = utils.qs('.exterior-hotspot', sceneEl);
    dom.hotspot.addEventListener('click', onElevatorClick);
  }

  function onElevatorClick() {
    if (!YEPP.app || YEPP.app.isLocked()) return;
    YEPP.app.goTo('interior', { transition: 'board' });
  }

  YEPP.registerScene('exterior', {
    init: initExterior,
    enter({ via } = {}) {
      // 키보드로 진입한 경우 엘리베이터 클릭 영역으로 포커스 이동 (마우스 사용 시 포커스 링 없음)
      if (via === 'transition') dom.hotspot.focus({ preventScroll: true });
    },
  });

  /* =======================================================================
     Scene 03 → 04 · 탑승 전환
     현재는 공통 페이드(main.js 'fade')를 사용합니다.
     별도 탑승 애니메이션이 준비되면 이 함수만 교체하세요.
     ======================================================================= */
  YEPP.registerTransition('board', async (ctx) => {
    const cleanup = await YEPP.transitions.fade(ctx, YEPP.motion('board'));
    events.emit('transitiondone', { name: 'board' });
    return cleanup;
  });
})();
