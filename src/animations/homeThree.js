import { gsap } from 'gsap';
import {
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from 'three';
import { works } from '../data/siteData.js';

const modeSelectors = [
  '#ho-wo-0 > .ho-wo-s a',
  '#ho-wo-1 > .ho-wo-s a',
  '#ho-wo-2 .ho-wo-2-img',
];

const clampSize = (value) => Math.max(value, 1);

const getViewport = () => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

const rectToWorld = (rect, viewport) => ({
  x: rect.left + rect.width / 2 - viewport.width / 2,
  y: viewport.height / 2 - (rect.top + rect.height / 2),
  width: clampSize(rect.width),
  height: clampSize(rect.height),
});

const mix = (start, end, amount) => start + (end - start) * amount;

const getModeTargets = (mode, viewport) =>
  gsap.utils.toArray(modeSelectors[mode]).map((element) => {
    const rect = element.getBoundingClientRect();
    return rectToWorld(rect, viewport);
  });

const createTexture = (loader, src) => {
  const texture = loader.load(src);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
};

export const createHomeThreeScene = () => {
  const canvas = document.getElementById('gl');
  if (!canvas) return null;

  canvas.style.opacity = '';
  canvas.style.zIndex = '';

  const scene = new Scene();
  const viewport = getViewport();
  const camera = new OrthographicCamera(
    viewport.width / -2,
    viewport.width / 2,
    viewport.height / 2,
    viewport.height / -2,
    -1000,
    1000,
  );
  camera.position.z = 10;

  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    canvas,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(viewport.width, viewport.height, false);

  const loader = new TextureLoader();
  const geometry = new PlaneGeometry(1, 1, 12, 12);
  const loopingWorks = [...works, ...works];
  const meshes = loopingWorks.map((work, index) => {
    const material = new MeshBasicMaterial({
      opacity: 0,
      transparent: true,
    });
    const mesh = new Mesh(geometry, material);
    mesh.userData.index = index;
    mesh.userData.slug = work.slug;
    mesh.userData.textureLoaded = false;
    mesh.scale.set(1, 1, 1);
    scene.add(mesh);
    return mesh;
  });

  let mode = 0;
  let frame = 0;
  let destroyed = false;
  let hiding = false;
  let bootTimeline = null;

  const render = () => {
    if (destroyed) return;
    renderer.render(scene, camera);
    frame = window.requestAnimationFrame(render);
  };

  const ensureTexture = (index) => {
    const mesh = meshes[index];
    const work = loopingWorks[index];

    if (!mesh || !work || mesh.userData.textureLoaded) return;

    mesh.material.map = createTexture(loader, work.thumbnail);
    mesh.material.needsUpdate = true;
    mesh.userData.textureLoaded = true;
  };

  const resize = () => {
    const next = getViewport();
    camera.left = next.width / -2;
    camera.right = next.width / 2;
    camera.top = next.height / 2;
    camera.bottom = next.height / -2;
    camera.updateProjectionMatrix();
    renderer.setSize(next.width, next.height, false);
    setMode(mode, { immediate: true });
  };

  const setMode = (nextMode, { immediate = false } = {}) => {
    mode = nextMode;
    const nextViewport = getViewport();
    const targets = getModeTargets(nextMode, nextViewport);

    meshes.forEach((mesh, index) => {
      const target = targets[index];
      const isVisible = Boolean(target);
      const duration = immediate ? 0 : 1.15;
      const ease = nextMode === 2 ? 'power4.out' : 'power3.inOut';
      const z = nextMode === 2 ? (index % 19) * 0.01 : 0;

      gsap.killTweensOf([
        mesh.position,
        mesh.scale,
        mesh.rotation,
        mesh.material,
      ]);

      if (!isVisible) {
        gsap.to(mesh.material, {
          duration: immediate ? 0 : 0.35,
          opacity: 0,
        });
        return;
      }

      ensureTexture(index);

      gsap.to(mesh.position, {
        duration,
        ease,
        x: target.x,
        y: target.y,
        z,
      });
      gsap.to(mesh.scale, {
        duration,
        ease,
        x: target.width,
        y: target.height,
        z: 1,
      });
      gsap.to(mesh.rotation, {
        duration,
        ease,
        x: 0,
        y: 0,
        z: 0,
      });
      gsap.to(mesh.material, {
        duration: immediate ? 0 : 0.45,
        ease: 'power2.out',
        opacity: 1,
      });
    });
  };

  const syncToDom = (nextMode = mode) => {
    mode = nextMode;
    const nextViewport = getViewport();
    const targets = getModeTargets(nextMode, nextViewport);

    meshes.forEach((mesh, index) => {
      const target = targets[index];

      if (!target) {
        mesh.material.opacity = 0;
        return;
      }

      ensureTexture(index);
      mesh.position.set(target.x, target.y, nextMode === 2 ? (index % 19) * 0.01 : 0);
      mesh.scale.set(target.width, target.height, 1);
      mesh.rotation.set(0, 0, 0);
      if (hiding) mesh.material.opacity = 0;
      else if (mesh.material.opacity < 0.98) mesh.material.opacity = 1;
    });
  };

  const setProgress = (el, value) => {
    if (el) el.textContent = String(Math.round(value)).padStart(2, '0');
  };

  const getUnderLogoTargets = (count, targets) => {
    const logo = document.getElementById('logo');
    const viewportNow = getViewport();
    const logoBottom = logo?.getBoundingClientRect().bottom ?? viewportNow.height / 2 + 104;
    let top = logoBottom + 5;

    return targets.slice(0, count).map((target) => {
      const under = {
        x: 0,
        y: viewportNow.height / 2 - (top + target.height / 2),
        width: target.width,
        height: target.height,
      };
      top += target.height + 5;
      return under;
    });
  };

  const playBootIntro = ({
    preloader,
    preloaderBg,
    preloaderProgress,
    preloaderProgressWrap,
    progressBar,
    onComplete,
  } = {}) => {
    bootTimeline?.kill();
    mode = 0;

    const viewportNow = getViewport();
    const targets = getModeTargets(0, viewportNow);
    const visibleCount = Math.min(works.length, 6, targets.length, meshes.length);
    const underTargets = getUnderLogoTargets(visibleCount, targets);
    const progress = { value: 50 };
    const canvasPreviousZ = canvas.style.zIndex;

    if (preloader) preloader.dataset.homeBoot = 'true';
    canvas.style.zIndex = '9999';
    gsap.killTweensOf(meshes.flatMap((mesh) => [mesh.position, mesh.scale, mesh.material]));

    meshes.forEach((mesh, index) => {
      if (index < visibleCount) ensureTexture(index);

      const target = targets[index] || targets[index % targets.length];
      mesh.rotation.set(0, 0, 0);
      mesh.position.set(0, 0, index * 0.01);
      mesh.scale.set(0, 0, 1);
      mesh.material.opacity = index < visibleCount && target ? 1 : 0;
    });

    const stackStart = 0;
    const stackDuration = 1.2;
    const stackStagger = 0.14;
    const moveDuration = 0.9;
    const moveStart = stackDuration + Math.max(0, visibleCount - 1) * stackStagger;
    const spreadStart = moveStart + moveDuration;
    const homeSpreadStart = spreadStart + 0.3;
    const spread = { value: 0 };
    let spreadStates = [];

    const updateSpread = () => {
      const p = spread.value;
      meshes.forEach((mesh, index) => {
        const state = spreadStates[index];
        if (!state) return;

        mesh.position.x = mix(state.fromX, state.target.x, p);
        mesh.position.y = mix(state.fromY, state.target.y, p);
        mesh.position.z = index * 0.01;
        mesh.scale.x = mix(state.fromW, state.target.width, p);
        mesh.scale.y = mix(state.fromH, state.target.height, p);
        mesh.material.opacity = mix(state.fromOp, 1, p);
      });
    };

    const completeSpread = () => {
      spreadStates.forEach((state, index) => {
        if (!state) return;
        const mesh = meshes[index];
        mesh.position.set(state.target.x, state.target.y, index * 0.01);
        mesh.scale.set(state.target.width, state.target.height, 1);
        mesh.material.opacity = 1;
      });
    };

    bootTimeline = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        bootTimeline = null;
        onComplete?.();
        gsap.delayedCall(2.1, () => {
          canvas.style.zIndex = canvasPreviousZ;
        });
      },
    });

    for (let index = 0; index < visibleCount; index += 1) {
      const mesh = meshes[index];
      const target = targets[index];
      const under = underTargets[index];

      bootTimeline.to(
        mesh.scale,
        {
          duration: stackDuration,
          ease: 'power4.out',
          x: target.width,
          y: target.height,
        },
        stackStart + index * stackStagger,
      );
      bootTimeline.to(
        mesh.position,
        {
          duration: moveDuration,
          ease: 'power3.inOut',
          x: under.x,
          y: under.y,
        },
        moveStart,
      );
    }

    bootTimeline
      .to(
        progress,
        {
          duration: spreadStart,
          ease: 'none',
          value: 88,
          onUpdate: () => setProgress(preloaderProgress, progress.value),
        },
        0,
      )
      .to(
        progressBar,
        {
          duration: spreadStart,
          ease: 'power2.inOut',
          xPercent: -10,
        },
        0,
      )
      .to(preloaderProgressWrap, { duration: 0.3, ease: 'power3.in', yPercent: -110 }, spreadStart)
      .add(() => {
        if (preloader) preloader.style.backgroundColor = 'white';
        const logo = document.getElementById('logo');
        logo?.classList.remove('is-intro');
        logo?.classList.add('is-on');
        logo?.classList.add('is-spread');
      }, spreadStart)
      .to(preloaderBg, { duration: 0.3, opacity: 0 }, spreadStart)
      .add(() => {
        const currentTargets = getModeTargets(0, getViewport());
        spread.value = 0;
        spreadStates = meshes.map((mesh, index) => {
          const target = currentTargets[index];
          if (!target) return null;

          ensureTexture(index);

          return {
            fromH: index < visibleCount ? mesh.scale.y : target.height,
            fromOp: index < visibleCount ? mesh.material.opacity : 0,
            fromW: index < visibleCount ? mesh.scale.x : target.width,
            fromX: index < visibleCount ? mesh.position.x : target.x,
            fromY: index < visibleCount ? mesh.position.y : target.y,
            target,
          };
        });
      }, homeSpreadStart)
      .to(spread, {
        duration: 1.6,
        ease: 'power3.inOut',
        value: 1,
        onUpdate: updateSpread,
        onComplete: completeSpread,
      }, homeSpreadStart)
      .to(
        progress,
        {
          duration: 1.6,
          ease: 'none',
          value: 100,
          onUpdate: () => setProgress(preloaderProgress, progress.value),
          onComplete: () => setProgress(preloaderProgress, 100),
        },
        homeSpreadStart,
      )
      .to(progressBar, { duration: 1.6, ease: 'power2.inOut', xPercent: 0 }, homeSpreadStart);

    return bootTimeline;
  };

  window.addEventListener('resize', resize);
  render();

  return {
    playBootIntro,
    hide({ duration = 0.65 } = {}) {
      hiding = true;
      bootTimeline?.kill();
      gsap.killTweensOf(meshes.map((mesh) => mesh.material));
      gsap.to(meshes.map((mesh) => mesh.material), {
        duration,
        ease: 'power3.inOut',
        opacity: 0,
      });
    },
    setMode,
    syncToDom,
    destroy() {
      destroyed = true;
      bootTimeline?.kill();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      gsap.killTweensOf(meshes.flatMap((mesh) => [
        mesh.position,
        mesh.scale,
        mesh.rotation,
        mesh.material,
      ]));
      meshes.forEach((mesh) => {
        scene.remove(mesh);
        mesh.material.map?.dispose();
        mesh.material.dispose();
      });
      geometry.dispose();
      renderer.clear();
      renderer.dispose();
      canvas.width = canvas.width;
      canvas.style.zIndex = '';
      canvas.style.opacity = '';
    },
  };
};
