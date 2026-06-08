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
import { gsap } from 'gsap';

const lerp = (start, end, amount) => start + (end - start) * amount;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const getViewport = () => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

const getGalleryRect = () => {
  const gallery = document.getElementById('wo-ga');
  return gallery?.getBoundingClientRect() || null;
};

const createTexture = (loader, image, onLoad) => {
  const texture = loader.load(image.src, (loadedTexture) => {
    loadedTexture.colorSpace = SRGBColorSpace;
    loadedTexture.minFilter = LinearFilter;
    loadedTexture.magFilter = LinearFilter;
    onLoad?.(loadedTexture.image);
  });
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
};

export const createWorkGalleryScene = (work) => {
  const canvas = document.getElementById('gl');
  const gallery = document.getElementById('wo-ga');
  const galleryRect = getGalleryRect();
  const images = work?.images?.length ? work.images : [];

  if (!canvas || !gallery || !galleryRect || images.length === 0) return null;

  canvas.style.opacity = '';
  canvas.style.zIndex = '';
  gallery.classList.add('is-webgl');

  const viewport = getViewport();
  const scene = new Scene();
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
  const meshes = images.map((image, index) => {
    const material = new MeshBasicMaterial({
      opacity: 0,
      transparent: true,
    });
    const mesh = new Mesh(geometry, material);
    mesh.userData.aspect = 1.35;
    mesh.userData.revealX = 0;
    mesh.userData.visible = false;
    material.map = createTexture(loader, image, (loadedImage) => {
      if (loadedImage?.width && loadedImage?.height) {
        mesh.userData.aspect = loadedImage.width / loadedImage.height;
        if (index === 0 && !interacted) centerFirstImage();
        positionMeshes();
      }
    });
    mesh.userData.index = index;
    scene.add(mesh);
    return mesh;
  });

  let frame = 0;
  let destroyed = false;
  let revealed = false;
  let interacted = false;
  let lastTotal = 0;
  let scroll = 0;
  let scrollTarget = 0;

  const layout = () => {
    const rect = getGalleryRect();
    if (!rect) return { rect: galleryRect, heights: [], total: 1 };

    const heights = meshes.map((mesh) => rect.width / mesh.userData.aspect);
    const total = heights.reduce((sum, height) => sum + height, 0);
    lastTotal = total || lastTotal;
    return { heights, rect, total };
  };

  const centerFirstImage = () => {
    const { heights } = layout();
    if (!heights[0]) return;
    scroll = -(window.innerHeight / 2 - heights[0] / 2);
    scrollTarget = scroll;
  };

  const positionMeshes = () => {
    const { heights, rect, total } = layout();
    const count = meshes.length;
    const placed = new Uint8Array(count);

    if (!count || !total) return;

    meshes.forEach((mesh) => {
      mesh.userData.visible = false;
      mesh.material.opacity = 0;
    });

    let itemTop = -scroll;
    const loopHeight = total * 0.85;

    while (itemTop < -loopHeight) itemTop += loopHeight;
    while (itemTop > 0) itemTop -= loopHeight;

    let visibleCount = 0;
    const maxSteps = count * 5;

    for (let step = 0; step < maxSteps; step += 1) {
      const index = step % count;
      const mesh = meshes[index];
      const naturalHeight = heights[index];
      const distance = Math.abs(itemTop + naturalHeight / 2 - window.innerHeight / 2) / window.innerHeight;
      const scaleFactor = clamp(1 - distance * 0.3, 0.85, 1);
      const height = naturalHeight * scaleFactor;
      const width = rect.width * scaleFactor;

      if (!placed[index] && itemTop + height > -height && itemTop < window.innerHeight + height) {
        placed[index] = 1;
        visibleCount += 1;

        const left = rect.left + rect.width - width + (mesh.userData.revealX || 0);
        mesh.position.x = left + width / 2 - window.innerWidth / 2;
        mesh.position.y = window.innerHeight / 2 - (itemTop + height / 2);
        mesh.position.z = index * 0.01;
        mesh.scale.x = width;
        mesh.scale.y = height;
        mesh.material.opacity = 1;
        mesh.userData.visible = true;
      }

      itemTop += height;
      if (visibleCount === count && itemTop > window.innerHeight) break;
    }
  };

  const onWheel = (event) => {
    event.preventDefault();
    interacted = true;
    scrollTarget += event.deltaY;
  };

  const resize = () => {
    const next = getViewport();
    camera.left = next.width / -2;
    camera.right = next.width / 2;
    camera.top = next.height / 2;
    camera.bottom = next.height / -2;
    camera.updateProjectionMatrix();
    renderer.setSize(next.width, next.height, false);
    const beforeTotal = lastTotal;
    const nextLayout = layout();
    if (interacted && beforeTotal > 0 && nextLayout.total > 0) {
      const ratio = nextLayout.total / beforeTotal;
      scroll *= ratio;
      scrollTarget *= ratio;
    } else if (!interacted) {
      centerFirstImage();
    }
    positionMeshes();
  };

  const render = () => {
    if (destroyed) return;
    scroll = lerp(scroll, scrollTarget, 0.09);
    positionMeshes();
    renderer.render(scene, camera);
    frame = window.requestAnimationFrame(render);
  };

  window.addEventListener('resize', resize);
  window.addEventListener('wheel', onWheel, { passive: false });
  meshes.forEach((mesh) => {
    mesh.userData.revealX = galleryRect.width;
  });
  centerFirstImage();
  render();

  return {
    show({ delay = 0 } = {}) {
      if (revealed) return;
      revealed = true;
      positionMeshes();

      const visibleMeshes = meshes.filter((mesh) => mesh.userData.visible);
      const ordered = [];
      let start = 0;
      let end = visibleMeshes.length - 1;

      while (start <= end) {
        ordered.push(visibleMeshes[start]);
        if (start !== end) ordered.push(visibleMeshes[end]);
        start += 1;
        end -= 1;
      }

      ordered.forEach((mesh, index) => {
        gsap.killTweensOf(mesh.userData);
        mesh.userData.revealX = layout().rect.width;
        gsap.to(mesh.userData, {
          delay: delay + Math.floor(index / 2) * 0.08,
          duration: 1.2,
          ease: 'power4.out',
          revealX: 0,
        });
      });

      meshes.forEach((mesh) => {
        if (!mesh.userData.visible) mesh.userData.revealX = 0;
      });
    },
    hide({ duration = 0.7 } = {}) {
      const { rect } = layout();
      const visibleMeshes = meshes.filter((mesh) => mesh.userData.visible);

      revealed = false;
      visibleMeshes.forEach((mesh, index) => {
        gsap.killTweensOf(mesh.userData);
        gsap.to(mesh.userData, {
          delay: index * 0.025,
          duration,
          ease: 'power3.inOut',
          revealX: rect.width,
        });
      });
      gsap.to(visibleMeshes.map((mesh) => mesh.material), {
        delay: 0.25,
        duration: 0.35,
        ease: 'power2.inOut',
        opacity: 0,
      });
    },
    destroy() {
      destroyed = true;
      gallery.classList.remove('is-webgl');
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('wheel', onWheel);
      gsap.killTweensOf(meshes.map((mesh) => mesh.userData));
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
