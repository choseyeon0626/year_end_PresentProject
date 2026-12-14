/* =========================================================================
   2026 YEPP · js/intro.js
   담당: A (인트로 · 공간 진입)

   Scene 01  인트로 영상 반복 재생 → 화면 클릭
   Scene 02  공간 진입 전환 'entrance' (확대 + 블러 + 페이드) → 엘리베이터 내부(Scene 04)
   ※ Scene 03 엘리베이터 외부는 사용하지 않기로 해 제거했습니다. (git 기록에 남아 있음)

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
    YEPP.app.goTo('interior', { transition: 'entrance' });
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
     인트로 장면(fromEl)이 확대 · 블러 · 페이드 되며 아래의 엘리베이터 내부 장면이 드러납니다.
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
})();
