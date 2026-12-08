import {
  ACESFilmicToneMapping, BufferGeometry, Color, DirectionalLight, FogExp2, Group,
  HemisphereLight, InstancedMesh, Material, Mesh, Object3D, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, WebGLRenderer,
} from "three";
import { buildLandmark } from "./landmarks";
import { buildSky, positionSuns } from "./sky";
import { buildSurface, getPlace } from "./surface";

function releaseMeshes(root: Object3D) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse(object => {
    const mesh = object as Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        materials.add(material);
      }
    }
    if (object instanceof InstancedMesh) object.dispose();
  });
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof Texture) textures.add(value);
    }
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
  for (const geometry of geometries) geometry.dispose();
}

function transitionVeil() {
  const material = new ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { opacity: { value: 0 }, tint: { value: new Color() } },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader: `varying vec2 vUv; uniform float opacity; uniform vec3 tint;
      void main() {
        gl_FragColor = vec4(tint*(.85+.22*vUv.y), opacity);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10000;
  mesh.visible = false;
  return mesh;
}

export function mountDesert(canvas: HTMLCanvasElement, initialId: string): {
  setProject(id: string): void;
  setExploring(enabled: boolean): void;
  turn(radians: number): void;
  dispose(): void;
} {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "default" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, .2, 300);
  const fog = new FogExp2(0xf4bc8a, .0115);
  scene.fog = fog;

  const skyLight = new HemisphereLight(0xffece1, 0xbc8463, 1.56);
  const sun = new DirectionalLight(0xffdeb1, 3.24);
  sun.position.set(-21, 17, -25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 16, bottom: -16, near: 1, far: 76 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.00035;
  sun.shadow.normalBias = .022;
  sun.shadow.radius = 2.4;
  const fill = new DirectionalLight(0xe4e9f4, .94);
  fill.position.set(13, 11, 24);
  const veil = transitionVeil();
  scene.add(skyLight, sun, sun.target, fill, veil);

  let world = new Group();
  let place = getPlace(initialId);
  let sky: ReturnType<typeof buildSky>;
  let activeId = "";
  let requestedId = initialId;
  let width = 0, height = 0;
  let currentX = 0, currentY = 0, targetX = 0, targetY = 0;
  let exploring = false, centered = 0;
  let orbit = 0, targetOrbit = 0, pitch = 0, targetPitch = 0;
  let pointerId: number | null = null, lastX = 0, lastY = 0;
  let transitionStart: number | null = null;
  let lastFrame = 0;
  let frame = 0;
  let visible = true, contextLost = false, disposed = false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function showWorld(id: string) {
    const nextPlace = getPlace(id);
    const next = new Group();
    const nextSky = buildSky(nextPlace);
    next.add(nextSky, buildSurface(nextPlace), buildLandmark(id));
    scene.remove(world);
    releaseMeshes(world);
    world = next;
    scene.add(world);
    place = nextPlace;
    sky = nextSky;
    positionSuns(sky, place, width && height ? width / height : 1);
    activeId = id;
    fog.color.set(place.horizon).lerp(new Color(place.cloud), .12);
    veil.material.uniforms.tint.value.copy(fog.color);
    renderer.shadowMap.needsUpdate = true;
  }

  function requestDraw() {
    if (!frame && !disposed && visible && !document.hidden && !contextLost) {
      frame = requestAnimationFrame(draw);
    }
  }

  function draw(now: number) {
    frame = 0;
    if (!width || !height || !visible || document.hidden || contextLost || disposed) return;
    const dt = Math.min(60, Math.max(10, now - lastFrame));
    lastFrame = now;
    const glide = reduced.matches ? 1 : 1 - Math.exp(-dt / 145);
    currentX += (targetX - currentX) * glide;
    currentY += (targetY - currentY) * glide;
    centered += (Number(exploring) - centered) * glide;
    orbit += (targetOrbit - orbit) * glide;
    pitch += (targetPitch - pitch) * glide;

    let dust = 0;
    if (transitionStart !== null) {
      const progress = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - transitionStart) / 610));
      if (progress >= .42 && activeId !== requestedId) showWorld(requestedId);
      const phase = progress < .42 ? progress / .42 : (1 - progress) / .58;
      dust = phase * phase * (3 - 2 * phase);
      if (progress === 1) transitionStart = null;
    }
    veil.visible = dust > .001;
    veil.material.uniforms.opacity.value = dust * .97;

    const aspect = width / height;
    const narrow = aspect < 1;
    const radius = Math.max(23.7, 9.5 / (aspect * Math.tan(camera.fov * Math.PI / 360))) + dust * .65;
    const yaw = place.yaw + currentX * .057 + orbit;
    const targetHeight = 2.45;
    camera.position.set(
      Math.sin(yaw) * radius,
      targetHeight + radius * (.133 + currentY * .018 + pitch),
      Math.cos(yaw) * radius,
    );
    camera.lookAt(0, targetHeight, 0);
    // Shift the optical center so the architecture clears the desktop text panel.
    const offset = 1 - centered;
    camera.setViewOffset(width, height, -width * (narrow ? .01 : .135) * offset, height * (narrow ? .105 : -.06) * offset, width, height);
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
    const moving = Math.abs(targetX-currentX) + Math.abs(targetY-currentY) +
      Math.abs(targetOrbit-orbit) + Math.abs(targetPitch-pitch) + Math.abs(Number(exploring)-centered);
    if (transitionStart !== null || moving > .001) requestDraw();
  }

  function resize() {
    width = Math.round(canvas.clientWidth);
    height = Math.round(canvas.clientHeight);
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(1_500_000 / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    positionSuns(sky, place, camera.aspect);
    requestDraw();
  }

  function pointer(event: PointerEvent) {
    if (exploring || event.pointerType === "touch" || reduced.matches || !visible) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    targetX = Math.max(-1, Math.min(1, 2 * (event.clientX - bounds.left) / bounds.width - 1));
    targetY = Math.max(-1, Math.min(1, 1 - 2 * (event.clientY - bounds.top) / bounds.height));
    requestDraw();
  }

  function center() { targetX = 0; targetY = 0; requestDraw(); }
  function turn(radians: number) {
    if (!exploring || !Number.isFinite(radians)) return;
    const limit = 65 * Math.PI / 180;
    targetOrbit = Math.max(-limit, Math.min(limit, targetOrbit + radians));
    requestDraw();
  }
  function stopDrag() {
    const captured = pointerId;
    pointerId = null;
    if (captured !== null && canvas.hasPointerCapture(captured)) canvas.releasePointerCapture(captured);
  }
  function startDrag(event: PointerEvent) {
    if (!exploring || !event.isPrimary || event.button !== 0 || pointerId !== null) return;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(pointerId);
  }
  function drag(event: PointerEvent) {
    if (event.pointerId !== pointerId) return;
    turn(-(event.clientX - lastX) * 2.8 / Math.max(270, width));
    targetPitch = Math.max(-.075, Math.min(.25, targetPitch + (event.clientY - lastY) * .65 / Math.max(260, height)));
    lastX = event.clientX;
    lastY = event.clientY;
  }
  function endDrag(event: PointerEvent) { if (pointerId === event.pointerId) stopDrag(); }
  function setExploring(enabled: boolean) {
    if (disposed || exploring === enabled) return;
    exploring = enabled;
    stopDrag();
    targetOrbit = targetPitch = 0;
    center();
  }
  function pause() { cancelAnimationFrame(frame); frame = 0; }
  function visibility() { if (document.hidden) pause(); else requestDraw(); }
  function lost(event: Event) { event.preventDefault(); contextLost = true; stopDrag(); pause(); }
  function restored() {
    contextLost = false;
    renderer.shadowMap.needsUpdate = true;
    resize();
  }

  try {
    showWorld(initialId);
  } catch (error) {
    releaseMeshes(scene);
    renderer.dispose();
    throw error;
  }
  const parent = canvas.parentElement ?? canvas;
  parent.addEventListener("pointermove", pointer, { passive: true });
  parent.addEventListener("pointerleave", center);
  document.addEventListener("visibilitychange", visibility);
  reduced.addEventListener("change", center);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  canvas.addEventListener("pointerdown", startDrag);
  canvas.addEventListener("pointermove", drag);
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", endDrag);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestDraw(); else pause();
  });
  intersection.observe(canvas);
  resize();
  // The host can replace its poster immediately once mountDesert returns.
  pause();
  draw(performance.now());

  return {
    setProject(id) {
      if (id === requestedId || disposed) return;
      setExploring(false);
      requestedId = id;
      transitionStart = performance.now();
      requestDraw();
    },
    setExploring,
    turn,
    dispose() {
      if (disposed) return;
      disposed = true;
      stopDrag();
      pause();
      intersection.disconnect();
      sizes.disconnect();
      parent.removeEventListener("pointermove", pointer);
      parent.removeEventListener("pointerleave", center);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", center);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      canvas.removeEventListener("pointerdown", startDrag);
      canvas.removeEventListener("pointermove", drag);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("lostpointercapture", endDrag);
      releaseMeshes(scene);
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
