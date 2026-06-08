import { gsap } from 'gsap';

const REVEAL_DURATION = 1.6;
const REVEAL_EASE = 'power4.out';

const getRevealTargets = () => {
  const backLine = document.querySelector('#wo-back .ln');
  const titleLine = document.querySelector('.wo-ti .ln');
  const metaLines = gsap.utils.toArray('.wo-meta-g .ln');
  const linkLine = document.querySelector('.wo-link .ln');
  const rules = gsap.utils.toArray('#wo .l > div');

  return {
    lines: [backLine, titleLine, ...metaLines, linkLine].filter(Boolean),
    metaLines,
    rules,
  };
};

const revealHeader = () => {
  const headerTitlePaths = gsap.utils.toArray('#header-title svg path');
  const menuLinks = gsap.utils.toArray('#header-menu > a');
  const headerTime = document.querySelector('#header-time > span');
  const headerContact = document.getElementById('header-contact');
  const textTargets = [...menuLinks, headerTime, headerContact].filter(Boolean);

  gsap.killTweensOf([...headerTitlePaths, ...textTargets]);
  gsap.to(headerTitlePaths, {
    duration: 1.35,
    ease: REVEAL_EASE,
    stagger: 0.055,
    y: 0,
    yPercent: 0,
  });
  gsap.to(textTargets, {
    duration: 1.35,
    ease: REVEAL_EASE,
    stagger: 0.06,
    y: 0,
    yPercent: 0,
  });
};

export const initWorkDetailReveal = ({ galleryScene } = {}) => {
  const root = document.getElementById('wo');
  if (!root) return null;

  const { lines, metaLines, rules } = getRevealTargets();
  let played = false;

  gsap.set(lines, { y: 0, yPercent: 102 });
  gsap.set(rules, { x: 0, xPercent: -100.1 });

  const play = () => {
    if (played) return;
    played = true;
    revealHeader();

    const tl = gsap.timeline({
      defaults: {
        duration: REVEAL_DURATION,
        ease: REVEAL_EASE,
      },
    });

    tl.to(document.querySelector('#wo-back .ln'), {
      y: 0,
      yPercent: 0,
    }, 0.1)
      .to(document.querySelector('.wo-ti .ln'), {
        y: 0,
        yPercent: 0,
      }, 0.2)
      .to(metaLines, {
        stagger: 0.08,
        y: 0,
        yPercent: 0,
      }, 0.45)
      .to(document.querySelector('.wo-link .ln'), {
        y: 0,
        yPercent: 0,
      }, 0.65)
      .to(rules, {
        duration: 1.1,
        ease: REVEAL_EASE,
        stagger: 0.08,
        x: 0,
        xPercent: 0,
      }, 0.75)
      .add(() => {
        galleryScene?.show?.({ delay: 0 });
      }, 0.15);
  };

  if (document.documentElement.dataset.introComplete === 'true') {
    play();
  } else {
    document.addEventListener('obys:intro-complete', play, { once: true });
  }

  return {
    kill() {
      document.removeEventListener('obys:intro-complete', play);
      gsap.killTweensOf([...lines, ...rules]);
    },
  };
};
