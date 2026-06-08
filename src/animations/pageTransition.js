import { gsap } from 'gsap';

const WORK_ROUTE = /^\/work\/[^/]+\/?$/;

const getPageOutTargets = (from) => {
  if (from === '/') {
    return [
      ...gsap.utils.toArray('#ho-wo-mo > *'),
      ...gsap.utils.toArray('#ho-cp .ln'),
      ...gsap.utils.toArray('#ho-wo-0-ti .ln, #ho-wo-1-ti .ln'),
      document.getElementById('ho-wo-0-me'),
      document.querySelector('#ho-wo-1-me > div:first-child'),
      document.querySelector('#ho-wo-1-me_ .l'),
      ...gsap.utils.toArray('#ho-wo-2 .ho-wo-2-li, #ho-wo-2 .ho-wo-2-empty'),
      ...gsap.utils.toArray('#fix .ln'),
      ...gsap.utils.toArray('#fix .l > div'),
    ].filter(Boolean);
  }

  if (from === '/about') {
    return [
      ...gsap.utils.toArray('#ab .ln'),
      ...gsap.utils.toArray('#ab .l > div'),
      ...gsap.utils.toArray('#ab a > span:last-child'),
      document.getElementById('ab-co-ga'),
      document.getElementById('ab-fo-hover'),
      ...gsap.utils.toArray('#fix .ln'),
      ...gsap.utils.toArray('#fix .l > div'),
    ].filter(Boolean);
  }

  if (from.startsWith('/work/')) {
    return [
      ...gsap.utils.toArray('#wo .ln'),
      ...gsap.utils.toArray('#wo .l > div'),
    ].filter(Boolean);
  }

  return gsap.utils.toArray('.page > *');
};

export const isWorkRoute = (pathname) => WORK_ROUTE.test(pathname);

export const runWorkPageTransition = ({ from, to } = {}) =>
  new Promise((resolve) => {
    const html = document.documentElement;

    if (html.dataset.routeTransitioning === 'true') {
      resolve();
      return;
    }

    html.dataset.routeTransitioning = 'true';

    document.dispatchEvent(
      new CustomEvent('obys:route-transition-out', {
        detail: {
          from,
          to,
        },
      }),
    );

    const logo = document.getElementById('logo');
    const headerTitle = document.getElementById('header-title');
    const canvas = document.getElementById('gl');
    const targets = getPageOutTargets(from || window.location.pathname);
    const lines = targets.filter((target) => target.classList?.contains('ln'));
    const rules = targets.filter((target) => target.parentElement?.classList?.contains('l'));
    const otherTargets = targets.filter((target) => !lines.includes(target) && !rules.includes(target));

    const complete = () => {
      delete html.dataset.routeTransitioning;
      resolve();
    };

    const tl = gsap.timeline({ onComplete: complete });

    tl.add(() => {
      headerTitle?.classList.add('is-shrink');
      logo?.classList.remove('is-spread');
      gsap.set(logo, { clearProps: 'opacity,visibility,pointerEvents' });
    }, 0);

    if (lines.length) {
      tl.to(lines, {
        duration: 0.75,
        ease: 'power3.inOut',
        stagger: 0.012,
        y: 0,
        yPercent: -112,
      }, 0);
    }

    if (rules.length) {
      tl.to(rules, {
        duration: 0.65,
        ease: 'power3.inOut',
        stagger: 0.01,
        x: 0,
        xPercent: 102,
      }, 0.05);
    }

    if (otherTargets.length) {
      tl.to(otherTargets, {
        duration: 0.55,
        ease: 'power3.inOut',
        opacity: 0,
        stagger: 0.006,
      }, 0.04);
    }

    if (canvas && (from === '/' || from?.startsWith('/work/'))) {
      tl.to(canvas, {
        duration: 0.62,
        ease: 'power3.inOut',
        opacity: 0,
      }, 0);
    }

    tl.to({}, { duration: 0.12 }, '>');
  });
