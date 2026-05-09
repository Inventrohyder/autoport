import { animate, stagger } from "animejs";
import * as THREE from "three";

type FlowVariant =
  | "network"
  | "services"
  | "cfs"
  | "breakbulk"
  | "project-logistics"
  | "warehousing"
  | "multimodal-transport"
  | "contact";

type FlowNode = {
  label: string;
  x: number;
  z: number;
  color: number;
};

type FlowConfig = {
  nodes: FlowNode[];
  cargoColor: number;
  accentColor: number;
  mode: "network" | "yard" | "breakbulk" | "project" | "warehouse" | "transport" | "contact";
};

type FlowRuntime = {
  root: THREE.Group;
  token: THREE.Group;
  route: THREE.CatmullRomCurve3;
  nodes: THREE.Group[];
  actors: Record<string, THREE.Object3D>;
};

const initialized = new WeakSet<HTMLElement>();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const palette = {
  ink: 0x07141d,
  panel: 0x102533,
  green: 0x35a947,
  greenSoft: 0x74d47c,
  amber: 0xd7a73a,
  teal: 0x85bdc3,
  steel: 0xb8c7d1,
  blue: 0x347ba6,
  orange: 0xb96b36,
  white: 0xf1f7fa,
};

const configs: Record<FlowVariant, FlowConfig> = {
  network: {
    mode: "network",
    cargoColor: palette.green,
    accentColor: palette.amber,
    nodes: [
      { label: "Berth", x: -3.1, z: 1.25, color: palette.blue },
      { label: "CFS", x: -1.1, z: 0.05, color: palette.green },
      { label: "Storage", x: 1.1, z: -0.42, color: palette.teal },
      { label: "Dispatch", x: 3.05, z: -1.08, color: palette.amber },
    ],
  },
  services: {
    mode: "network",
    cargoColor: palette.teal,
    accentColor: palette.green,
    nodes: [
      { label: "CFS", x: -3.15, z: 1.1, color: palette.green },
      { label: "Bulk", x: -1.1, z: -0.4, color: palette.amber },
      { label: "Project", x: 1.15, z: 0.44, color: palette.orange },
      { label: "Storage", x: 3.05, z: -1.08, color: palette.teal },
    ],
  },
  cfs: {
    mode: "yard",
    cargoColor: palette.green,
    accentColor: palette.teal,
    nodes: [
      { label: "Gate", x: -3.1, z: 1.15, color: palette.green },
      { label: "Yard", x: -1.1, z: 0.18, color: palette.blue },
      { label: "Docs", x: 1.12, z: -0.36, color: palette.amber },
      { label: "Release", x: 3.02, z: -1.08, color: palette.green },
    ],
  },
  breakbulk: {
    mode: "breakbulk",
    cargoColor: palette.orange,
    accentColor: palette.amber,
    nodes: [
      { label: "Berth", x: -3.2, z: 1.0, color: palette.blue },
      { label: "Shed", x: -1.15, z: 0.0, color: palette.amber },
      { label: "Lift", x: 1.1, z: -0.52, color: palette.orange },
      { label: "Handoff", x: 3.1, z: -1.0, color: palette.green },
    ],
  },
  "project-logistics": {
    mode: "project",
    cargoColor: palette.orange,
    accentColor: palette.green,
    nodes: [
      { label: "Survey", x: -3.05, z: 1.12, color: palette.teal },
      { label: "Permit", x: -1.0, z: -0.1, color: palette.amber },
      { label: "Escort", x: 1.15, z: -0.48, color: palette.orange },
      { label: "Delivery", x: 3.05, z: -1.05, color: palette.green },
    ],
  },
  warehousing: {
    mode: "warehouse",
    cargoColor: palette.teal,
    accentColor: palette.green,
    nodes: [
      { label: "Receive", x: -3.08, z: 1.04, color: palette.green },
      { label: "Rack", x: -1.05, z: 0.24, color: palette.teal },
      { label: "Scan", x: 1.1, z: -0.35, color: palette.amber },
      { label: "Release", x: 3.05, z: -1.08, color: palette.green },
    ],
  },
  "multimodal-transport": {
    mode: "transport",
    cargoColor: palette.green,
    accentColor: palette.steel,
    nodes: [
      { label: "Port", x: -3.1, z: 1.18, color: palette.blue },
      { label: "Road", x: -1.05, z: 0.25, color: palette.green },
      { label: "Rail", x: 1.1, z: -0.38, color: palette.steel },
      { label: "Border", x: 3.05, z: -1.08, color: palette.amber },
    ],
  },
  contact: {
    mode: "contact",
    cargoColor: palette.white,
    accentColor: palette.green,
    nodes: [
      { label: "Cargo", x: -3.1, z: 1.1, color: palette.teal },
      { label: "Route", x: -1.05, z: 0.1, color: palette.green },
      { label: "Timing", x: 1.12, z: -0.48, color: palette.amber },
      { label: "Reply", x: 3.05, z: -1.04, color: palette.green },
    ],
  },
};

function material(color: number, opacity = 1, roughness = 0.64) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.18,
    roughness,
    transparent: opacity < 1,
    opacity,
  });
}

function basic(color: number, opacity = 1) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });
}

function box(parent: THREE.Group, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, opacity = 1) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material(color, opacity));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function line(parent: THREE.Group, points: THREE.Vector3[], color: number, opacity = 0.7) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const mesh = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  parent.add(mesh);
  return mesh;
}

function routeTube(parent: THREE.Group, route: THREE.CatmullRomCurve3, color: number) {
  const tube = new THREE.Mesh(new THREE.TubeGeometry(route, 96, 0.022, 8, false), basic(color, 0.9));
  parent.add(tube);
  return tube;
}

function node(parent: THREE.Group, point: FlowNode) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40), basic(point.color, 0.9));
  ring.rotation.x = Math.PI / 2;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 18, 12), basic(point.color, 0.95));
  group.add(ring, dot);
  group.position.set(point.x, 0.08, point.z);
  parent.add(group);
  return group;
}

function makeToken(color: number) {
  const token = new THREE.Group();
  box(token, 0, 0.14, 0, 0.46, 0.25, 0.32, color);
  box(token, 0.34, 0.13, 0, 0.18, 0.23, 0.32, palette.white, 0.8);
  return token;
}

function addYard(parent: THREE.Group, config: FlowConfig, actors: Record<string, THREE.Object3D>) {
  const colors = [palette.blue, palette.green, palette.amber, palette.orange, palette.teal, palette.steel];
  for (let row = 0; row < 4; row += 1) {
    for (let stack = 0; stack < 3; stack += 1) {
      box(parent, -2.9 + row * 0.48, 0.12 + stack * 0.22, 0.7 - row * 0.16, 0.38, 0.18, 0.28, colors[(row + stack) % colors.length], 0.88);
    }
  }
  box(parent, -3.08, 0.06, 1.02, 1.55, 0.06, 0.82, palette.blue, 0.26);
  actors.gate = box(parent, -3.85, 0.22, 0.75, 0.08, 0.42, 1.18, palette.green, 0.68);
  actors.scan = box(parent, 1.35, 0.08, -0.1, 1.9, 0.1, 0.9, config.accentColor, 0.18);
}

function addBreakbulk(parent: THREE.Group, actors: Record<string, THREE.Object3D>) {
  box(parent, -1.65, 0.76, 0.4, 0.08, 1.35, 0.08, palette.steel, 0.8);
  box(parent, -0.92, 1.38, 0.4, 1.46, 0.08, 0.08, palette.amber, 0.9);
  line(parent, [new THREE.Vector3(-0.45, 1.35, 0.4), new THREE.Vector3(-0.45, 0.55, 0.15)], palette.white, 0.74);
  actors.liftCrate = box(parent, -0.45, 0.33, 0.15, 0.78, 0.38, 0.62, palette.orange, 0.9);
  actors.liftBeam = box(parent, -0.45, 0.58, 0.15, 0.92, 0.04, 0.04, palette.amber, 0.86);
  for (let index = 0; index < 3; index += 1) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 20), material(palette.amber, 0.74));
    cone.position.set(1.3 + index * 0.54, 0.16, -0.7 + index * 0.18);
    parent.add(cone);
  }
}

function addWarehouse(parent: THREE.Group, actors: Record<string, THREE.Object3D>) {
  for (let aisle = 0; aisle < 3; aisle += 1) {
    for (let bay = 0; bay < 6; bay += 1) {
      box(parent, -2.25 + bay * 0.65, 0.34, 0.8 - aisle * 0.55, 0.35, 0.65, 0.12, bay % 2 ? palette.green : palette.amber, 0.55);
      box(parent, -2.25 + bay * 0.65, 0.11, 1.04 - aisle * 0.55, 0.34, 0.2, 0.26, palette.steel, 0.72);
    }
  }
  actors.scan = box(parent, 0.2, 0.52, -0.1, 0.05, 1.1, 2.2, palette.greenSoft, 0.18);
  actors.pickFace = box(parent, 2.35, 0.24, -0.78, 0.7, 0.42, 0.18, palette.green, 0.42);
}

function addTransport(parent: THREE.Group, actors: Record<string, THREE.Object3D>) {
  line(parent, [new THREE.Vector3(-3.2, 0.06, 0.35), new THREE.Vector3(3.25, 0.06, -0.95)], palette.steel, 0.72);
  line(parent, [new THREE.Vector3(-3.25, 0.06, 0.68), new THREE.Vector3(3.2, 0.06, -0.62)], palette.steel, 0.72);
  for (let index = 0; index < 7; index += 1) {
    box(parent, -2.9 + index * 0.86, 0.04, 0.44 - index * 0.18, 0.08, 0.06, 0.64, palette.steel, 0.5);
  }
  actors.routeMarker = box(parent, -0.25, 0.12, -0.02, 0.46, 0.1, 0.46, palette.green, 0.46);
}

function addContact(parent: THREE.Group, actors: Record<string, THREE.Object3D>) {
  for (let index = 0; index < 4; index += 1) {
    box(parent, -2.7 + index * 1.15, 0.08, 0.75 - index * 0.35, 0.58, 0.06, 0.78, index === 2 ? palette.amber : palette.white, 0.72);
  }
  actors.reply = box(parent, 2.75, 0.34, -1.0, 0.72, 0.58, 0.72, palette.green, 0.38);
}

function buildFlow(config: FlowConfig): FlowRuntime {
  const root = new THREE.Group();
  const actors: Record<string, THREE.Object3D> = {};

  const grid = new THREE.GridHelper(7.7, 12, palette.green, palette.white);
  const materials = Array.isArray(grid.material) ? grid.material : [grid.material];
  materials.forEach((item) => {
    item.transparent = true;
    item.opacity = 0.1;
  });
  root.add(grid);

  const slab = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 4.7), basic(palette.panel, 0.18));
  slab.rotation.x = -Math.PI / 2;
  slab.position.y = -0.02;
  root.add(slab);

  if (config.mode === "yard" || config.mode === "network") addYard(root, config, actors);
  if (config.mode === "breakbulk") addBreakbulk(root, actors);
  if (config.mode === "warehouse") addWarehouse(root, actors);
  if (config.mode === "transport") addTransport(root, actors);
  if (config.mode === "project") addTransport(root, actors);
  if (config.mode === "contact") addContact(root, actors);

  const route = new THREE.CatmullRomCurve3(config.nodes.map((item, index) => {
    const lift = index === 1 ? 0.12 : 0.08;
    return new THREE.Vector3(item.x, lift, item.z);
  }));
  routeTube(root, route, config.accentColor);
  const nodes = config.nodes.map((item) => node(root, item));
  const token = makeToken(config.cargoColor);
  root.add(token);

  return { root, token, route, nodes, actors };
}

function initScene(element: HTMLElement) {
  if (initialized.has(element)) return;
  const canvas = element.querySelector<HTMLCanvasElement>("[data-flow-canvas]");
  if (!canvas) return;
  initialized.add(element);

  const variant = (element.dataset.flowVariant || "network") as FlowVariant;
  const config = configs[variant] ?? configs.network;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(4.8, 4.35, 5.65);
  camera.lookAt(0, 0.1, 0);

  scene.add(new THREE.HemisphereLight(0xf2f8fb, 0x07141d, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3.5, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(config.accentColor, 1.1);
  rim.position.set(-3, 3, -2);
  scene.add(rim);

  const flow = buildFlow(config);
  flow.root.position.y = -0.35;
  flow.root.scale.setScalar(0.92);
  scene.add(flow.root);

  const stageItems = [...element.querySelectorAll<HTMLButtonElement>("[data-flow-stage]")];
  const currentStage = element.querySelector<HTMLElement>("[data-flow-current]");
  const drawPath = element.querySelector<SVGPathElement>("[data-flow-path]");
  const reduced = reducedMotion.matches;
  let width = 1;
  let height = 1;
  let visible = true;
  let activeStage = -1;
  let currentT = reduced ? 0.62 : 0;
  let manualUntil = 0;
  const startTime = performance.now();
  const manualProgress = { value: currentT };
  const pointer = { x: 0, y: 0 };

  function resize() {
    const rect = element.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(width < 620 ? 5.6 : 4.8, width < 620 ? 4.7 : 4.35, width < 620 ? 6.45 : 5.65);
    camera.updateProjectionMatrix();
  }

  function setActiveStage(stage: number) {
    if (stage === activeStage) return;
    activeStage = stage;
    stageItems.forEach((item, index) => {
      const active = index === stage;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    if (currentStage) currentStage.textContent = stageItems[stage]?.querySelector("span")?.textContent ?? "";
  }

  function seekStage(stage: number) {
    const target = Math.min(0.92, stage / stageItems.length + 0.12);
    manualProgress.value = currentT;
    manualUntil = performance.now() + 4200;
    animate(manualProgress, {
      value: target,
      duration: 900,
      ease: "outExpo",
    });
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(element);
  resize();

  const observer = new IntersectionObserver((entries) => {
    visible = Boolean(entries[0]?.isIntersecting);
    if (visible) requestAnimationFrame(render);
  }, { threshold: 0.05 });
  observer.observe(element);

  stageItems.forEach((item, index) => {
    item.addEventListener("click", () => seekStage(index));
  });

  element.addEventListener("pointermove", (event) => {
    if (reduced) return;
    const rect = element.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });

  element.addEventListener("pointerleave", () => {
    pointer.x = 0;
    pointer.y = 0;
  });

  const intro = { value: reduced ? 1 : 0 };
  if (!reduced) {
    flow.root.scale.setScalar(0.76);
    animate(intro, {
      value: [0, 1],
      duration: 1200,
      ease: "outExpo",
      onUpdate: () => {
        flow.root.scale.setScalar(0.76 + intro.value * 0.16);
        flow.root.position.y = -0.62 + intro.value * 0.27;
      },
    });

    animate([...element.querySelectorAll<HTMLElement>("[data-flow-item]")], {
      opacity: [0, 1],
      y: [12, 0],
      duration: 760,
      delay: stagger(70, { start: 180 }),
      ease: "outExpo",
    });

    if (drawPath) {
      const length = drawPath.getTotalLength();
      drawPath.style.strokeDasharray = `${length}`;
      drawPath.style.strokeDashoffset = `${length}`;
      animate(drawPath, {
        strokeDashoffset: [length, 0],
        duration: 1700,
        delay: 220,
        ease: "inOutCubic",
      });
    }
  }

  function render() {
    if (!visible && !reduced) return;
    const now = performance.now();
    const elapsed = (performance.now() - startTime) / 1000;
    const t = reduced ? 0.62 : (now < manualUntil ? manualProgress.value : (elapsed * 0.105) % 1);
    currentT = t;
    const point = flow.route.getPointAt(t);
    const tangent = flow.route.getTangentAt(t);
    flow.token.position.copy(point);
    flow.token.position.y += 0.14;
    flow.token.rotation.y = Math.atan2(tangent.x, tangent.z);
    flow.root.rotation.x = pointer.y * 0.035;
    flow.root.rotation.y = Math.sin(elapsed * 0.12) * 0.035 + pointer.x * 0.055;

    const stage = Math.min(3, Math.floor(t * 4));
    const segmentProgress = t * 4 - stage;
    setActiveStage(stage);

    flow.nodes.forEach((nodeGroup, index) => {
      const pulse = reduced ? 1 : 1 + Math.sin(elapsed * 2 + index * 0.8) * 0.06;
      nodeGroup.scale.setScalar(index === stage ? pulse + 0.08 : pulse);
    });

    const scan = flow.actors.scan;
    if (scan) {
      scan.position.x = -2.2 + segmentProgress * 4.4;
      scan.scale.y = stage === 2 ? 1.28 : 1;
    }

    const gate = flow.actors.gate;
    if (gate) gate.rotation.y = stage > 0 ? 0.58 : 0;

    const liftCrate = flow.actors.liftCrate;
    if (liftCrate) liftCrate.position.y = stage === 2 ? 0.5 + Math.sin(segmentProgress * Math.PI) * 0.42 : 0.33;

    const liftBeam = flow.actors.liftBeam;
    if (liftBeam) liftBeam.position.y = liftCrate ? liftCrate.position.y + 0.25 : 0.58;

    const routeMarker = flow.actors.routeMarker;
    if (routeMarker) {
      routeMarker.position.x = -2.25 + t * 4.7;
      routeMarker.position.z = 0.34 - t * 1.12;
      routeMarker.scale.setScalar(stage >= 1 ? 1.08 : 0.88);
    }

    const reply = flow.actors.reply;
    if (reply) reply.scale.setScalar(stage === 3 ? 1.1 + Math.sin(elapsed * 4) * 0.04 : 0.9);

    const pickFace = flow.actors.pickFace;
    if (pickFace) pickFace.scale.y = stage === 3 ? 1.35 : 1;

    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(render);
  }

  render();
}

function initAll() {
  document.querySelectorAll<HTMLElement>("[data-freight-flow]").forEach(initScene);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAll, { once: true });
} else {
  initAll();
}
