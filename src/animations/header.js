import { gsap } from 'gsap';

export const createHeaderReveal = ({ paused = false } = {}) => {
  const headerTitlePaths = gsap.utils.toArray('#header-title svg path');
  const menuLinks = gsap.utils.toArray('#header-menu > a');
  const headerTime = document.querySelector('#header-time > span');
  const headerContact = document.getElementById('header-contact');

  const textTargets = [...menuLinks, headerTime, headerContact].filter(Boolean);
  const targets = [...headerTitlePaths, ...textTargets];

  if (!targets.length) return null;

  gsap.set(headerTitlePaths, { y: 0, yPercent: 120 });
  gsap.set(textTargets, { y: 0, yPercent: 110 });

  const tl = gsap.timeline({
    defaults: {
      duration: 1.6,
      ease: 'power4.out',
    },
    paused,
  });

  tl.to(headerTitlePaths, {
    stagger: 0.055,
    y: 0,
    yPercent: 0,
  }).to(
    textTargets,
    {
      stagger: 0.06,
      y: 0,
      yPercent: 0,
    },
    0.08,
  );

  return tl;
};
