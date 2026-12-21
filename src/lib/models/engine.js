// three.js side of the CanSat models. Imported lazily, so three.js only
// downloads once the models section is close to the viewport.
import {
  BackSide,
  Box3,
  Color,
  LineBasicMaterial,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const HIGHLIGHT = new Color('#7b4dff');
const BLACK = new Color(0);
const UP = new Vector3(0, 1, 0);
const MAX_PIXELS = 4.2e6; // cap for the full-screen viewer on large, dense screens
const IDLE_SPEED = MathUtils.degToRad(14); // per second, while a taken-apart card is hovered
const IDLE_DELAY = 3500; // ms without interaction before the viewer starts turning

// Slow devices: when most frames of a movement take longer than SLOW_FRAME,
// every view draws fewer pixels from then on, down to MIN_RATIO per CSS pixel.
const SLOW_FRAME = 40; // ms, so phones held at 30 fps to save power keep full detail
const WINDOW = 16; // frames looked at together
const MIN_RATIO = 1;
let detail = 1; // shared, so the viewer starts where the cards left off

// ---------- loading ----------
const cache = new Map();
function loadTemplate(url) {
  if (!cache.has(url)) {
    const p = new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(url)
      .then((gltf) => gltf.scene);
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url);
}

// ---------- outlines ----------
// Like a CAD view: thin dark lines on the sharp edges (baked into the model
// files as line primitives), plus an outline round the silhouette that
// follows the view. Both hang under each part, so they move with it.
const LINE = '#16171b';

// The back faces, pushed out along the normals by a fixed number of pixels.
// Where they show past the model they draw its outline.
function silhouetteMaterial(uniforms) {
  return new ShaderMaterial({
    uniforms,
    side: BackSide,
    vertexShader: /* glsl */ `
      uniform vec2 resolution;
      uniform float width;
      void main() {
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
        float len = length(dir);
        if (len > 1e-5) clip.xy += dir / len * width * 2.0 / resolution * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      void main() { gl_FragColor = vec4(color, 1.0); }`,
  });
}

const helper = (o) => {
  o.userData.helper = true;
  o.raycast = () => {};
  o.castShadow = false;
  o.receiveShadow = false;
};

// A copy of the model with its own materials, so highlighting a part in one
// view leaves the other views alone. Geometry is shared.
function instantiate(template, lineMaterial, hullMaterial) {
  const root = template.clone(true);
  const parts = new Map();
  for (const node of root.children) {
    const meshes = [];
    node.traverse((o) => {
      if (o.isLineSegments) {
        o.material = lineMaterial;
        helper(o);
      } else if (o.isMesh) meshes.push(o);
    });
    for (const o of meshes) {
      o.material = o.material.clone();
      o.material.flatShading = false;
      // keep the surfaces just behind their edge lines
      o.material.polygonOffset = true;
      o.material.polygonOffsetFactor = 1;
      o.material.polygonOffsetUnits = 1;
      o.castShadow = true;
      o.receiveShadow = true;
      o.userData.part = node.name;
      const hull = new o.constructor(o.geometry, hullMaterial);
      helper(hull);
      o.add(hull);
    }
    parts.set(node.name, { node, extras: node.userData || {} });
  }
  return { root, parts };
}

// ---------- explode ----------
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const progress = (t, [a, b]) => ease(MathUtils.clamp((t - a) / (b - a), 0, 1));
const tmpV = new Vector3();
const tmpQ = new Quaternion();
const pivot = new Vector3();
const axis = new Vector3();

// moves: { partId: [{ at: [start, end], by | out | fold | spin | turn }] }
//   by: [x, y, z] mm    out: mm along the part's outward direction
//   fold: degrees about the part's hinge    spin: degrees about the vertical axis
//   turn: degrees about the part's own shaft (the propellers)
// turntable: { at, deg } turns the whole model
function applyExplode(model, { moves, turntable }, t) {
  for (const [id, { node, extras }] of model.parts) {
    node.position.set(0, 0, 0);
    node.quaternion.identity();
    const list = moves[id];
    if (!list) continue;
    for (const m of list) {
      const k = progress(t, m.at);
      if (m.fold !== undefined && extras.hinge) {
        axis
          .set(...extras.out)
          .cross(UP)
          .normalize();
        tmpQ.setFromAxisAngle(axis, MathUtils.degToRad(m.fold) * (1 - k));
        pivot.set(...extras.hinge);
        node.quaternion.premultiply(tmpQ);
        node.position.sub(pivot).applyQuaternion(tmpQ).add(pivot);
      } else if (m.turn !== undefined && extras.shaft) {
        tmpQ.setFromAxisAngle(UP, MathUtils.degToRad(m.turn) * k);
        pivot.set(...extras.shaft);
        node.quaternion.premultiply(tmpQ);
        node.position.sub(pivot).applyQuaternion(tmpQ).add(pivot);
      } else if (m.spin !== undefined) {
        tmpQ.setFromAxisAngle(UP, MathUtils.degToRad(m.spin) * k);
        node.quaternion.premultiply(tmpQ);
        node.position.applyQuaternion(tmpQ);
      } else if (m.out !== undefined && extras.out) {
        node.position.addScaledVector(tmpV.set(...extras.out), m.out * k);
      } else if (m.by) {
        node.position.add(tmpV.set(...m.by).multiplyScalar(k));
      }
    }
  }
  model.root.rotation.y = turntable
    ? MathUtils.degToRad(turntable.deg) * progress(t, turntable.at)
    : 0;
  model.root.updateMatrixWorld(true);
}

// Vertical extent and horizontal radius around the model's axis. They do not
// change when the model turns, so the camera framing stays steady.
const SAMPLES = 9;
function measure(model, config) {
  const out = [];
  const box = new Box3();
  for (let i = 0; i < SAMPLES; i++) {
    applyExplode(model, config, i / (SAMPLES - 1));
    let yMin = Infinity;
    let yMax = -Infinity;
    let r = 0;
    for (const { node } of model.parts.values()) {
      box.setFromObject(node);
      if (box.isEmpty()) continue;
      yMin = Math.min(yMin, box.min.y);
      yMax = Math.max(yMax, box.max.y);
      for (const x of [box.min.x, box.max.x])
        for (const z of [box.min.z, box.max.z])
          r = Math.max(r, Math.hypot(x, z));
    }
    out.push({ yMin, yMax, r });
  }
  return (t) => {
    const f = MathUtils.clamp(t, 0, 1) * (SAMPLES - 1);
    const i = Math.min(SAMPLES - 2, Math.floor(f));
    const k = f - i;
    const a = out[i];
    const b = out[i + 1];
    return {
      yMin: MathUtils.lerp(a.yMin, b.yMin, k),
      yMax: MathUtils.lerp(a.yMax, b.yMax, k),
      r: MathUtils.lerp(a.r, b.r, k),
    };
  };
}

// ---------- stage ----------
export async function createStage(
  canvas,
  { url, config, interactive = false, assembled = false, onChange }
) {
  const view = config.view;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // the light stands still, so the shadows are only redrawn when parts move
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.42;

  const outline = {
    resolution: { value: new Vector2(1, 1) },
    width: { value: 1 },
    color: { value: new Color(LINE) },
  };
  const lineMaterial = new LineBasicMaterial({
    color: LINE,
    transparent: true,
    opacity: 0.7,
  });
  const hullMaterial = silhouetteMaterial(outline);
  const model = instantiate(
    await loadTemplate(url),
    lineMaterial,
    hullMaterial
  );
  scene.add(model.root);
  const bounds = measure(model, config);

  // camera direction from the configured azimuth and elevation
  const around = (deg, elev) =>
    new Vector3().setFromSphericalCoords(
      1,
      MathUtils.degToRad(90 - elev),
      MathUtils.degToRad((view.azimuth ?? 30) + deg)
    );
  const dir = around(0, view.elevation ?? 15);

  // Studio lighting, fixed to the model's surroundings: a key light from the
  // upper left with soft shadows, a dim fill from the right, a rim from behind.
  const full = bounds(1);
  const rest = bounds(0);
  const extent = Math.max(full.yMax - full.yMin, full.r * 2, 1);
  const centreY = (full.yMin + full.yMax) / 2;
  const aim = (light, deg, elev) => {
    light.position.copy(around(deg, elev)).multiplyScalar(extent * 2);
    light.position.y += centreY;
    light.target.position.set(0, centreY, 0);
    scene.add(light, light.target);
  };
  scene.add(new HemisphereLight('#eef1f7', '#2a2d36', 0.35));
  const key = new DirectionalLight('#fff8f0', 2.6);
  aim(key, -55, 48);
  key.castShadow = true;
  const sc = key.shadow.camera;
  sc.left = sc.bottom = -extent * 0.75;
  sc.right = sc.top = extent * 0.75;
  sc.near = extent * 0.5;
  sc.far = extent * 4;
  key.shadow.mapSize.setScalar(interactive ? 2048 : 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.35;
  key.shadow.radius = 3;
  aim(new DirectionalLight('#dfe6ff', 0.55), 70, 12);
  aim(new DirectionalLight('#ffffff', 1.3), 175, 35);

  const camera = new PerspectiveCamera(view.fov ?? 26, 1, 1, extent * 20);
  const right = new Vector3()
    .crossVectors(dir.clone().negate(), UP)
    .normalize();
  const upv = new Vector3().crossVectors(right, dir.clone().negate());

  let t = 0;
  let target = 0;
  let duration = view.duration ?? 1.8;
  let width = 0;
  let height = 0;
  let drawnDetail = 0;
  let slowFrames = 0;
  let seenFrames = 0;
  let frame = 0;
  let last = 0;
  let disposed = false;
  let hovered = null;
  let controls = null;
  let finished = null;
  let inLoop = false;
  let pending = false;
  let spinning = false;
  let held = false;
  let idleTimer = 0;

  // viewer: stop turning while someone interacts, start again once they stop
  function wake(busyNow) {
    if (!controls) return;
    clearTimeout(idleTimer);
    controls.autoRotate = false;
    if (busyNow || held) return;
    idleTimer = setTimeout(() => {
      controls.autoRotate = true;
      invalidate();
    }, IDLE_DELAY);
  }
  let idle = 0; // extra turn from idling, in radians

  function pose() {
    applyExplode(model, config, t);
    if (idle) {
      model.root.rotation.y += idle;
      model.root.updateMatrixWorld(true);
    }
    renderer.shadowMap.needsUpdate = true;
  }

  // distance at which the model's cylinder of space fits the view
  function fit(at = t) {
    const b = bounds(at);
    const centre = new Vector3(0, middle(at), 0);
    const half = (b.yMax - b.yMin) / 2;
    const tanV = Math.tan(MathUtils.degToRad(camera.fov) / 2);
    const tanH = tanV * (width / Math.max(1, height));
    const margin =
      (view.margin ?? 1.1) * (interactive ? (width < 720 ? 1.08 : 0.95) : 1);
    let dist = 0;
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      for (const y of [-half, half]) {
        tmpV.set(Math.cos(ang) * b.r, y, Math.sin(ang) * b.r);
        const z = tmpV.dot(dir);
        dist = Math.max(
          dist,
          z + (Math.abs(tmpV.dot(right)) * margin) / tanH,
          z + (Math.abs(tmpV.dot(upv)) * margin) / tanV
        );
      }
    }
    return { centre, dist };
  }

  const middle = (at) => {
    const b = bounds(at);
    return (b.yMin + b.yMax) / 2;
  };

  // viewer: keep the orbit point at the model's middle while it comes apart
  // or together. The camera moves along, so the user's angle and zoom stay.
  function followMiddle(from, to) {
    const dy = middle(to) - middle(from);
    controls.target.y += dy;
    camera.position.y += dy;
  }

  function placeCamera() {
    const { centre, dist } = fit();
    camera.position.copy(centre).addScaledVector(dir, dist);
    camera.lookAt(centre);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === width && h === height && detail === drawnDetail) return;
    width = w;
    height = h;
    drawnDetail = detail;
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (w * h * ratio * ratio > MAX_PIXELS)
      ratio = Math.max(1, Math.sqrt(MAX_PIXELS / (w * h)));
    ratio = Math.max(MIN_RATIO, ratio * detail);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(outline.resolution.value);
    outline.width.value = ratio; // one CSS pixel
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    if (!controls) placeCamera();
  }

  // The depth range fits closely round the model. A wide one leaves too little
  // precision for surfaces a hair apart, like the artwork on the circuit
  // boards, and they flicker through each other as the view moves.
  function fitDepth() {
    const b = bounds(t);
    const reach = Math.hypot(b.r, (b.yMax - b.yMin) / 2) * 1.25;
    const dist = camera.position.distanceTo(tmpV.set(0, middle(t), 0));
    camera.near = Math.max(1, dist - reach);
    camera.far = dist + reach;
    camera.updateProjectionMatrix();
  }

  function render() {
    fitDepth();
    renderer.render(scene, camera);
    onChange?.();
  }

  // Counts slow frames while something moves; one long pause does not matter.
  function watchSpeed(ms) {
    seenFrames++;
    if (ms > SLOW_FRAME) slowFrames++;
    if (seenFrames < WINDOW) return;
    if (slowFrames > WINDOW / 2 && renderer.getPixelRatio() > MIN_RATIO)
      detail *= 0.7;
    seenFrames = slowFrames = 0;
  }

  function loop(now) {
    if (disposed) return;
    inLoop = true;
    if (last) watchSpeed(now - last);
    if (detail !== drawnDetail) resize();
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    let busy = false;
    if (t !== target) {
      // taking apart runs at the full pace, putting together a little faster
      const d = target > t ? duration : duration * 0.6;
      const step = d > 0 ? dt / d : 1;
      const before = t;
      t = target > t ? Math.min(target, t + step) : Math.max(target, t - step);
      // coming back together also undoes the idle turn
      if (target < before) idle *= before > 0 ? t / before : 0;
      pose();
      if (controls) followMiddle(before, t);
      else placeCamera();
      busy = t !== target;
      if (!busy && finished) {
        const done = finished;
        finished = null;
        done();
      }
    }
    if (spinning && t === 1 && target === 1) {
      idle += IDLE_SPEED * dt;
      pose();
      busy = true;
    }
    if (controls && controls.update()) busy = true;
    render();
    inLoop = false;
    // Exactly one loop per frame. Requests made while it runs (the controls
    // send one on every update) only ask for the next frame.
    const again = busy || pending;
    pending = false;
    frame = again ? requestAnimationFrame(loop) : 0;
    if (!again) last = 0;
  }

  function invalidate() {
    if (disposed) return;
    if (inLoop) pending = true;
    else if (!frame) frame = requestAnimationFrame(loop);
  }

  const ro = new ResizeObserver(() => {
    resize();
    invalidate();
  });
  ro.observe(canvas);
  resize();

  if (interactive) {
    // the viewer opens taken apart, or put together to come apart in view
    t = target = assembled ? 0 : 1;
    pose();
    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.8;
    // far enough away for the taken-apart model, around its middle as it is now
    const { dist } = fit(1);
    const centre = new Vector3(0, middle(t), 0);
    controls.target.copy(centre);
    camera.position.copy(centre).addScaledVector(dir, dist);
    controls.minDistance = Math.max(rest.yMax - rest.yMin, rest.r * 2) * 0.45;
    controls.maxDistance = dist * 2.5;
    controls.addEventListener('change', invalidate);
    // turn slowly after a few seconds without interaction
    controls.autoRotateSpeed = 1.2;
    controls.addEventListener('start', () => wake(true));
    controls.addEventListener('end', () => wake(false));
    controls.update();
    wake(false);
  } else {
    pose();
    placeCamera();
  }

  // compile the shaders off the main thread where the browser allows it,
  // so the first frame does not stall scrolling
  await renderer.compileAsync(scene, camera);

  // ---------- picking ----------
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(
      ((clientX - r.left) / r.width) * 2 - 1,
      -((clientY - r.top) / r.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(model.root, true)[0];
    if (!hit) return null;
    const part = model.parts.get(hit.object.userData.part);
    return {
      id: part.node.name,
      local: part.node.worldToLocal(hit.point.clone()),
    };
  }

  function highlight(id) {
    if (hovered === id) return;
    for (const pid of [hovered, id]) {
      const part = pid && model.parts.get(pid);
      if (!part) continue;
      part.node.traverse((o) => {
        if (!o.isMesh || o.userData.helper) return;
        o.material.emissive.copy(pid === id ? HIGHLIGHT : BLACK);
        o.material.emissiveIntensity = pid === id ? 0.22 : 0;
      });
    }
    hovered = id;
    invalidate();
  }

  // screen position of a point given in a part's local space
  const proj = new Vector3();
  function project(id, local) {
    const part = model.parts.get(id);
    if (!part || !width) return null;
    proj.copy(local).applyMatrix4(part.node.matrixWorld).project(camera);
    return {
      x: ((proj.x + 1) / 2) * width,
      y: ((1 - proj.y) / 2) * height,
      behind: proj.z > 1,
    };
  }

  render();

  return {
    get exploded() {
      return target === 1;
    },
    // viewer: hold the turning still, e.g. while a part is pointed at
    hold(on) {
      if (held === on) return;
      held = on;
      wake(on);
    },
    // turn slowly while taken apart (the cards, while hovered)
    spin(on) {
      spinning = on;
      invalidate();
    },
    explode(on, opts = {}) {
      // undo whole turns, so coming back together takes the short way
      if (!on)
        idle = MathUtils.euclideanModulo(idle + Math.PI, Math.PI * 2) - Math.PI;
      target = on ? 1 : 0;
      duration = opts.instant ? 0 : (view.duration ?? 1.8);
      finished = opts.onDone ?? null;
      if (t === target && finished) {
        const done = finished;
        finished = null;
        done();
      }
      invalidate();
    },
    pick,
    highlight,
    project,
    invalidate,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(idleTimer);
      ro.disconnect();
      controls?.dispose();
      model.root.traverse((o) => {
        if (o.isMesh && !o.userData.helper) o.material.dispose();
      });
      lineMaterial.dispose();
      hullMaterial.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
