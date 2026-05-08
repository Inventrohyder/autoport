import { animate, stagger } from "animejs";
import * as THREE from "three";

type SceneVariant =
  | "network"
  | "services"
  | "cfs"
  | "breakbulk"
  | "project-logistics"
  | "warehousing"
  | "multimodal-transport"
  | "about"
  | "contact"
  | "insights";

type MovingAsset = {
  mesh: THREE.Object3D;
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  lift?: number;
};

type SceneParts = {
  root: THREE.Group;
  movers: MovingAsset[];
  scanners: THREE.Object3D[];
  rotators: THREE.Object3D[];
  pulses: THREE.Object3D[];
};

const palette = {
  ink: 0x07141d,
  ink2: 0x102938,
  green: 0x35a947,
  greenSoft: 0x6ad173,
  accent: 0xd7a73a,
  teal: 0x86bdc4,
  steel: 0xb8c7d1,
  white: 0xf2f8fb,
  orange: 0xb76635,
  blue: 0x3978a7,
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const initialized = new WeakSet<HTMLElement>();

function makeMaterial(color: number, opacity = 1, roughness = 0.62) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.18,
    roughness,
    transparent: opacity < 1,
    opacity,
  });
}

function makeBasic(color: number, opacity = 1) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });
}

function addBox(
  group: THREE.Group,
  position: [number, number, number],
  size: [number, number, number],
  color: number,
  opacity = 1,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), makeMaterial(color, opacity));
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addLine(group: THREE.Group, points: THREE.Vector3[], color = palette.green, opacity = 0.68) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const line = new THREE.Line(geometry, material);
  group.add(line);
  return line;
}

function addRoute(group: THREE.Group, points: THREE.Vector3[], color = palette.green, opacity = 0.92) {
  const curve = new THREE.CatmullRomCurve3(points);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 86, 0.025, 8, false),
    makeBasic(color, opacity),
  );
  group.add(tube);
  return curve;
}

function addCargoStack(group: THREE.Group, x: number, z: number, rows = 5, levels = 3, scale = 1) {
  const colors = [palette.green, palette.accent, palette.orange, palette.blue, palette.teal, palette.steel];
  for (let row = 0; row < rows; row += 1) {
    for (let level = 0; level < levels; level += 1) {
      const offset = row % 2 === 0 ? 0 : 0.18 * scale;
      addBox(
        group,
        [x + row * 0.62 * scale, 0.12 * scale + level * 0.24 * scale, z + offset],
        [0.52 * scale, 0.21 * scale, 0.32 * scale],
        colors[(row + level) % colors.length],
        0.96,
      );
    }
  }
}

function addCrane(group: THREE.Group, x: number, z: number, scale = 1) {
  addBox(group, [x, 0.72 * scale, z], [0.08 * scale, 1.4 * scale, 0.08 * scale], palette.steel, 0.9);
  addBox(group, [x + 0.74 * scale, 1.42 * scale, z], [1.5 * scale, 0.08 * scale, 0.08 * scale], palette.accent, 0.95);
  addBox(group, [x + 1.2 * scale, 1.2 * scale, z], [0.05 * scale, 0.42 * scale, 0.05 * scale], palette.white, 0.86);
  addLine(
    group,
    [
      new THREE.Vector3(x, 1.4 * scale, z),
      new THREE.Vector3(x + 0.35 * scale, 1.9 * scale, z),
      new THREE.Vector3(x + 1.35 * scale, 1.43 * scale, z),
    ],
    palette.steel,
    0.7,
  );
}

function addTruck(group: THREE.Group, x: number, z: number, color = palette.green, scale = 1) {
  const truck = new THREE.Group();
  addBox(truck, [0, 0.18 * scale, 0], [0.72 * scale, 0.28 * scale, 0.34 * scale], color, 0.96);
  addBox(truck, [0.48 * scale, 0.18 * scale, 0], [0.28 * scale, 0.3 * scale, 0.34 * scale], palette.white, 0.88);
  addBox(truck, [-0.23 * scale, 0.02 * scale, -0.2 * scale], [0.1 * scale, 0.1 * scale, 0.06 * scale], palette.ink, 1);
  addBox(truck, [0.35 * scale, 0.02 * scale, -0.2 * scale], [0.1 * scale, 0.1 * scale, 0.06 * scale], palette.ink, 1);
  truck.position.set(x, 0, z);
  group.add(truck);
  return truck;
}

function makeMovingBlock(color = palette.green, scale = 1) {
  const cargo = new THREE.Group();
  addBox(cargo, [0, 0.13 * scale, 0], [0.54 * scale, 0.25 * scale, 0.32 * scale], color, 1);
  addBox(cargo, [0.32 * scale, 0.12 * scale, 0], [0.18 * scale, 0.23 * scale, 0.32 * scale], palette.white, 0.82);
  return cargo;
}

function addHub(group: THREE.Group, x: number, z: number, labelColor = palette.green) {
  const hub = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.018, 8, 34),
    makeBasic(labelColor, 0.86),
  );
  ring.rotation.x = Math.PI / 2;
  hub.add(ring);
  const node = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), makeBasic(labelColor, 0.95));
  hub.add(node);
  hub.position.set(x, 0.07, z);
  group.add(hub);
  return hub;
}

function baseScene() {
  const root = new THREE.Group();
  root.rotation.x = 0;

  const grid = new THREE.GridHelper(9.8, 14, palette.green, palette.white);
  const material: THREE.Material[] = Array.isArray(grid.material) ? grid.material : [grid.material];
  material.forEach((item) => {
    item.transparent = true;
    item.opacity = 0.13;
  });
  root.add(grid);

  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(9.5, 5.8),
    makeBasic(palette.ink, 0.18),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = -0.012;
  root.add(pad);

  return root;
}

function buildNetwork(): SceneParts {
  const root = baseScene();
  addBox(root, [-2.9, 0.04, 1.25], [2.2, 0.08, 1], palette.blue, 0.5);
  addCargoStack(root, -3.35, 0.42, 6, 3, 0.8);
  addCrane(root, -3.3, -0.15, 0.9);
  addCrane(root, -2.1, 0.35, 0.75);

  const routeA = addRoute(root, [
    new THREE.Vector3(-2.8, 0.12, 0.2),
    new THREE.Vector3(-1.2, 0.2, -0.4),
    new THREE.Vector3(0.35, 0.16, -1.2),
    new THREE.Vector3(2.7, 0.14, -1.05),
  ]);
  const routeB = addRoute(root, [
    new THREE.Vector3(-2.2, 0.12, 0.75),
    new THREE.Vector3(-0.75, 0.18, 0.75),
    new THREE.Vector3(0.9, 0.2, 0.22),
    new THREE.Vector3(3.05, 0.14, 0.7),
  ], palette.accent, 0.85);

  const hubs = [
    addHub(root, -2.8, 0.2),
    addHub(root, 0.35, -1.2, palette.accent),
    addHub(root, 2.7, -1.05),
    addHub(root, 3.05, 0.7, palette.teal),
  ];

  const moverA = makeMovingBlock(palette.green, 0.72);
  const moverB = makeMovingBlock(palette.accent, 0.58);
  root.add(moverA, moverB);
  return {
    root,
    movers: [
      { mesh: moverA, curve: routeA, speed: 0.055, offset: 0.03 },
      { mesh: moverB, curve: routeB, speed: 0.044, offset: 0.52 },
    ],
    scanners: [],
    rotators: [],
    pulses: hubs,
  };
}

function buildServices(): SceneParts {
  const root = baseScene();
  const movers: MovingAsset[] = [];
  const pulses: THREE.Object3D[] = [];
  const titles = [palette.green, palette.accent, palette.teal, palette.orange, palette.blue];
  for (let index = 0; index < 5; index += 1) {
    const z = -1.9 + index * 0.88;
    addBox(root, [-2.6, 0.08, z], [0.56, 0.16, 0.38], titles[index], 0.9);
    addBox(root, [2.65, 0.08, z], [0.56, 0.16, 0.38], titles[index], 0.72);
    const route = addRoute(root, [
      new THREE.Vector3(-2.25, 0.12, z),
      new THREE.Vector3(-0.7, 0.24, z + (index % 2 === 0 ? 0.25 : -0.25)),
      new THREE.Vector3(1.0, 0.16, z),
      new THREE.Vector3(2.3, 0.12, z),
    ], titles[index], 0.78);
    const mover = makeMovingBlock(titles[index], 0.42);
    root.add(mover);
    movers.push({ mesh: mover, curve: route, speed: 0.032 + index * 0.004, offset: index * 0.14 });
    pulses.push(addHub(root, -2.25, z, titles[index]), addHub(root, 2.3, z, titles[index]));
  }
  return { root, movers, scanners: [], rotators: [], pulses };
}

function buildCfs(): SceneParts {
  const root = baseScene();
  addCargoStack(root, -3.2, -1.2, 5, 4, 0.86);
  addCargoStack(root, -1.1, -0.7, 5, 3, 0.76);
  addCargoStack(root, 0.8, -1.15, 4, 3, 0.7);
  addCrane(root, -2.75, 0.2, 0.78);
  addBox(root, [2.7, 0.5, -0.15], [0.08, 1, 1.7], palette.steel, 0.7);
  addBox(root, [2.25, 1.02, -0.15], [0.98, 0.08, 1.7], palette.steel, 0.7);
  const route = addRoute(root, [
    new THREE.Vector3(-3.2, 0.16, -0.1),
    new THREE.Vector3(-1.2, 0.14, 0.65),
    new THREE.Vector3(1.05, 0.14, 0.45),
    new THREE.Vector3(2.85, 0.14, -0.15),
  ], palette.green);
  const mover = makeMovingBlock(palette.green, 0.62);
  const scan = addBox(root, [0, 0.35, -0.15], [0.05, 0.7, 3.6], palette.greenSoft, 0.24);
  root.add(mover);
  return {
    root,
    movers: [{ mesh: mover, curve: route, speed: 0.048, offset: 0.1 }],
    scanners: [scan],
    rotators: [],
    pulses: [addHub(root, -3.2, -0.1), addHub(root, 2.85, -0.15)],
  };
}

function buildBreakbulk(): SceneParts {
  const root = baseScene();
  addCrane(root, -1.8, -0.1, 1.25);
  const cargo = addBox(root, [-0.35, 0.44, -0.1], [1.1, 0.38, 0.75], palette.orange, 0.94);
  addLine(root, [new THREE.Vector3(-0.35, 1.75, -0.1), new THREE.Vector3(-0.35, 0.68, -0.1)], palette.white, 0.82);
  for (let i = 0; i < 4; i += 1) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.36, 24), makeMaterial(palette.accent, 0.78));
    cone.position.set(1.35 + i * 0.55, 0.18, -0.85 + (i % 2) * 0.42);
    root.add(cone);
  }
  const route = addRoute(root, [
    new THREE.Vector3(-2.4, 0.15, 0.95),
    new THREE.Vector3(-0.4, 0.2, 0.85),
    new THREE.Vector3(1.35, 0.14, 0.38),
    new THREE.Vector3(2.85, 0.14, -0.62),
  ], palette.accent);
  const mover = makeMovingBlock(palette.accent, 0.5);
  root.add(mover);
  return {
    root,
    movers: [{ mesh: mover, curve: route, speed: 0.038, offset: 0.4 }],
    scanners: [],
    rotators: [cargo],
    pulses: [addHub(root, -2.4, 0.95, palette.accent), addHub(root, 2.85, -0.62, palette.accent)],
  };
}

function buildProject(): SceneParts {
  const root = baseScene();
  const route = addRoute(root, [
    new THREE.Vector3(-3.25, 0.16, 1.15),
    new THREE.Vector3(-1.7, 0.2, -0.65),
    new THREE.Vector3(0.4, 0.16, -0.9),
    new THREE.Vector3(2.85, 0.16, 0.8),
  ], palette.orange);
  const trailer = addTruck(root, -2.7, 1.05, palette.orange, 0.82);
  addBox(trailer, [-0.22, 0.43, 0], [1.24, 0.22, 0.42], palette.steel, 0.92);
  [new THREE.Vector3(-1.7, 0.1, -0.65), new THREE.Vector3(0.4, 0.1, -0.9), new THREE.Vector3(2.85, 0.1, 0.8)].forEach((point, index) => {
    addHub(root, point.x, point.z, index === 1 ? palette.accent : palette.orange);
    addBox(root, [point.x, 0.16, point.z + 0.38], [0.42, 0.32, 0.08], index === 1 ? palette.accent : palette.green, 0.72);
  });
  return {
    root,
    movers: [{ mesh: trailer, curve: route, speed: 0.028, offset: 0.06 }],
    scanners: [],
    rotators: [],
    pulses: [],
  };
}

function buildWarehousing(): SceneParts {
  const root = baseScene();
  for (let aisle = 0; aisle < 4; aisle += 1) {
    const z = -1.55 + aisle * 0.9;
    for (let bay = 0; bay < 7; bay += 1) {
      const x = -3 + bay * 0.86;
      addBox(root, [x, 0.42, z], [0.56, 0.82, 0.16], bay % 2 ? palette.accent : palette.green, 0.65);
      addBox(root, [x, 0.15, z + 0.28], [0.5, 0.28, 0.34], palette.steel, 0.84);
    }
  }
  const scan = addBox(root, [-2.6, 0.7, -1.55], [0.08, 1.3, 3.5], palette.greenSoft, 0.24);
  const route = addRoute(root, [
    new THREE.Vector3(-3.1, 0.14, 1.75),
    new THREE.Vector3(-0.6, 0.16, 1.35),
    new THREE.Vector3(2.6, 0.14, 1.72),
  ], palette.teal);
  const mover = makeMovingBlock(palette.teal, 0.5);
  root.add(mover);
  return { root, movers: [{ mesh: mover, curve: route, speed: 0.036, offset: 0.2 }], scanners: [scan], rotators: [], pulses: [] };
}

function buildMultimodal(): SceneParts {
  const root = baseScene();
  addBox(root, [-2.7, 0.04, -1.15], [1.8, 0.08, 0.82], palette.blue, 0.45);
  addCargoStack(root, -3.25, -1.36, 4, 2, 0.7);
  for (let i = 0; i < 9; i += 1) {
    addBox(root, [-3.2 + i * 0.74, 0.035, 0.15], [0.08, 0.07, 1.35], palette.steel, 0.6);
  }
  addLine(root, [new THREE.Vector3(-3.5, 0.08, -0.2), new THREE.Vector3(3.1, 0.08, -0.2)], palette.steel, 0.78);
  addLine(root, [new THREE.Vector3(-3.5, 0.08, 0.48), new THREE.Vector3(3.1, 0.08, 0.48)], palette.steel, 0.78);
  const road = addRoute(root, [
    new THREE.Vector3(-3, 0.13, 1.45),
    new THREE.Vector3(-0.7, 0.17, 1.05),
    new THREE.Vector3(1.1, 0.13, 1.45),
    new THREE.Vector3(3.2, 0.13, 0.8),
  ], palette.green);
  const truck = addTruck(root, -3, 1.45, palette.green, 0.7);
  return { root, movers: [{ mesh: truck, curve: road, speed: 0.04, offset: 0.16 }], scanners: [], rotators: [], pulses: [] };
}

function buildAbout(): SceneParts {
  const root = baseScene();
  const nodes = [
    [-2.6, 0.9, palette.green],
    [-0.9, -0.3, palette.accent],
    [0.75, 0.75, palette.teal],
    [2.55, -0.75, palette.green],
    [1.75, 1.55, palette.orange],
    [-2.15, -1.45, palette.blue],
  ] as const;
  const pulses = nodes.map(([x, z, color]) => addHub(root, x, z, color));
  const movers: MovingAsset[] = [];
  nodes.slice(1).forEach(([x, z, color], index) => {
    const route = addRoute(root, [
      new THREE.Vector3(-2.6, 0.12, 0.9),
      new THREE.Vector3((x - 2.6) / 2, 0.28, (z + 0.9) / 2 + (index % 2 ? 0.4 : -0.25)),
      new THREE.Vector3(x, 0.12, z),
    ], color, 0.7);
    const mover = makeMovingBlock(color, 0.36);
    root.add(mover);
    movers.push({ mesh: mover, curve: route, speed: 0.025 + index * 0.003, offset: index * 0.18 });
  });
  return { root, movers, scanners: [], rotators: [], pulses };
}

function buildContact(): SceneParts {
  const root = baseScene();
  const route = addRoute(root, [
    new THREE.Vector3(-3.1, 0.12, -1.2),
    new THREE.Vector3(-1.5, 0.2, 0.4),
    new THREE.Vector3(0.65, 0.16, 0.15),
    new THREE.Vector3(2.75, 0.12, -0.65),
  ], palette.green);
  addBox(root, [2.95, 0.3, -0.65], [0.72, 0.6, 0.72], palette.green, 0.72);
  addHub(root, 2.95, -0.65);
  const packets: MovingAsset[] = [];
  for (let i = 0; i < 3; i += 1) {
    const packet = new THREE.Group();
    addBox(packet, [0, 0.08, 0], [0.42, 0.08, 0.58], i === 1 ? palette.accent : palette.white, 0.86);
    packet.rotation.y = 0.35;
    root.add(packet);
    packets.push({ mesh: packet, curve: route, speed: 0.036, offset: i * 0.28 });
  }
  return { root, movers: packets, scanners: [], rotators: [], pulses: [] };
}

function buildInsights(): SceneParts {
  const root = baseScene();
  const pulses: THREE.Object3D[] = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const x = -2.2 + col * 2.2;
      const z = -1.25 + row * 1.25;
      addBox(root, [x, 0.08, z], [1.18, 0.16, 0.72], (row + col) % 2 ? palette.green : palette.accent, 0.52);
      if (col < 2) addLine(root, [new THREE.Vector3(x + 0.7, 0.12, z), new THREE.Vector3(x + 1.5, 0.12, z)], palette.green, 0.55);
      pulses.push(addHub(root, x, z, (row + col) % 2 ? palette.green : palette.accent));
    }
  }
  return { root, movers: [], scanners: [], rotators: [], pulses };
}

function buildScene(variant: SceneVariant): SceneParts {
  switch (variant) {
    case "services":
      return buildServices();
    case "cfs":
      return buildCfs();
    case "breakbulk":
      return buildBreakbulk();
    case "project-logistics":
      return buildProject();
    case "warehousing":
      return buildWarehousing();
    case "multimodal-transport":
      return buildMultimodal();
    case "about":
      return buildAbout();
    case "contact":
      return buildContact();
    case "insights":
      return buildInsights();
    default:
      return buildNetwork();
  }
}

function initScene(element: HTMLElement) {
  if (initialized.has(element)) return;
  const canvas = element.querySelector<HTMLCanvasElement>("[data-logistics-canvas]");
  if (!canvas) return;
  initialized.add(element);

  const variant = (element.dataset.sceneVariant || "network") as SceneVariant;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07141d, 0.035);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(5.8, 4.7, 6.8);
  camera.lookAt(0, 0.25, 0);

  scene.add(new THREE.HemisphereLight(0xf2f8fb, 0x07141d, 1.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(3.5, 6.2, 4.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(palette.green, 1.1);
  rim.position.set(-4, 3, -2);
  scene.add(rim);

  const parts = buildScene(variant);
  parts.root.scale.setScalar(0.92);
  parts.root.position.y = -0.58;
  scene.add(parts.root);

  let width = 0;
  let height = 0;
  let visible = true;
  let frame = 0;
  const startTime = performance.now();
  const intro = { value: reducedMotion.matches ? 1 : 0 };

  function resize() {
    const rect = element.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(width < 560 ? 6.9 : 5.8, width < 560 ? 5.4 : 4.7, width < 560 ? 7.6 : 6.8);
    camera.updateProjectionMatrix();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();

  const io = new IntersectionObserver((entries) => {
    visible = Boolean(entries[0]?.isIntersecting);
    if (visible) requestAnimationFrame(render);
  }, { threshold: 0.05 });
  io.observe(element);

  if (!reducedMotion.matches) {
    parts.root.scale.setScalar(0.74);
    parts.root.position.y = -0.92;
    animate(intro, {
      value: [0, 1],
      duration: 1300,
      ease: "outExpo",
      onUpdate: () => {
        const scale = 0.74 + intro.value * 0.18;
        parts.root.scale.setScalar(scale);
        parts.root.position.y = -0.92 + intro.value * 0.34;
      },
    });

    const hudItems = [...element.querySelectorAll<HTMLElement>("[data-scene-item]")];
    animate(hudItems, {
      opacity: [0, 1],
      y: [12, 0],
      duration: 720,
      delay: stagger(80, { start: 260 }),
      ease: "outExpo",
    });
  }

  function render() {
    if (!visible && frame > 0) return;
    frame += 1;
    const elapsed = (performance.now() - startTime) / 1000;
    const reduced = reducedMotion.matches;

    parts.root.rotation.y = Math.sin(elapsed * 0.18) * 0.07;
    parts.movers.forEach((asset) => {
      const t = reduced ? asset.offset : (elapsed * asset.speed + asset.offset) % 1;
      const point = asset.curve.getPointAt(t);
      const tangent = asset.curve.getTangentAt(t);
      asset.mesh.position.copy(point);
      asset.mesh.position.y += asset.lift ?? 0.1;
      asset.mesh.rotation.y = Math.atan2(tangent.x, tangent.z);
    });

    parts.scanners.forEach((scanner, index) => {
      scanner.position.x = reduced ? 0 : Math.sin(elapsed * 0.9 + index) * 2.6;
      scanner.rotation.y = Math.sin(elapsed * 0.4) * 0.12;
    });

    parts.rotators.forEach((rotator, index) => {
      rotator.rotation.y = Math.sin(elapsed * 0.9 + index) * 0.18;
      rotator.position.y += Math.sin(elapsed * 1.2 + index) * 0.0008;
    });

    parts.pulses.forEach((pulse, index) => {
      const s = reduced ? 1 : 1 + Math.sin(elapsed * 2.2 + index * 0.7) * 0.08;
      pulse.scale.setScalar(s);
    });

    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(render);
  }

  render();
}

function initAll() {
  document.querySelectorAll<HTMLElement>("[data-logistics-scene]").forEach(initScene);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAll, { once: true });
} else {
  initAll();
}
