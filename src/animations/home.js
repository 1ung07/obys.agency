import { gsap } from 'gsap';
import { createHomeThreeScene } from './homeThree.js';

const ACTIVE_CLASS = 'is-on';
const SCROLL_LERP = 0.09;
const SNAP_LERP = 0.16;
const WHEEL_SCALE = 1;
const REVEAL_EASE = 'power4.out';
const REVEAL_DURATION = 1.6;

const wrap = (value, length) => {
  if (!length) return value;
  return ((value % length) + length) % length;
};

const lerp = (start, end, amount) => start + (end - start) * amount;

const getModeParts = (index) => {
  const section = document.getElementById(`ho-wo-${index}`);

  if (index === 0) {
    return {
      section,
      lines: gsap.utils.toArray('#ho-wo-0-ti .ln'),
      titleItems: gsap.utils.toArray('#ho-wo-0-ti > div > a'),
      metaWrap: document.getElementById('ho-wo-0-me'),
      metaItems: gsap.utils.toArray('#ho-wo-0-me > div'),
      scrollEl: document.querySelector('#ho-wo-0 > .ho-wo-s > div'),
    };
  }

  if (index === 1) {
    return {
      section,
      lines: gsap.utils.toArray('#ho-wo-1-ti .ln'),
      titleItems: gsap.utils.toArray('#ho-wo-1-ti > div > a'),
      metaWrap: document.querySelector('#ho-wo-1-me > div:first-child'),
      metaItems: gsap.utils.toArray('#ho-wo-1-me > div:first-child > div'),
      rule: document.querySelector('#ho-wo-1-me_ .l'),
      scrollEl: document.querySelector('#ho-wo-1 > .ho-wo-s > div'),
    };
  }

  return {
    section,
    emptyItems: gsap.utils.toArray('#ho-wo-2 .ho-wo-2-empty'),
    gridItems: gsap.utils.toArray('#ho-wo-2 .ho-wo-2-li'),
    scrollEl: document.querySelector('#ho-wo-2 > .ho-wo-s > div'),
  };
};

const getModeTargets = (mode) =>
  [
    mode?.section,
    ...(mode?.lines || []),
    mode?.metaWrap,
    mode?.rule,
    ...(mode?.emptyItems || []),
    ...(mode?.gridItems || []),
  ].filter(Boolean);

const getHomeBootRevealTargets = (buttons) => {
  const headerTitlePaths = gsap.utils.toArray('#header-title svg path');
  const menuLinks = gsap.utils.toArray('#header-menu > a');
  const headerTime = document.querySelector('#header-time > span');
  const headerContact = document.getElementById('header-contact');
  const copyright = document.querySelector('#ho-cp .ln');
  const fixedLines = gsap.utils.toArray('#fix .ln');
  const fixedRules = gsap.utils.toArray('#fix .l > div');

  return {
    fixedRules,
    headerTitlePaths,
    textTargets: [
      ...menuLinks,
      headerTime,
      headerContact,
      ...fixedLines,
      ...buttons,
      copyright,
    ].filter(Boolean),
  };
};

const getHomeOwnedBootTargets = (buttons) => {
  const targets = getHomeBootRevealTargets(buttons);

  return {
    fixedRules: targets.fixedRules,
    textTargets: targets.textTargets.filter((target) => !target.closest?.('#header')),
  };
};

const setMetaActive = (items) => {
  items.forEach((item, index) => item.classList.toggle(ACTIVE_CLASS, index === 0));
};

const setCenteredMeta = (mode, activeIndex) => {
  const originalLength = Math.max(1, mode.metaItems?.length / 2 || mode.titleItems?.length / 2 || 1);
  const normalized = activeIndex % originalLength;

  mode.titleItems?.forEach((item, index) => {
    item.style.opacity = index % originalLength === normalized ? '1' : '0.21';
  });

  mode.metaItems?.forEach((item, index) => {
    item.classList.toggle(ACTIVE_CLASS, index % originalLength === normalized);
  });
};

const getLoopLength = (mode, index) => {
  if (!mode?.scrollEl) return 0;
  if (index === 1) return mode.scrollEl.scrollWidth / 2;
  return mode.scrollEl.scrollHeight / 2;
};

const getCenteredIndex = (mode, index, scroll) => {
  const anchors = gsap.utils.toArray(index === 1 ? '#ho-wo-1 > .ho-wo-s a' : '#ho-wo-0 > .ho-wo-s a');
  if (!anchors.length) return 0;

  const axis = index === 1 ? 'x' : 'y';
  const viewportCenter = index === 1 ? window.innerWidth / 2 : window.innerHeight / 2;
  const loopLength = getLoopLength(mode, index);
  let closest = 0;
  let closestDistance = Number.POSITIVE_INFINITY;

  anchors.forEach((anchor, itemIndex) => {
    const rect = anchor.getBoundingClientRect();
    const center = axis === 'x' ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
    const distance = Math.abs(center - viewportCenter);

    if (distance < closestDistance) {
      closestDistance = distance;
      closest = itemIndex;
    }
  });

  if (loopLength > 0 && Math.abs(scroll) > loopLength * 0.75) return closest % (anchors.length / 2);
  return closest;
};

const createHomeScrollController = ({ getActiveMode, modes, threeScene }) => {
  const scroll = [0, 0, 0].map(() => ({ cur: 0, snapping: false, target: 0 }));
  let frame = 0;
  let enabled = false;
  let hasInteracted = false;
  let destroyed = false;
  let snapTimer = 0;

  const applyModeTransform = (modeIndex) => {
    const mode = modes[modeIndex];
    const state = scroll[modeIndex];
    const loopLength = getLoopLength(mode, modeIndex);
    const wrapped = loopLength > 0 ? wrap(state.cur, loopLength) : state.cur;

    if (!mode?.scrollEl) return;

    if (modeIndex === 1) {
      mode.scrollEl.style.transform = `translate3d(${-wrapped}px,-50%,0)`;
    } else {
      mode.scrollEl.style.transform = `translate3d(0,${-wrapped}px,0)`;
    }
  };

  const snapActiveMode = () => {
    const activeMode = getActiveMode();
    if (activeMode > 1) return;

    const mode = modes[activeMode];
    const anchors = gsap.utils.toArray(activeMode === 1 ? '#ho-wo-1 > .ho-wo-s a' : '#ho-wo-0 > .ho-wo-s a');
    if (!anchors.length) return;

    const activeIndex = getCenteredIndex(mode, activeMode, scroll[activeMode].cur);
    const rect = anchors[activeIndex]?.getBoundingClientRect();
    if (!rect) return;

    const center = activeMode === 1 ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
    const viewportCenter = activeMode === 1 ? window.innerWidth / 2 : window.innerHeight / 2;
    scroll[activeMode].target += center - viewportCenter;
    scroll[activeMode].snapping = true;
  };

  const tick = () => {
    if (destroyed) return;

    const activeMode = getActiveMode();
    const state = scroll[activeMode];
    const amount = state.snapping ? SNAP_LERP : SCROLL_LERP;

    if (Math.abs(state.cur - state.target) > 0.35) {
      state.cur = lerp(state.cur, state.target, amount);
    } else {
      state.cur = state.target;
      state.snapping = false;
    }

    applyModeTransform(activeMode);

    if (hasInteracted && activeMode < 2) {
      const centered = getCenteredIndex(modes[activeMode], activeMode, state.cur);
      setCenteredMeta(modes[activeMode], centered);
    }

    threeScene?.syncToDom?.(activeMode);
    frame = window.requestAnimationFrame(tick);
  };

  const onWheel = (event) => {
    if (!enabled) return;
    event.preventDefault();

    const activeMode = getActiveMode();
    const delta = activeMode === 1 ? event.deltaY : event.deltaY;
    hasInteracted = true;
    scroll[activeMode].target += delta * WHEEL_SCALE;
    scroll[activeMode].snapping = false;

    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(snapActiveMode, 120);
  };

  return {
    destroy() {
      destroyed = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(snapTimer);
      window.removeEventListener('wheel', onWheel);
    },
    enable() {
      if (enabled) return;
      enabled = true;
      window.addEventListener('wheel', onWheel, { passive: false });
      frame = window.requestAnimationFrame(tick);
    },
    resetMode(modeIndex) {
      scroll[modeIndex].cur = 0;
      scroll[modeIndex].target = 0;
      scroll[modeIndex].snapping = false;
      hasInteracted = false;
      applyModeTransform(modeIndex);
    },
  };
};

const setButtonActive = (buttons, activeIndex) => {
  buttons.forEach((button, index) => {
    button.classList.toggle(ACTIVE_CLASS, index === activeIndex);
  });
};

const hideMode = (mode) => {
  if (!mode?.section) return;

  gsap.killTweensOf(getModeTargets(mode));

  if (mode.lines?.length) gsap.to(mode.lines, { duration: 0.3, y: 0, yPercent: -102 });
  if (mode.metaWrap) gsap.to(mode.metaWrap, { duration: 0.3, y: 0, yPercent: -110 });
  if (mode.rule) gsap.to(mode.rule, { duration: 0.3, x: 0, xPercent: 102 });
  if (mode.emptyItems?.length) gsap.set(mode.emptyItems, { opacity: 0 });
  if (mode.gridItems?.length) gsap.set(mode.gridItems, { opacity: 0 });

  gsap.set(mode.section, {
    autoAlpha: 0,
    pointerEvents: 'none',
    visibility: 'hidden',
  });
};

const showMode = (mode, index) => {
  if (!mode?.section) return;

  gsap.killTweensOf(getModeTargets(mode));

  gsap.set(mode.section, {
    autoAlpha: 1,
    pointerEvents: 'all',
    visibility: 'visible',
  });

  if (mode.lines?.length) {
    gsap.fromTo(
      mode.lines,
      { y: 0, yPercent: 102 },
      {
        duration: 1.4,
        ease: REVEAL_EASE,
        stagger: 0.018,
        y: 0,
        yPercent: 0,
      },
    );
  }

  if (mode.metaItems?.length) setMetaActive(mode.metaItems);

  if (mode.metaWrap) {
    gsap.fromTo(
      mode.metaWrap,
      { y: 0, yPercent: 110 },
      {
        duration: REVEAL_DURATION,
        delay: 0.56,
        ease: REVEAL_EASE,
        y: 0,
        yPercent: 0,
      },
    );
  }

  if (mode.rule) {
    gsap.fromTo(
      mode.rule,
      { x: 0, xPercent: -102 },
      {
        duration: 1.1,
        delay: 0.35,
        ease: REVEAL_EASE,
        x: 0,
        xPercent: 0,
      },
    );
  }

  if (index === 2) {
    gsap.to(mode.emptyItems, {
      duration: 0.3,
      opacity: 0.3,
      stagger: 0.012,
    });
    gsap.to(mode.gridItems, {
      duration: 0.35,
      opacity: 1,
      stagger: 0.018,
    });
  }
};

export const initHomeWorkModes = () => {
  const root = document.getElementById('ho-wo');
  if (!root) return null;

  const buttons = [
    document.getElementById('ho-wo-mo-0'),
    document.getElementById('ho-wo-mo-1'),
    document.getElementById('ho-wo-mo-2'),
  ].filter(Boolean);
  const modes = [getModeParts(0), getModeParts(1), getModeParts(2)];
  const headerTitle = document.getElementById('header-title');
  const logo = document.getElementById('logo');
  const threeScene = createHomeThreeScene();
  let activeMode = 0;
  let revealed = false;
  const scrollController = createHomeScrollController({
    getActiveMode: () => activeMode,
    modes,
    threeScene,
  });

  modes.forEach((mode, index) => {
    if (index === activeMode) return;
    hideMode(mode);
  });
  setMetaActive(modes[0].metaItems || []);
  setCenteredMeta(modes[0], 0);
  setButtonActive(buttons, activeMode);
  headerTitle?.classList.remove('is-shrink');
  logo && gsap.set(logo, { clearProps: 'opacity,visibility,pointerEvents' });
  gsap.set(buttons, { yPercent: 110 });
  gsap.set(getHomeBootRevealTargets(buttons).headerTitlePaths, { y: 0, yPercent: 120 });
  gsap.set(getHomeBootRevealTargets(buttons).textTargets, { y: 0, yPercent: 110 });
  gsap.set(getHomeBootRevealTargets(buttons).fixedRules, { x: 0, xPercent: -102 });

  const revealControls = ({ skipThree = false } = {}) => {
    if (revealed) return;
    revealed = true;
    const { fixedRules, headerTitlePaths, textTargets } = getHomeBootRevealTargets(buttons);

    if (activeMode !== 2) logo?.classList.add('is-spread');

    if (!skipThree) threeScene?.setMode(activeMode, { immediate: true });
    showMode(modes[activeMode], activeMode);
    scrollController.resetMode(activeMode);

    gsap.timeline({
      defaults: {
        duration: REVEAL_DURATION,
        ease: REVEAL_EASE,
      },
    })
      .to(headerTitlePaths, {
        stagger: 0.055,
        y: 0,
        yPercent: 0,
      }, 0)
      .to(textTargets, {
        stagger: 0.06,
        y: 0,
        yPercent: 0,
      }, 0.08)
      .to(fixedRules, {
        duration: 0.8,
        ease: REVEAL_EASE,
        x: 0,
        xPercent: 0,
      }, 0.75)
      .add(() => {
        scrollController.enable();
      }, 1.75);
  };

  const switchMode = (index) => {
    if (index === activeMode) return;

    hideMode(modes[activeMode]);
    activeMode = index;
    scrollController.resetMode(activeMode);
    threeScene?.setMode(activeMode);
    showMode(modes[activeMode], activeMode);
    setButtonActive(buttons, activeMode);

    headerTitle?.classList.toggle('is-shrink', activeMode === 2);
    if (activeMode === 2) logo?.classList.remove('is-spread');
    else logo?.classList.add('is-spread');
  };

  const handlers = buttons.map((button, index) => {
    const handler = () => switchMode(index);
    button.addEventListener('click', handler);
    return () => button.removeEventListener('click', handler);
  });

  const onIntroComplete = () => revealControls();
  const onHomeBootIntro = (event) => {
    if (!event.detail || !threeScene?.playBootIntro) return;

    event.detail.handled = true;
    threeScene.playBootIntro({
      ...event.detail,
      onComplete: () => {
        event.detail.finish?.();
      },
    });
  };
  const onRouteTransitionOut = (event) => {
    if (!event.detail?.to?.startsWith('/work/')) return;

    const homeTargets = getHomeOwnedBootTargets(buttons);

    scrollController.destroy();
    threeScene?.hide?.({ duration: 0.65 });
    gsap.killTweensOf([
      ...buttons,
      ...homeTargets.textTargets,
      ...modes.flatMap(getModeTargets),
    ]);
  };

  document.addEventListener('obys:home-boot-intro', onHomeBootIntro);
  document.addEventListener('obys:route-transition-out', onRouteTransitionOut);
  if (document.documentElement.dataset.introComplete === 'true') {
    revealControls();
  } else {
    document.addEventListener('obys:intro-complete', onIntroComplete, { once: true });
  }

  return () => {
    document.removeEventListener('obys:home-boot-intro', onHomeBootIntro);
    document.removeEventListener('obys:route-transition-out', onRouteTransitionOut);
    document.removeEventListener('obys:intro-complete', onIntroComplete);
    handlers.forEach((cleanup) => cleanup());
    scrollController.destroy();
    threeScene?.destroy();
    const homeTargets = getHomeOwnedBootTargets(buttons);
    gsap.killTweensOf([
      ...buttons,
      ...homeTargets.textTargets,
      ...homeTargets.fixedRules,
      ...modes.flatMap(getModeTargets),
    ]);
  };
};
