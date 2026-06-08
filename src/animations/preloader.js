import { gsap } from 'gsap';

const SAMPLE_COUNT = 200;

const formatProgress = (value) => String(Math.round(value)).padStart(2, '0');

const setCounter = (el, value) => {
  if (el) el.textContent = formatProgress(Math.min(value, 100));
};

const setAttrs = (elements, attrs) => {
  elements.forEach((element) => {
    Object.entries(attrs).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
  });
};

const clearAttrs = (elements, attrs) => {
  elements.forEach((element) => {
    attrs.forEach((attr) => element.removeAttribute(attr));
  });
};

const createSvgPath = (svg, d, attrs = {}) => {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  Object.entries(attrs).forEach(([key, value]) => path.setAttribute(key, value));
  svg.appendChild(path);
  return path;
};

const samplePath = (svg, d, count = SAMPLE_COUNT) => {
  const path = createSvgPath(svg, d);
  const total = path.getTotalLength();
  const points = [];

  for (let index = 0; index < count; index += 1) {
    const point = path.getPointAtLength((index / count) * total);
    points.push({ x: point.x, y: point.y });
  }

  path.remove();
  return points;
};

const distance = (a, b) => {
  const x = a.x - b.x;
  const y = a.y - b.y;
  return x * x + y * y;
};

const alignPoints = (source, target) => {
  const reversed = [...target].reverse();
  let bestDistance = Number.POSITIVE_INFINITY;
  let bestOffset = 0;
  let bestPoints = target;

  [target, reversed].forEach((points) => {
    for (let offset = 0; offset < source.length; offset += 3) {
      let score = 0;

      for (let index = 0; index < source.length; index += 5) {
        score += distance(source[index], points[(index + offset) % source.length]);
      }

      if (score < bestDistance) {
        bestDistance = score;
        bestOffset = offset;
        bestPoints = points;
      }
    }
  });

  return source.map((_, index) => bestPoints[(index + bestOffset) % source.length]);
};

const interpolatePath = (source, target, progress) => {
  const commands = [
    `M${gsap.utils.interpolate(source[0].x, target[0].x, progress).toFixed(2)} ${gsap.utils
      .interpolate(source[0].y, target[0].y, progress)
      .toFixed(2)}`,
  ];

  for (let index = 1; index < source.length; index += 1) {
    commands.push(
      `L${gsap.utils.interpolate(source[index].x, target[index].x, progress).toFixed(2)} ${gsap.utils
        .interpolate(source[index].y, target[index].y, progress)
        .toFixed(2)}`,
    );
  }

  commands.push('Z');
  return commands.join('');
};

const pointsToPath = (points) =>
  points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    .join('');

const splitPathForStroke = (svg, d) => {
  const points = samplePath(svg, d, SAMPLE_COUNT + 1);
  let splitIndex = 0;
  let maxY = -Infinity;

  points.forEach((point, index) => {
    if (point.y > maxY) {
      maxY = point.y;
      splitIndex = index;
    }
  });

  const first = points.slice(0, splitIndex + 1);
  const second = points.slice(splitIndex);
  return [
    pointsToPath(first),
    pointsToPath(second),
    pointsToPath([...first].reverse()),
    pointsToPath([...second].reverse()),
  ];
};

const createOuterStrokePaths = (svg, globePaths) => {
  const strokeAttrs = {
    fill: 'none',
    stroke: 'white',
    'stroke-width': '2.5',
    style: 'will-change:stroke-dashoffset',
  };
  const right = splitPathForStroke(svg, globePaths[0]);
  const left = splitPathForStroke(svg, globePaths[1]);
  const parts = [left[3], left[2], right[1], right[0]];

  return parts.map((part) => {
    const path = createSvgPath(svg, part, strokeAttrs);
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    return { length, path };
  });
};

const finishIntro = ({
  callbacks,
  logo,
  preloader,
  preloaderBg,
  progressBar,
  preloaderProgressWrap,
}) => {
  logo?.classList.remove('is-intro');
  logo?.classList.add('is-on');

  const isHomeBoot = preloader?.dataset.homeBoot === 'true';
  const bgFadeDuration = isHomeBoot ? 0.3 : 0.8;
  const bgFadeStart = isHomeBoot ? 0 : 0.15;
  const progressFadeStart = isHomeBoot ? 0 : 0.2;
  const preloaderFadeStart = isHomeBoot ? 0 : 0.9;
  const preloaderFadeDuration = isHomeBoot ? 0.3 : 0.1;

  const finishTl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      document.documentElement.dataset.introComplete = 'true';
      document.dispatchEvent(new CustomEvent('obys:intro-complete'));
      preloader?.remove();
      document.getElementById('preloader-prg')?.remove();
      callbacks.onComplete?.();
    },
  });

  finishTl
    .to(preloaderProgressWrap, { duration: 0.3, ease: 'power3.in', yPercent: -110 }, 0)
    .to(preloaderBg, { duration: bgFadeDuration, autoAlpha: 0 }, bgFadeStart)
    .to(progressBar, { duration: 0.45, yPercent: -110 }, progressFadeStart)
    .to(
      preloader,
      { duration: preloaderFadeDuration, autoAlpha: 0, pointerEvents: 'none' },
      preloaderFadeStart,
    );

  return finishTl;
};

export const runPreloaderIntro = (callbacks = {}) => {
  const isHome = window.location.pathname === '/';
  const preloader = document.getElementById('preloader');
  const preloaderBg = document.getElementById('preloader-bg');
  const preloaderProgressWrap = document.getElementById('preloader-prg');
  const preloaderProgress = document.querySelector('#preloader-prg > div');
  const progressBar = document.querySelector('#prg > div');
  const logo = document.getElementById('logo');
  const logoRight = document.getElementById('logo-r');
  const logoLeft = document.getElementById('logo-l');
  const logoRightPath = document.querySelector('#logo-r path');
  const logoLeftPath = document.querySelector('#logo-l path');
  const svg = logoRightPath?.closest('svg');

  if (!preloader || !preloaderBg || !logo || !logoRightPath || !logoLeftPath || !svg) {
    callbacks.onComplete?.();
    return null;
  }

  const paths = [logoRightPath, logoLeftPath];
  const logoPaths = paths.map((path) => path.getAttribute('d'));
  const globePaths = paths.map((path) => path.getAttribute('data-d'));

  if (!globePaths.every(Boolean)) {
    callbacks.onComplete?.();
    return null;
  }

  const globeSamples = globePaths.map((path) => samplePath(svg, path));
  const logoSamples = logoPaths.map((path, index) =>
    alignPoints(globeSamples[index], samplePath(svg, path)),
  );
  const outerPaths = createOuterStrokePaths(svg, globePaths);
  const morph = { value: 0 };

  setCounter(preloaderProgress, 0);
  document.documentElement.dataset.introComplete = 'false';

  gsap.set(preloader, { autoAlpha: 1, pointerEvents: 'all', zIndex: 9998 });
  gsap.set(preloaderBg, { autoAlpha: 1, backgroundColor: 'var(--black)' });
  gsap.set(progressBar, { xPercent: -101, yPercent: 0 });
  gsap.set(preloaderProgressWrap, { yPercent: 0 });
  gsap.set(logo, { clearProps: 'opacity,scale', zIndex: 9999 });
  gsap.set([logoRight, logoLeft], { opacity: 0 });
  setAttrs(paths, {
    d: globePaths[0],
    fill: 'none',
    'fill-opacity': '0',
    opacity: '0',
    stroke: 'white',
    'stroke-width': '2.5',
    'stroke-opacity': '1',
  });
  logoLeftPath.setAttribute('d', globePaths[1]);

  let finishTl = null;
  let completed = false;

  const complete = () => {
    if (completed) return;
    completed = true;
    finishTl = finishIntro({
      callbacks,
      logo,
      preloader,
      preloaderBg,
      progressBar,
      preloaderProgressWrap,
    });
  };

  const startHomeIntro = () => {
    if (!isHome) {
      gsap.timeline({ onComplete: complete })
        .to(
          { value: 50 },
          {
            duration: 0.8,
            ease: 'none',
            value: 100,
            onUpdate() {
              setCounter(preloaderProgress, this.targets()[0].value);
            },
          },
          0,
        )
        .to(progressBar, { duration: 0.8, ease: 'power2.inOut', xPercent: 0 }, 0);
      return;
    }

    const detail = {
      handled: false,
      preloader,
      preloaderBg,
      preloaderProgress,
      preloaderProgressWrap,
      progressBar,
      finish: complete,
    };

    document.dispatchEvent(new CustomEvent('obys:home-boot-intro', { detail }));

    if (!detail.handled) {
      gsap.timeline({ onComplete: complete })
        .to(
          { value: 50 },
          {
            duration: 0.8,
            ease: 'none',
            value: 100,
            onUpdate() {
              setCounter(preloaderProgress, this.targets()[0].value);
            },
          },
          0,
        )
        .to(progressBar, { duration: 0.8, ease: 'power2.inOut', xPercent: 0 }, 0);
    }
  };

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
  });

  tl.to(
    outerPaths.map((item) => item.path),
    {
      duration: 1.3,
      ease: 'power3.inOut',
      strokeDashoffset: 0,
      onUpdate() {
        setCounter(preloaderProgress, this.progress() * 30);
      },
    },
    0,
  )
    .to(progressBar, { duration: 1.3, ease: 'power2.inOut', xPercent: -70 }, 0)
    .add(() => {
      outerPaths.forEach(({ path }) => {
        path.style.strokeDashoffset = '0';
        path.style.willChange = '';
      });
      gsap.set([logoRight, logoLeft], { opacity: 1 });
      setAttrs(paths, {
        fill: 'white',
        'fill-opacity': '0',
        opacity: '1',
        stroke: 'white',
        'stroke-width': '2.5',
        'stroke-opacity': '1',
      });
      logoRightPath.setAttribute('d', globePaths[0]);
      logoLeftPath.setAttribute('d', globePaths[1]);
      outerPaths.forEach(({ path }) => path.remove());
    })
    .to(
      morph,
      {
        duration: 1.4,
        ease: 'power3.inOut',
        value: 1,
        onUpdate() {
          paths.forEach((path, index) => {
            path.setAttribute(
              'd',
              interpolatePath(globeSamples[index], logoSamples[index], morph.value),
            );
          });
          setAttrs(paths, {
            fill: 'white',
            'fill-opacity': morph.value.toFixed(3),
            'stroke-opacity': (1 - morph.value).toFixed(3),
          });
          setCounter(preloaderProgress, 30 + this.progress() * 20);
        },
        onComplete() {
          paths.forEach((path, index) => path.setAttribute('d', logoPaths[index]));
          clearAttrs(paths, ['data-d', 'opacity', 'stroke', 'stroke-width', 'stroke-opacity']);
          setAttrs(paths, { fill: 'currentColor', 'fill-opacity': '1' });
        },
      },
      '+=0.05',
    )
    .add(startHomeIntro);

  return {
    kill() {
      tl.kill();
      finishTl?.kill();
      outerPaths.forEach(({ path }) => path.remove());
    },
  };
};
