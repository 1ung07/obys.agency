import { gsap } from 'gsap';

const REVEAL_DURATION = 1.6;
const REVEAL_EASE = 'power4.out';

const moveChildrenInto = (target, wrapper) => {
  while (target.firstChild) wrapper.appendChild(target.firstChild);
  target.appendChild(wrapper);
};

const prepareSplitLines = (root) => {
  root.querySelectorAll('._sl').forEach((element) => {
    if (element.querySelector('.ln')) return;

    const outer = document.createElement('span');
    const inner = document.createElement('span');
    outer.className = 'ln_';
    inner.className = 'ln';
    moveChildrenInto(element, inner);
    outer.appendChild(inner);
    element.appendChild(outer);
  });
};

const getRevealLines = (element) => {
  if (!element) return [];
  const wrapper = element.querySelector('.mo-ln-w') || element;
  if (wrapper.classList?.contains('ln')) return [wrapper];
  return gsap.utils.toArray('.ln', wrapper);
};

const prepareRevealItems = (root) => {
  const items = gsap.utils.toArray('.mo-ln', root);

  items.forEach((item) => {
    const lines = getRevealLines(item);
    const rules = gsap.utils.toArray('.l > div, a > span:last-child', item);
    gsap.set(lines, { y: 0, yPercent: 102 });
    gsap.set(rules, { x: 0, xPercent: -100.1 });
  });

  return items;
};

const playRevealItem = (item, delay = 0) => {
  if (!item || item.dataset.revealed === 'true') return;
  item.dataset.revealed = 'true';

  const lines = getRevealLines(item);
  const rules = gsap.utils.toArray('.l > div, a > span:last-child', item);
  const isHero = item.id === 'ab-co-ma';

  gsap.to(lines, {
    delay,
    duration: REVEAL_DURATION,
    ease: REVEAL_EASE,
    stagger: isHero ? 0.1 : 0.06,
    y: 0,
    yPercent: 0,
  });

  if (rules.length) {
    gsap.to(rules, {
      delay: delay + 0.2,
      duration: 1.1,
      ease: REVEAL_EASE,
      stagger: 0.05,
      x: 0,
      xPercent: 0,
    });
  }
};

const initScrollReveal = (root) => {
  const items = prepareRevealItems(root);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const item = entry.target;
        const orderDelay = item.className.match(/mo-ln-([0-9])-([0-9])/);
        const delay = orderDelay ? Number(orderDelay[2]) * 0.1 : 0;
        playRevealItem(item, delay);
        observer.unobserve(item);
      });
    },
    {
      rootMargin: '0px 0px -12% 0px',
      threshold: 0.08,
    },
  );

  const start = () => {
    items.forEach((item) => observer.observe(item));
  };

  if (document.documentElement.dataset.introComplete === 'true') {
    start();
  } else {
    document.addEventListener('obys:intro-complete', start, { once: true });
  }

  return () => {
    document.removeEventListener('obys:intro-complete', start);
    observer.disconnect();
  };
};

const initCentralVisual = () => {
  const hover = document.getElementById('ab-co-hover');
  const logo = document.getElementById('logo');
  const gallery = document.getElementById('ab-co-ga');
  const galleryItems = gsap.utils.toArray('.ab-co-ga-i');
  const metaItems = gsap.utils.toArray('.ab-co-me-i');
  let active = -1;
  let last = 0;
  let timer = 0;
  let enterTimer = 0;

  gallery?.classList.add('is-ready');
  if (galleryItems[0]) galleryItems[0].style.opacity = '1';
  gsap.set('.ab-co-me-i > div > div', { y: 0, yPercent: 110 });

  const hideItem = (index) => {
    if (index < 0) return;
    const texts = gsap.utils.toArray('.ab-co-me-i > div > div', metaItems[index]);
    gsap.to(texts, {
      duration: 0.3,
      ease: 'power2.out',
      stagger: 0.03,
      y: 0,
      yPercent: -110,
    });
    if (galleryItems[index]) galleryItems[index].style.opacity = '0';
  };

  const showItem = (index) => {
    if (!metaItems[index] || active === index) return;
    hideItem(active);
    active = index;
    last = index;
    if (galleryItems[index]) galleryItems[index].style.opacity = '1';
    const texts = gsap.utils.toArray('.ab-co-me-i > div > div', metaItems[index]);
    gsap.fromTo(
      texts,
      { y: 0, yPercent: 110 },
      {
        duration: 0.8,
        ease: REVEAL_EASE,
        stagger: 0.06,
        y: 0,
        yPercent: 0,
      },
    );
  };

  const next = () => {
    showItem((active + 1) % metaItems.length);
    timer = window.setTimeout(next, 1000);
  };

  const start = () => {
    if (!metaItems.length) return;
    active = -1;
    showItem(last);
    timer = window.setTimeout(next, 1000);
  };

  const stop = () => {
    window.clearTimeout(timer);
    timer = 0;
  };

  const onEnter = () => {
    window.clearTimeout(enterTimer);
    enterTimer = window.setTimeout(() => {
      logo?.classList.add('is-on');
      if (gallery) {
        gallery.style.width = '13rem';
        gallery.style.opacity = '1';
        gallery.style.filter = 'grayscale(0)';
      }
      start();
    }, 80);
  };

  const onLeave = () => {
    window.clearTimeout(enterTimer);
    logo?.classList.remove('is-on');
    if (gallery) {
      gallery.style.width = '';
      gallery.style.filter = '';
      gallery.style.opacity = '0.1';
    }
    stop();
    hideItem(active);
    active = -1;
    last = 0;
    galleryItems.forEach((item, index) => {
      item.style.opacity = index === 0 ? '1' : '0';
    });
  };

  hover?.addEventListener('mouseenter', onEnter);
  hover?.addEventListener('mouseleave', onLeave);

  return () => {
    hover?.removeEventListener('mouseenter', onEnter);
    hover?.removeEventListener('mouseleave', onLeave);
    onLeave();
    window.clearTimeout(timer);
    window.clearTimeout(enterTimer);
  };
};

const initFounderHover = () => {
  const triggers = gsap.utils.toArray('.ab-founder');
  const cards = gsap.utils.toArray('.ab-fo-img');
  const activeTweens = new Map();
  let active = -1;

  gsap.set('.ab-fo-img img', { clipPath: 'inset(0% 0% 0% 100%)' });
  gsap.set('.ab-fo-img > span > span', { y: 0, yPercent: 102 });

  const reveal = (index) => {
    const card = cards[index];
    const image = card?.querySelector('img');
    const name = card?.querySelector(':scope > span > span');
    if (!image || !name) return;

    activeTweens.get(index)?.kill();
    gsap.set(image, { clipPath: 'inset(0% 0% 0% 100%)' });
    activeTweens.set(
      index,
      gsap.to(image, {
        duration: 1.6,
        ease: REVEAL_EASE,
        clipPath: 'inset(0% 0% 0% 0%)',
      }),
    );
    gsap.to(name, {
      duration: 1.6,
      ease: REVEAL_EASE,
      y: 0,
      yPercent: 0,
    });
  };

  const hide = (index) => {
    const card = cards[index];
    const image = card?.querySelector('img');
    const name = card?.querySelector(':scope > span > span');
    if (!image || !name) return;

    activeTweens.get(index)?.kill();
    activeTweens.set(
      index,
      gsap.to(image, {
        duration: 0.8,
        ease: 'power3.out',
        clipPath: 'inset(0% 0% 0% 100%)',
      }),
    );
    gsap.to(name, {
      duration: 0.8,
      ease: 'power3.out',
      y: 0,
      yPercent: -110,
    });
  };

  const onEnter = (event) => {
    const index = Number(event.currentTarget.dataset.founder);
    if (Number.isNaN(index) || active === index) return;
    hide(active);
    active = index;
    reveal(index);
  };

  const onLeave = (event) => {
    const index = Number(event.currentTarget.dataset.founder);
    if (Number.isNaN(index) || active !== index) return;
    active = -1;
    hide(index);
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('pointerenter', onEnter);
    trigger.addEventListener('pointerleave', onLeave);
  });

  return () => {
    triggers.forEach((trigger) => {
      trigger.removeEventListener('pointerenter', onEnter);
      trigger.removeEventListener('pointerleave', onLeave);
    });
    hide(active);
    activeTweens.forEach((tween) => tween.kill());
  };
};

const initFooterReveal = () => {
  const svgs = gsap.utils.toArray('#ab-fo .ab-fo-l svg');
  if (!svgs.length) return () => {};

  gsap.set(svgs, { y: 0, yPercent: (index) => (index === svgs.length - 1 ? 350 : 110) });

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      gsap.to(svgs, {
        duration: REVEAL_DURATION,
        ease: REVEAL_EASE,
        stagger: 0.1,
        y: 0,
        yPercent: 0,
      });
      observer.disconnect();
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
  );

  const footer = document.getElementById('ab-fo');
  if (footer) observer.observe(footer);
  return () => observer.disconnect();
};

const clearSharedCanvas = () => {
  const canvas = document.getElementById('gl');
  if (!canvas) return;

  canvas.width = canvas.width;
  canvas.style.zIndex = '';
};

const initFixedInfoReveal = () => {
  const lines = gsap.utils.toArray('#fix .ln');
  const rules = gsap.utils.toArray('#fix .l > div');

  gsap.set(lines, { y: 0, yPercent: 110 });
  gsap.set(rules, { x: 0, xPercent: -100.1 });

  const play = () => {
    gsap.to(lines, {
      duration: REVEAL_DURATION,
      ease: REVEAL_EASE,
      stagger: 0.06,
      y: 0,
      yPercent: 0,
    });
    gsap.to(rules, {
      delay: 0.45,
      duration: 0.9,
      ease: REVEAL_EASE,
      x: 0,
      xPercent: 0,
    });
  };

  if (document.documentElement.dataset.introComplete === 'true') {
    play();
  } else {
    document.addEventListener('obys:intro-complete', play, { once: true });
  }

  return () => {
    document.removeEventListener('obys:intro-complete', play);
  };
};

const initAboutLogoState = () => {
  const logo = document.getElementById('logo');

  const hideLogo = () => {
    logo?.classList.remove('is-spread');
    gsap.to(logo, {
      duration: 0.35,
      autoAlpha: 0,
      pointerEvents: 'none',
    });
  };

  if (document.documentElement.dataset.introComplete === 'true') {
    hideLogo();
  } else {
    document.addEventListener('obys:intro-complete', hideLogo, { once: true });
  }

  return () => {
    document.removeEventListener('obys:intro-complete', hideLogo);
    gsap.set(logo, { clearProps: 'opacity,visibility,pointerEvents' });
  };
};

export const initAboutAnimations = () => {
  const root = document.getElementById('ab');
  if (!root) return null;

  clearSharedCanvas();
  document.getElementById('header-title')?.classList.add('is-shrink');
  document.getElementById('logo')?.classList.remove('is-spread');
  prepareSplitLines(root);

  const cleanups = [
    initScrollReveal(root),
    initCentralVisual(),
    initFounderHover(),
    initFooterReveal(),
    initFixedInfoReveal(),
    initAboutLogoState(),
  ];

  return {
    kill() {
      document.getElementById('header-title')?.classList.remove('is-shrink');
      cleanups.forEach((cleanup) => cleanup?.());
      gsap.killTweensOf([
        ...gsap.utils.toArray('#ab .ln'),
        ...gsap.utils.toArray('#ab .l > div'),
        ...gsap.utils.toArray('#ab a > span:last-child'),
        ...gsap.utils.toArray('.ab-co-me-i > div > div'),
        ...gsap.utils.toArray('.ab-fo-img img'),
        ...gsap.utils.toArray('.ab-fo-img > span > span'),
        ...gsap.utils.toArray('#ab-fo svg'),
      ]);
    },
  };
};
