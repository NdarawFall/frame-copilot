import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.querySelector("#scene");
const loading = document.querySelector("#loading");
const tooltip = document.querySelector("#tooltip");
const toast = document.querySelector("#toast");
const moodButtons = [...document.querySelectorAll("[data-mode]")];

const ROOM = { width: 14, depth: 10, wallHeight: 4.2 };
const scene = new THREE.Scene();
scene.background = new THREE.Color("#dce8f2");
scene.fog = new THREE.FogExp2("#dce8f2", 0.012);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const camera = new THREE.OrthographicCamera(-9, 9, 5.1, -5.1, 0.1, 100);
camera.position.set(17, 17, 17);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.85, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.enablePan = false;
controls.minPolarAngle = 0.55;
controls.maxPolarAngle = 1.3;
controls.minDistance = 10;
controls.maxDistance = 29;
controls.minZoom = 0.7;
controls.maxZoom = 2.2;
controls.update();

const hemiLight = new THREE.HemisphereLight("#e2f0ff", "#80644b", 1.2);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight("#fff0d3", 2.1);
sunLight.position.set(-7, 13, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -15;
sunLight.shadow.camera.right = 15;
sunLight.shadow.camera.top = 15;
sunLight.shadow.camera.bottom = -15;
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 40;
sunLight.shadow.bias = -0.00025;
sunLight.shadow.radius = 5;
scene.add(sunLight);
scene.add(sunLight.target);

const interactiveObjects = [];
const desks = [];
const animatedCharacters = [];
const clockHands = {};
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const neonMaterials = [];
const deskLampMaterials = [];
const deskLampLights = [];
const monitorMaterials = [];
const glassMaterials = [];
let currentMode = "day";
let hoveredDesk = null;
let cameraFocus = null;
let toastTimer;

const moodTargets = {
  day: {
    background: "#dce8f2", fog: "#dce8f2", fogDensity: 0.012,
    hemiSky: "#dcefff", hemiGround: "#82684f", hemiIntensity: 1.25,
    sun: "#fff1d8", sunIntensity: 2.15, sunPosition: [-7, 13, 8],
    exposure: 1.16, neon: 0.08, lamps: 0, glass: "#b9dbe9",
    monitors: 0.48, stars: 0, cssA: "#dce8f2", cssB: "#f5eee4"
  },
  evening: {
    background: "#edb58e", fog: "#e5ad87", fogDensity: 0.014,
    hemiSky: "#ffd8ae", hemiGround: "#654b48", hemiIntensity: 0.9,
    sun: "#ff9b59", sunIntensity: 1.25, sunPosition: [-12, 7, 3],
    exposure: 1.0, neon: 0.75, lamps: 0.8, glass: "#e9ae83",
    monitors: 0.78, stars: 0, cssA: "#e8a77e", cssB: "#d8bac0"
  },
  night: {
    background: "#111b34", fog: "#15203a", fogDensity: 0.019,
    hemiSky: "#758fca", hemiGround: "#1d273d", hemiIntensity: 0.52,
    sun: "#8baeff", sunIntensity: 0.82, sunPosition: [8, 12, -9],
    exposure: 0.82, neon: 2.15, lamps: 1.45, glass: "#233b68",
    monitors: 1.5, stars: 1, cssA: "#14203a", cssB: "#352f4d"
  }
};

const moodState = {
  background: new THREE.Color(moodTargets.day.background),
  fog: new THREE.Color(moodTargets.day.fog),
  hemiSky: new THREE.Color(moodTargets.day.hemiSky),
  hemiGround: new THREE.Color(moodTargets.day.hemiGround),
  sun: new THREE.Color(moodTargets.day.sun),
  sunPosition: new THREE.Vector3(...moodTargets.day.sunPosition),
  fogDensity: moodTargets.day.fogDensity,
  hemiIntensity: moodTargets.day.hemiIntensity,
  sunIntensity: moodTargets.day.sunIntensity,
  exposure: moodTargets.day.exposure,
  neon: moodTargets.day.neon,
  lamps: moodTargets.day.lamps,
  glass: new THREE.Color(moodTargets.day.glass),
  monitors: moodTargets.day.monitors,
  stars: moodTargets.day.stars
};

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...options });
}

function addMesh(parent, geometry, mat, position, options = {}) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(...position);
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  if (options.rotation) mesh.rotation.set(...options.rotation);
  if (options.scale) mesh.scale.set(...options.scale);
  parent.add(mesh);
  return mesh;
}

function addBox(parent, size, color, position, options = {}) {
  return addMesh(
    parent,
    new THREE.BoxGeometry(...size),
    typeof color === "string" ? material(color, options.material) : color,
    position,
    options
  );
}

function cylinderBetween(parent, start, end, radius, mat, radialSegments = 8) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = b.clone().sub(a);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, direction.length(), radialSegments),
    mat
  );
  mesh.position.copy(a.add(b).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createFloor() {
  addBox(scene, [ROOM.width, 0.2, ROOM.depth], "#bb8860", [0, -0.12, 0], {
    material: { roughness: 0.88 }
  });
  const parquetCanvas = document.createElement("canvas");
  parquetCanvas.width = 1200;
  parquetCanvas.height = 800;
  const wood = parquetCanvas.getContext("2d");
  wood.fillStyle = "#9c704f";
  wood.fillRect(0, 0, parquetCanvas.width, parquetCanvas.height);
  const plankColors = ["#ca9870", "#d2a27a", "#bd8963", "#d5a981", "#c18e68"];
  const rowHeight = 80;
  for (let row = 0; row < 10; row++) {
    let start = row % 2 ? -120 : 0;
    let boardIndex = 0;
    while (start < parquetCanvas.width) {
      const boardWidth = 240;
      const boardX = Math.max(start, 0);
      const boardRight = Math.min(start + boardWidth, parquetCanvas.width);
      wood.fillStyle = plankColors[(row * 3 + boardIndex) % plankColors.length];
      wood.fillRect(boardX + 3, row * rowHeight + 3, boardRight - boardX - 6, rowHeight - 6);
      wood.strokeStyle = "rgba(102, 67, 45, .2)";
      wood.lineWidth = 2;
      wood.strokeRect(boardX + 4, row * rowHeight + 4, boardRight - boardX - 8, rowHeight - 8);
      for (let grain = 0; grain < 3; grain++) {
        wood.strokeStyle = `rgba(110, 75, 52, ${0.08 + grain * 0.025})`;
        wood.lineWidth = 1;
        wood.beginPath();
        wood.moveTo(boardX + 12, row * rowHeight + 16 + grain * 21);
        wood.bezierCurveTo(
          boardX + (boardRight - boardX) * 0.3,
          row * rowHeight + 10 + grain * 21,
          boardX + (boardRight - boardX) * 0.7,
          row * rowHeight + 22 + grain * 21,
          boardRight - 12,
          row * rowHeight + 16 + grain * 21
        );
        wood.stroke();
      }
      start += boardWidth;
      boardIndex++;
    }
  }
  const parquetTexture = new THREE.CanvasTexture(parquetCanvas);
  parquetTexture.colorSpace = THREE.SRGBColorSpace;
  parquetTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const parquet = material("#ffffff", { map: parquetTexture, roughness: 0.86 });
  addMesh(scene, new THREE.PlaneGeometry(ROOM.width, ROOM.depth), parquet, [0, -0.015, 0], {
    rotation: [-Math.PI / 2, 0, 0],
    castShadow: false
  });

  const rug = new THREE.Group();
  rug.position.set(0, 0.055, 0.15);
  scene.add(rug);
  addBox(rug, [4.1, 0.045, 2.35], "#4d7775", [0, 0, 0], {
    material: { roughness: 1 }
  });
  addBox(rug, [3.8, 0.012, 2.05], "#597f7b", [0, 0.03, 0], { castShadow: false });
  const rugTrim = material("#d4b989");
  for (const x of [-1.88, 1.88]) addBox(rug, [0.035, 0.018, 2.02], rugTrim, [x, 0.041, 0], { castShadow: false });
  for (const z of [-1, 1]) addBox(rug, [3.8, 0.018, 0.035], rugTrim, [0, 0.041, z], { castShadow: false });
  const rugPattern = material("#6f9690");
  for (let x = -1.4; x <= 1.4; x += 0.56) {
    const diamond = addMesh(rug, new THREE.BoxGeometry(0.22, 0.02, 0.22), rugPattern, [x, 0.05, 0]);
    diamond.rotation.y = Math.PI / 4;
  }
}

function createRoom() {
  createFloor();

  const plaster = material("#e8e2d6", { roughness: 0.92 });
  const wallDark = material("#d0c7b7");
  const baseboard = material("#faf7ee", { roughness: 0.65 });

  const windowBottom = 1.875;
  const windowTop = 3.425;
  const backWallZ = -ROOM.depth / 2;
  addBox(scene, [ROOM.width, windowBottom, 0.2], plaster, [0, windowBottom / 2, backWallZ]);
  addBox(scene, [ROOM.width, ROOM.wallHeight - windowTop, 0.2], plaster, [
    0, (ROOM.wallHeight + windowTop) / 2, backWallZ
  ]);
  for (const [left, right] of [[-7, -4.15], [-1.25, -0.15], [2.75, 7]]) {
    addBox(scene, [right - left, windowTop - windowBottom, 0.2], plaster, [
      (left + right) / 2, (windowBottom + windowTop) / 2, backWallZ
    ]);
  }
  addBox(scene, [0.2, ROOM.wallHeight, ROOM.depth], plaster, [-ROOM.width / 2, ROOM.wallHeight / 2, 0], {
    material: { roughness: 0.9 }
  });

  addBox(scene, [ROOM.width, 0.18, 0.28], baseboard, [0, 0.13, -ROOM.depth / 2 + 0.13]);
  addBox(scene, [0.28, 0.18, ROOM.depth], baseboard, [-ROOM.width / 2 + 0.13, 0.13, 0]);

  const windowFrame = material("#f7f5eb", { roughness: 0.55, metalness: 0.08 });
  const glass = new THREE.MeshStandardMaterial({
    color: "#b9dbe9",
    roughness: 0.2,
    metalness: 0.12,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide
  });
  glassMaterials.push(glass);

  for (const centerX of [-2.7, 1.3]) {
    const width = 2.9;
    const height = 1.55;
    const y = 2.65;
    const z = -ROOM.depth / 2 + 0.105;
    addBox(scene, [width, height, 0.025], glass, [centerX, y, z], {
      castShadow: false,
      receiveShadow: false
    });
    for (const xSide of [-1, 1]) {
      addBox(scene, [0.1, height + 0.14, 0.11], windowFrame, [centerX + xSide * (width / 2), y, z + 0.035]);
    }
    for (const ySide of [-1, 1]) {
      addBox(scene, [width + 0.15, 0.1, 0.12], windowFrame, [centerX, y + ySide * (height / 2), z + 0.035]);
    }
    addBox(scene, [0.055, height, 0.08], windowFrame, [centerX, y, z + 0.065]);
    addBox(scene, [width, 0.055, 0.08], windowFrame, [centerX, y, z + 0.065]);
    addBox(scene, [width + 0.28, 0.12, 0.36], wallDark, [centerX, y - height / 2 - 0.08, z + 0.12]);
  }

  createClock();
  createNeonBars();
  createCoffeeStation();
  createPlant(-6.05, 3.7, 0.9);
  createPlant(6.08, -4.18, 0.85);
  createStickyNotes();
}

function createClock() {
  const clock = new THREE.Group();
  clock.position.set(-ROOM.width / 2 + 0.14, 2.72, -0.1);
  clock.rotation.z = -Math.PI / 2;
  scene.add(clock);

  const casing = material("#876b4e", { roughness: 0.52 });
  const dial = material("#fffaf0", { roughness: 0.55 });
  addMesh(clock, new THREE.CylinderGeometry(0.44, 0.44, 0.12, 40), casing, [0, 0, 0]);
  addMesh(clock, new THREE.CylinderGeometry(0.37, 0.37, 0.13, 40), dial, [0, 0.012, 0]);

  const markers = material("#9a866d");
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    addBox(clock, [0.035, 0.025, 0.07], markers, [
      Math.sin(angle) * 0.3,
      0.09,
      Math.cos(angle) * 0.3
    ], { castShadow: false });
  }

  const handMat = material("#263b46", { roughness: 0.45, metalness: 0.12 });
  const hourHand = addBox(clock, [0.042, 0.03, 0.2], handMat, [0, 0.12, 0.08], { castShadow: false });
  const minuteHand = addBox(clock, [0.026, 0.028, 0.27], handMat, [0, 0.145, 0.115], { castShadow: false });
  const secondHand = addBox(clock, [0.012, 0.025, 0.31], material("#cf7057"), [0, 0.17, 0.13], { castShadow: false });
  const pin = addMesh(clock, new THREE.SphereGeometry(0.035, 12, 8), material("#c89d50"), [0, 0.2, 0]);
  pin.castShadow = false;
  clockHands.hour = hourHand;
  clockHands.minute = minuteHand;
  clockHands.second = secondHand;
}

function createNeonBars() {
  const wireMat = material("#52616b", { metalness: 0.45, roughness: 0.5 });
  const neonMat = new THREE.MeshStandardMaterial({
    color: "#fff4d8",
    emissive: "#c5e8ff",
    emissiveIntensity: 0.08,
    roughness: 0.25
  });
  neonMaterials.push(neonMat);

  for (const x of [-3.35, 0, 3.35]) {
    const bar = new THREE.Group();
    bar.position.set(x, 3.55, -0.15);
    scene.add(bar);
    for (const wireX of [-0.62, 0.62]) {
      cylinderBetween(bar, [wireX, 0.55, 0], [wireX, 0.06, 0], 0.012, wireMat, 6);
    }
    addBox(bar, [1.65, 0.14, 0.34], material("#d8e6e9", { roughness: 0.38, metalness: 0.25 }), [0, 0, 0]);
    addBox(bar, [1.52, 0.045, 0.24], neonMat, [0, -0.079, 0]);
  }
}

function createPlant(x, z, scale = 1, parent = scene, y = 0) {
  const plant = new THREE.Group();
  plant.position.set(x, y, z);
  plant.scale.setScalar(scale);
  parent.add(plant);

  const pot = material("#d18464", { roughness: 0.76 });
  const soil = material("#49382c");
  addMesh(plant, new THREE.CylinderGeometry(0.27, 0.19, 0.42, 16), pot, [0, 0.23, 0]);
  addMesh(plant, new THREE.CylinderGeometry(0.23, 0.23, 0.04, 16), soil, [0, 0.45, 0]);

  const stem = material("#467651", { roughness: 0.9 });
  const leaves = ["#4c9365", "#5aa673", "#367b59"].map((color) => material(color, { roughness: 0.88 }));
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const length = 0.55 + (i % 3) * 0.09;
    const tip = [Math.cos(angle) * 0.38, 0.72 + (i % 2) * 0.16, Math.sin(angle) * 0.38];
    cylinderBetween(plant, [0, 0.44, 0], [tip[0] * 0.55, tip[1] * 0.78, tip[2] * 0.55], 0.025, stem, 6);
    const leaf = addMesh(plant, new THREE.SphereGeometry(0.16, 12, 8), leaves[i % leaves.length], tip);
    leaf.scale.set(0.75, 0.25, 1.55);
    leaf.rotation.z = Math.cos(angle) * 0.46;
    leaf.rotation.x = Math.sin(angle) * 0.35;
    leaf.userData.leafLength = length;
  }
  const centerLeaf = addMesh(plant, new THREE.SphereGeometry(0.19, 12, 8), leaves[1], [0, 1.15, 0]);
  centerLeaf.scale.set(0.6, 1.45, 0.55);
}

function createCoffeeStation() {
  const station = new THREE.Group();
  station.position.set(-5.72, 0, -4.13);
  scene.add(station);
  const cabinet = material("#9a6e53", { roughness: 0.65 });
  const top = material("#dbc6a2", { roughness: 0.45 });
  addBox(station, [1.45, 0.72, 0.85], cabinet, [0, 0.42, 0]);
  addBox(station, [1.53, 0.1, 0.91], top, [0, 0.82, 0]);
  for (const x of [-0.4, 0, 0.4]) {
    addBox(station, [0.012, 0.48, 0.012], material("#704f3c"), [x, 0.4, 0.43], { castShadow: false });
  }

  const machine = new THREE.Group();
  machine.position.set(0.08, 0.88, -0.08);
  station.add(machine);
  const black = material("#26363d", { roughness: 0.38, metalness: 0.2 });
  const steel = material("#9faeb0", { roughness: 0.3, metalness: 0.62 });
  const machineBody = addBox(machine, [0.58, 0.75, 0.48], black, [0, 0.4, 0]);
  machineBody.userData.action = "coffee";
  addBox(machine, [0.38, 0.13, 0.06], steel, [0, 0.14, 0.26]);
  addBox(machine, [0.16, 0.13, 0.06], material("#b8754e"), [0, 0.65, 0.255], { castShadow: false });
  addMesh(machine, new THREE.CylinderGeometry(0.05, 0.05, 0.22, 12), steel, [0.12, 0.06, 0.14]);
  addMesh(machine, new THREE.CylinderGeometry(0.1, 0.1, 0.16, 16), material("#f3eee1"), [0.05, 0.08, 0.3]);
  const handle = addMesh(machine, new THREE.TorusGeometry(0.055, 0.012, 8, 16), material("#f3eee1"), [0.16, 0.08, 0.3]);
  handle.rotation.y = Math.PI / 2;

  station.traverse((object) => {
    if (object.isMesh && object.userData.action === "coffee") interactiveObjects.push(object);
  });
}

function createStickyNotes() {
  const colors = ["#f1d67e", "#eb9e84", "#9fc8b4", "#a9b8df", "#e7bb78"];
  const notes = new THREE.Group();
  notes.position.set(4.35, 2.45, -ROOM.depth / 2 + 0.12);
  scene.add(notes);
  const positions = [
    [-0.62, 0.2], [-0.08, 0.32], [0.48, 0.13],
    [-0.36, -0.31], [0.28, -0.35]
  ];
  positions.forEach(([x, y], index) => {
    const note = addBox(notes, [0.35, 0.4, 0.025], material(colors[index]), [x, y, 0], { castShadow: false });
    note.rotation.z = (index % 2 ? -1 : 1) * 0.08;
    addBox(notes, [0.22, 0.018, 0.012], material("#7d7361"), [x - 0.02, y + 0.035, 0.02], { castShadow: false });
    addBox(notes, [0.16, 0.014, 0.012], material("#a69b83"), [x - 0.05, y - 0.035, 0.02], { castShadow: false });
  });
}

function createScreenTexture(kind, seed = 0) {
  const screen = document.createElement("canvas");
  screen.width = 512;
  screen.height = 300;
  const context = screen.getContext("2d");
  const random = (n) => {
    const value = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return value - Math.floor(value);
  };

  context.fillStyle = kind === "code" ? "#101c25" : "#18222d";
  context.fillRect(0, 0, 512, 300);
  context.fillStyle = "#26343f";
  context.fillRect(0, 0, 512, 26);
  for (let i = 0; i < 5; i++) {
    context.fillStyle = ["#e88573", "#e7be68", "#65b58d", "#738da0", "#526773"][i];
    context.beginPath();
    context.arc(14 + i * 14, 13, 3.2, 0, Math.PI * 2);
    context.fill();
  }

  if (kind === "code") {
    const codeColors = ["#66d6a0", "#83a9e8", "#deb77b", "#af8bd2", "#aab9c5"];
    for (let line = 0; line < 16; line++) {
      const y = 48 + line * 14;
      context.fillStyle = "#526674";
      context.font = "10px monospace";
      context.fillText(String(line + 1).padStart(2, "0"), 18, y);
      const indent = 55 + Math.floor(random(line + 1) * 65);
      const width = 90 + random(line + 2) * 210;
      context.fillStyle = codeColors[line % codeColors.length];
      context.globalAlpha = 0.72 + random(line + 3) * 0.28;
      context.fillRect(indent, y - 8, width, 5);
      context.globalAlpha = 0.34;
      context.fillRect(indent + width + 10, y - 8, 48 + random(line + 4) * 80, 5);
      context.globalAlpha = 1;
    }
  } else if (kind === "timeline") {
    const trackColors = ["#d27783", "#6ea5ca", "#8c78bd", "#55a68a", "#c89a5e"];
    for (let row = 0; row < 6; row++) {
      const y = 58 + row * 34;
      context.fillStyle = "#293945";
      context.fillRect(16, y, 480, 26);
      const start = 28 + random(row + 5) * 105;
      const width = 85 + random(row + 7) * 230;
      context.fillStyle = trackColors[row % trackColors.length];
      context.globalAlpha = 0.86;
      context.fillRect(start, y + 4, width, 18);
      context.globalAlpha = 0.45;
      context.fillRect(start + width + 8, y + 4, 68 + random(row + 2) * 100, 18);
      context.globalAlpha = 1;
    }
    context.strokeStyle = "#f4d78d";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(220, 42);
    context.lineTo(220, 278);
    context.stroke();
  } else if (kind === "chart") {
    context.fillStyle = "#e7edf0";
    context.font = "bold 20px sans-serif";
    context.fillText("WEEKLY REACH", 24, 62);
    const bars = [85, 126, 104, 170, 144, 206, 232];
    const colors = ["#62c4a4", "#73b5dc", "#e8b86c", "#e48b77"];
    bars.forEach((height, index) => {
      context.fillStyle = colors[index % colors.length];
      context.fillRect(38 + index * 62, 248 - height, 34, height);
    });
    context.strokeStyle = "#435363";
    context.beginPath();
    context.moveTo(24, 248);
    context.lineTo(480, 248);
    context.stroke();
  } else if (kind === "abstract") {
    context.fillStyle = "#f1e7d4";
    context.beginPath();
    context.arc(194, 148, 88, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e98168";
    context.beginPath();
    context.moveTo(294, 52);
    context.lineTo(466, 248);
    context.lineTo(270, 248);
    context.closePath();
    context.fill();
    context.fillStyle = "#6985bf";
    context.beginPath();
    context.arc(210, 150, 43, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#71b797";
    context.fillRect(40, 222, 120, 22);
  } else {
    context.fillStyle = "#e6edf2";
    context.font = "bold 18px sans-serif";
    context.fillText("OPEN OFFICE", 26, 62);
    for (let i = 0; i < 4; i++) {
      context.fillStyle = ["#71c6a4", "#75aee2", "#e4bd76", "#dd8d84"][i];
      context.fillRect(28 + i * 118, 102, 90, 12);
      context.fillStyle = "#526373";
      context.fillRect(28 + i * 118, 126, 70, 5);
    }
    context.fillStyle = "#354854";
    context.fillRect(28, 166, 456, 92);
    context.strokeStyle = "#75c7a6";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(38, 230);
    for (let i = 0; i < 8; i++) {
      context.lineTo(38 + i * 61, 221 - random(i + 8) * 62);
    }
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(screen);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function createMonitor(parent, x, z, width, kind, seed) {
  const monitor = new THREE.Group();
  monitor.position.set(x, 0, z);
  parent.add(monitor);

  const frame = material("#202c34", { roughness: 0.36, metalness: 0.16 });
  const casing = addBox(monitor, [width, 0.94, 0.09], frame, [0, 1.34, 0]);
  const texture = createScreenTexture(kind, seed);
  const screenMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    emissive: "#ffffff",
    emissiveMap: texture,
    emissiveIntensity: moodTargets.day.monitors,
    roughness: 0.42,
    metalness: 0.02
  });
  monitorMaterials.push(screenMaterial);
  addMesh(monitor, new THREE.PlaneGeometry(width - 0.095, 0.835), screenMaterial, [0, 1.34, 0.049], {
    castShadow: false,
    receiveShadow: false
  });
  addBox(monitor, [0.12, 0.38, 0.1], frame, [0, 0.75, -0.015]);
  addBox(monitor, [0.48, 0.06, 0.28], material("#394750", { metalness: 0.2 }), [0, 0.56, 0.02]);
  casing.userData.monitor = true;
  return monitor;
}

function createKeyboard(parent, x = 0, z = 0, color = "#39464d") {
  const keyboard = new THREE.Group();
  keyboard.position.set(x, 0, z);
  parent.add(keyboard);
  addBox(keyboard, [0.74, 0.065, 0.27], material(color, { roughness: 0.48 }), [0, 0.845, 0]);
  const keys = material("#bec5bd", { roughness: 0.55 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 13; col++) {
      addBox(keyboard, [0.038, 0.025, 0.045], keys, [
        -0.32 + col * 0.053,
        0.889,
        -0.075 + row * 0.064
      ], { castShadow: false });
    }
  }
  addBox(keyboard, [0.24, 0.022, 0.043], keys, [0, 0.89, 0.12], { castShadow: false });
  return keyboard;
}

function createChair(parent, z, color) {
  const chair = new THREE.Group();
  chair.position.set(0, 0, z);
  parent.add(chair);
  const frame = material("#303d43", { metalness: 0.38, roughness: 0.48 });
  const cushion = material(color, { roughness: 0.9 });
  addBox(chair, [0.72, 0.15, 0.66], cushion, [0, 0.47, 0]);
  addBox(chair, [0.72, 0.72, 0.14], cushion, [0, 0.91, -0.25], { rotation: [-0.12, 0, 0] });
  cylinderBetween(chair, [0, 0.42, 0], [0, 0.14, 0], 0.045, frame);
  for (const sign of [-1, 1]) {
    cylinderBetween(chair, [0, 0.12, 0], [sign * 0.34, 0.06, 0.23], 0.025, frame);
    cylinderBetween(chair, [0, 0.12, 0], [sign * 0.34, 0.06, -0.23], 0.025, frame);
    addMesh(chair, new THREE.SphereGeometry(0.055, 10, 8), frame, [sign * 0.34, 0.06, 0.23]);
    addMesh(chair, new THREE.SphereGeometry(0.055, 10, 8), frame, [sign * 0.34, 0.06, -0.23]);
  }
  return chair;
}

function createCharacter(parent, type, clothingColor, x, z) {
  const character = new THREE.Group();
  character.position.set(x, 0, z);
  character.rotation.y = Math.PI;
  parent.add(character);

  const skinTones = ["#e3b18d", "#c98969", "#f0c9a7", "#a96f58", "#d7a27d", "#efbd96"];
  const skin = material(skinTones[type % skinTones.length], { roughness: 0.9 });
  const clothes = material(clothingColor, { roughness: 0.82 });
  const hair = material(["#3f3330", "#4b3b2f", "#282c33", "#7d5842"][type % 4], { roughness: 0.95 });
  const dark = material("#273940", { roughness: 0.72 });

  addMesh(character, new THREE.CapsuleGeometry(0.22, 0.38, 4, 10), clothes, [0, 0.88, 0.02]);
  addMesh(character, new THREE.SphereGeometry(0.205, 18, 14), skin, [0, 1.43, -0.015]);
  addMesh(character, new THREE.SphereGeometry(0.212, 16, 10), hair, [0, 1.53, -0.045], {
    scale: [1.02, 0.65, 1.02]
  });

  for (const side of [-1, 1]) {
    cylinderBetween(character, [side * 0.13, 0.68, 0.08], [side * 0.15, 0.3, 0.38], 0.09, dark, 10);
    cylinderBetween(character, [side * 0.15, 0.3, 0.38], [side * 0.15, 0.12, 0.48], 0.075, dark, 10);
    cylinderBetween(character, [side * 0.19, 1.06, 0], [side * 0.23, 0.84, -0.28], 0.065, clothes, 10);
    cylinderBetween(character, [side * 0.23, 0.84, -0.28], [side * 0.2, 0.83, -0.48], 0.055, skin, 10);
  }

  addMesh(character, new THREE.SphereGeometry(0.027, 8, 6), dark, [-0.07, 1.44, 0.177], { castShadow: false });
  addMesh(character, new THREE.SphereGeometry(0.027, 8, 6), dark, [0.07, 1.44, 0.177], { castShadow: false });

  if (type === 5) {
    const headset = material("#26343c", { roughness: 0.42, metalness: 0.18 });
    const headband = addMesh(character, new THREE.TorusGeometry(0.21, 0.025, 8, 24, Math.PI), headset, [0, 1.5, -0.01]);
    headband.rotation.z = Math.PI;
    for (const side of [-1, 1]) {
      addMesh(character, new THREE.BoxGeometry(0.09, 0.16, 0.07), headset, [side * 0.205, 1.43, 0.02]);
    }
    cylinderBetween(character, [0.2, 1.38, 0.03], [0.23, 1.28, 0.15], 0.012, headset, 6);
    addMesh(character, new THREE.SphereGeometry(0.025, 8, 6), material("#d8755d"), [0.23, 1.28, 0.15]);
  }

  character.userData.phase = Math.random() * Math.PI * 2;
  animatedCharacters.push(character);
  return character;
}

function createDeskLamp(parent, x, z) {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0.84, z);
  parent.add(lamp);
  const metal = material("#4e605f", { roughness: 0.35, metalness: 0.58 });
  const shadeMat = new THREE.MeshStandardMaterial({
    color: "#f2d89a",
    emissive: "#ffc46b",
    emissiveIntensity: 0,
    roughness: 0.38,
    metalness: 0.12
  });
  deskLampMaterials.push(shadeMat);
  addMesh(lamp, new THREE.CylinderGeometry(0.14, 0.16, 0.035, 18), metal, [0, 0, 0]);
  cylinderBetween(lamp, [0, 0.02, 0], [0.04, 0.42, 0], 0.025, metal, 8);
  cylinderBetween(lamp, [0.04, 0.42, 0], [0.23, 0.58, 0], 0.022, metal, 8);
  addMesh(lamp, new THREE.ConeGeometry(0.2, 0.22, 18, 1, true), shadeMat, [0.25, 0.56, 0]);
  const bulb = new THREE.PointLight("#ffc87a", 0, 3.2, 2);
  bulb.position.set(0.25, 0.48, 0);
  lamp.add(bulb);
  deskLampLights.push(bulb);
}

function createTrophy(parent, x, z) {
  const gold = material("#d7ac58", { roughness: 0.3, metalness: 0.72 });
  addMesh(parent, new THREE.CylinderGeometry(0.14, 0.19, 0.07, 18), gold, [x, 0.84, z]);
  addMesh(parent, new THREE.CylinderGeometry(0.11, 0.14, 0.12, 18), material("#8a653d", { metalness: 0.55 }), [x, 0.93, z]);
  addMesh(parent, new THREE.CylinderGeometry(0.1, 0.16, 0.25, 16), gold, [x, 1.1, z]);
  addMesh(parent, new THREE.SphereGeometry(0.12, 16, 10), gold, [x, 1.28, z]);
  for (const side of [-1, 1]) {
    const handle = addMesh(parent, new THREE.TorusGeometry(0.09, 0.025, 8, 18, Math.PI), gold, [x + side * 0.16, 1.16, z]);
    handle.rotation.z = side * Math.PI / 2;
  }
}

function createMug(parent, x, z, color = "#e6e3d8") {
  const mugMat = material(color, { roughness: 0.38 });
  addMesh(parent, new THREE.CylinderGeometry(0.11, 0.095, 0.19, 16), mugMat, [x, 0.93, z]);
  const handle = addMesh(parent, new THREE.TorusGeometry(0.07, 0.018, 8, 18, Math.PI), mugMat, [x + 0.105, 0.94, z]);
  handle.rotation.z = Math.PI / 2;
  addMesh(parent, new THREE.CylinderGeometry(0.08, 0.08, 0.008, 16), material("#523c30"), [x, 1.03, z], { castShadow: false });
}

function createHeadphones(parent, x, z) {
  const headset = material("#353b48", { roughness: 0.38 });
  const band = addMesh(parent, new THREE.TorusGeometry(0.2, 0.025, 8, 24, Math.PI), headset, [x, 0.91, z]);
  band.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    addBox(parent, [0.1, 0.2, 0.11], headset, [x + side * 0.18, 0.88, z]);
  }
}

function createTablet(parent, x, z) {
  const tablet = new THREE.Group();
  tablet.position.set(x, 0.84, z);
  tablet.rotation.x = -0.18;
  parent.add(tablet);
  addBox(tablet, [0.92, 0.075, 0.64], material("#343f47", { roughness: 0.4 }), [0, 0, 0]);
  addBox(tablet, [0.84, 0.012, 0.55], material("#c8d0d0", { roughness: 0.46 }), [0, 0.044, 0]);
  const stylus = addMesh(tablet, new THREE.CylinderGeometry(0.018, 0.018, 0.78, 8), material("#344048", { metalness: 0.28 }), [0.55, 0.08, -0.02]);
  stylus.rotation.z = Math.PI / 2;
  const swatches = ["#e57c67", "#e8c15e", "#70a98a", "#6387bd", "#9c74ac"];
  swatches.forEach((color, index) => {
    addBox(parent, [0.13, 0.04, 0.13], material(color), [-0.72 + index * 0.17, 0.85, -0.48], { castShadow: false });
  });
}

function createVideoController(parent, x, z) {
  const controller = new THREE.Group();
  controller.position.set(x, 0.84, z);
  parent.add(controller);
  const base = material("#282d3c", { roughness: 0.42, metalness: 0.2 });
  const glow = new THREE.MeshStandardMaterial({
    color: "#a66eff",
    emissive: "#9b5bff",
    emissiveIntensity: 1.1,
    roughness: 0.4
  });
  addBox(controller, [0.78, 0.1, 0.56], base, [0, 0, 0]);
  addBox(controller, [0.68, 0.025, 0.44], glow, [0, 0.06, 0]);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      addMesh(controller, new THREE.SphereGeometry(0.035, 8, 6), material(col % 2 ? "#e3c3ff" : "#6659a9"), [
        -0.25 + col * 0.125, 0.09, -0.12 + row * 0.12
      ], { castShadow: false });
    }
  }
}

const deskConfigs = [
  { title: "PDG / CEO", kind: "ceo", x: -4.45, z: -1.85, width: 2.45, finish: "#493b37", chair: "#754e45", clothes: "#4a6874" },
  { title: "Dev / Coding", kind: "dev", x: 0, z: -1.85, width: 2.15, finish: "#b89069", chair: "#4a706c", clothes: "#517c6d" },
  { title: "Marketing", kind: "marketing", x: 4.45, z: -1.85, width: 2.1, finish: "#b88a64", chair: "#526c83", clothes: "#bd795e" },
  { title: "Video Editing", kind: "video", x: -4.45, z: 1.82, width: 2.15, finish: "#90755e", chair: "#574d76", clothes: "#78678c" },
  { title: "Design", kind: "design", x: 0, z: 1.82, width: 2.15, finish: "#c0956a", chair: "#c16e62", clothes: "#d08b67" },
  { title: "Support", kind: "support", x: 4.45, z: 1.82, width: 2.15, finish: "#a47d60", chair: "#48657d", clothes: "#526d88" }
];

function createDesk(config, index) {
  const root = new THREE.Group();
  root.position.set(config.x, 0, config.z);
  root.userData.title = config.title;
  root.userData.originalScale = 1;
  scene.add(root);

  const topMaterial = material(config.finish, {
    roughness: config.kind === "ceo" ? 0.54 : 0.7,
    metalness: config.kind === "ceo" ? 0.08 : 0.02
  });
  const legs = material(config.kind === "ceo" ? "#302e2e" : "#4c5350", { roughness: 0.52, metalness: 0.3 });
  const halfWidth = config.width / 2;
  const depth = 1.36;
  addBox(root, [config.width, 0.13, depth], topMaterial, [0, 0.76, 0]);
  for (const x of [-halfWidth + 0.12, halfWidth - 0.12]) {
    for (const z of [-0.5, 0.5]) {
      addBox(root, [0.09, 0.73, 0.09], legs, [x, 0.365, z]);
    }
  }
  addBox(root, [config.width - 0.28, 0.07, 0.08], legs, [0, 0.44, -0.42]);

  createChair(root, 1.12, config.chair);
  const character = createCharacter(root, index, config.clothes, 0, 0.98);
  root.userData.character = character;

  if (config.kind === "ceo") {
    createMonitor(root, 0, -0.45, 1.5, "default", index);
    createKeyboard(root, 0, 0.2);
    createTrophy(root, -0.82, -0.08);
    createPlant(0.3, -0.1, 0.4, root, 0.82);
    createDeskLamp(root, 0.83, -0.1);
    addBox(root, [0.44, 0.035, 0.34], material("#333638", { roughness: 0.82 }), [0, 0.85, -0.05]);
    addMesh(root, new THREE.BoxGeometry(0.38, 0.03, 0.28), material("#77706b", { roughness: 0.78 }), [0, 0.876, -0.05]);
  } else if (config.kind === "dev") {
    [-0.68, 0, 0.68].forEach((x, monitorIndex) => {
      const monitor = createMonitor(root, x, -0.48, 0.67, "code", index * 3 + monitorIndex);
      monitor.rotation.y = (x > 0 ? -1 : 1) * 0.08;
      monitor.scale.set(0.96, 0.96, 0.96);
    });
    createKeyboard(root, 0, 0.19, "#293842");
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 13; col++) {
        addBox(root, [0.033, 0.026, 0.042], material((row + col) % 4 === 0 ? "#67b994" : "#849399"), [
          -0.31 + col * 0.052, 0.895, 0.115 + row * 0.057
        ], { castShadow: false });
      }
    }
    createMug(root, 0.82, -0.15, "#ddd9ce");
    createDeskLamp(root, -0.86, -0.04);
  } else if (config.kind === "marketing") {
    createMonitor(root, 0, -0.45, 1.18, "chart", index);
    createKeyboard(root, 0, 0.19);
    for (let i = 0; i < 3; i++) {
      addBox(root, [0.22, 0.025, 0.18], material(["#e7d278", "#e99076", "#86bea0"][i]), [
        -0.82 + i * 0.3, 0.85, -0.03
      ], { rotation: [0, 0, (i - 1) * 0.12], castShadow: false });
    }
  } else if (config.kind === "video") {
    createMonitor(root, -0.48, -0.45, 0.88, "timeline", index);
    createMonitor(root, 0.52, -0.45, 0.78, "default", index + 10);
    createKeyboard(root, -0.35, 0.2);
    createVideoController(root, 0.55, 0.2);
    createHeadphones(root, -0.85, -0.1);
    createDeskLamp(root, 0.91, -0.05);
  } else if (config.kind === "design") {
    createMonitor(root, 0.38, -0.48, 1.0, "abstract", index);
    createTablet(root, -0.42, 0.05);
    createKeyboard(root, 0.42, 0.2);
  } else {
    createMonitor(root, 0, -0.45, 1.22, "default", index);
    createKeyboard(root, 0, 0.2);
    createMug(root, -0.82, -0.12, "#dce7e8");
  }

  const mouse = addMesh(root, new THREE.SphereGeometry(0.07, 12, 8), material("#28343a", { roughness: 0.42 }), [0.55, 0.88, 0.2]);
  mouse.scale.set(1, 0.5, 1.45);
  addBox(root, [0.018, 0.006, 0.06], material("#c8d0c8"), [0.55, 0.92, 0.18], { castShadow: false });

  createDeskLabel(root, config.title);
  const hoverPlate = addMesh(root, new THREE.BoxGeometry(config.width + 0.18, 0.025, depth + 0.18), new THREE.MeshBasicMaterial({
    color: "#8be0c1",
    transparent: true,
    opacity: 0,
    depthWrite: false
  }), [0, 0.12, 0], { castShadow: false, receiveShadow: false });
  hoverPlate.userData.hoverPlate = true;
  root.userData.hoverPlate = hoverPlate;

  root.traverse((object) => {
    if (object.isMesh) {
      object.userData.deskRoot = root;
      interactiveObjects.push(object);
    }
  });
  desks.push(root);
  return root;
}

function createDeskLabel(parent, text) {
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 128;
  const ctx = labelCanvas.getContext("2d");
  ctx.fillStyle = "rgba(25, 42, 53, .88)";
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 112, 28);
  ctx.fill();
  ctx.fillStyle = "#8dd8b7";
  ctx.beginPath();
  ctx.arc(48, 64, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 39px sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 76, 65);
  const texture = new THREE.CanvasTexture(labelCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set(1.7, 0.43, 1);
  sprite.position.set(0, 2.85, 0.12);
  parent.add(sprite);
}

function createStars() {
  const vertices = [];
  let seed = 721;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 230; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 8 + random() * 12;
    vertices.push(Math.cos(angle) * radius, 5.2 + random() * 12, Math.sin(angle) * radius);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  const starMaterial = new THREE.PointsMaterial({
    color: "#deebff",
    size: 0.075,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const stars = new THREE.Points(geometry, starMaterial);
  stars.frustumCulled = false;
  scene.add(stars);
  return stars;
}

function setupLights(mode) {
  if (!moodTargets[mode]) return;
  currentMode = mode;
  moodButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  });
  const target = moodTargets[mode];
  document.documentElement.style.setProperty("--sky-a", target.cssA);
  document.documentElement.style.setProperty("--sky-b", target.cssB);
}

function setToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2400);
}

function setHoveredDesk(nextDesk, clientX, clientY) {
  if (hoveredDesk !== nextDesk) {
    if (hoveredDesk) hoveredDesk.userData.hoverPlate.material.opacity = 0;
    hoveredDesk = nextDesk;
    if (hoveredDesk) hoveredDesk.userData.hoverPlate.material.opacity = 0.34;
  }
  if (nextDesk && clientX !== undefined) {
    tooltip.innerHTML = `${nextDesk.userData.title}<small>Cliquer pour visiter</small>`;
    tooltip.style.left = `${Math.min(clientX, window.innerWidth - 170)}px`;
    tooltip.style.top = `${Math.min(clientY, window.innerHeight - 60)}px`;
    tooltip.style.display = "block";
  } else {
    tooltip.style.display = "none";
  }
}

function focusDesk(desk) {
  const destination = new THREE.Vector3();
  desk.getWorldPosition(destination);
  destination.y = 0.85;
  const direction = camera.position.clone().sub(controls.target).normalize();
  const distance = Math.min(camera.position.distanceTo(controls.target), 15);
  cameraFocus = {
    fromTarget: controls.target.clone(),
    toTarget: destination,
    fromPosition: camera.position.clone(),
    toPosition: destination.clone().add(direction.multiplyScalar(distance))
  };
  cameraFocus.elapsed = 0;
}

function raycastAt(event) {
  const bounds = renderer.domElement.getBoundingClientRect();
  pointer.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1
  );
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(interactiveObjects, false);
}

function attachInteractions() {
  renderer.domElement.addEventListener("pointermove", (event) => {
    const intersections = raycastAt(event);
    const hit = intersections.find((item) => item.object.userData.deskRoot || item.object.userData.action === "coffee");
    const desk = hit?.object.userData.deskRoot ?? null;
    setHoveredDesk(desk, event.clientX, event.clientY);
    renderer.domElement.style.cursor = hit ? "pointer" : "grab";
  });

  renderer.domElement.addEventListener("pointerleave", () => {
    setHoveredDesk(null);
    renderer.domElement.style.cursor = "grab";
  });

  renderer.domElement.addEventListener("click", (event) => {
    const intersections = raycastAt(event);
    const hit = intersections.find((item) => item.object.userData.deskRoot || item.object.userData.action === "coffee");
    if (!hit) return;
    const desk = hit.object.userData.deskRoot;
    if (desk) {
      focusDesk(desk);
      setHoveredDesk(desk, event.clientX, event.clientY);
    } else if (hit.object.userData.action === "coffee") {
      setToast("Coffee is the real CEO");
    }
  });

  moodButtons.forEach((button) => {
    button.addEventListener("click", () => setupLights(button.dataset.mode));
  });
}

function updateClock() {
  const now = new Date();
  const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;
  clockHands.second.rotation.y = (seconds / 60) * Math.PI * 2;
  clockHands.minute.rotation.y = (minutes / 60) * Math.PI * 2;
  clockHands.hour.rotation.y = (hours / 12) * Math.PI * 2;
}

function lerpValue(current, target, alpha) {
  return current + (target - current) * alpha;
}

function animateMood(delta) {
  const target = moodTargets[currentMode];
  const alpha = 1 - Math.exp(-delta / 0.55);
  moodState.background.lerp(new THREE.Color(target.background), alpha);
  moodState.fog.lerp(new THREE.Color(target.fog), alpha);
  moodState.hemiSky.lerp(new THREE.Color(target.hemiSky), alpha);
  moodState.hemiGround.lerp(new THREE.Color(target.hemiGround), alpha);
  moodState.sun.lerp(new THREE.Color(target.sun), alpha);
  moodState.glass.lerp(new THREE.Color(target.glass), alpha);
  moodState.sunPosition.lerp(new THREE.Vector3(...target.sunPosition), alpha);
  moodState.fogDensity = lerpValue(moodState.fogDensity, target.fogDensity, alpha);
  moodState.hemiIntensity = lerpValue(moodState.hemiIntensity, target.hemiIntensity, alpha);
  moodState.sunIntensity = lerpValue(moodState.sunIntensity, target.sunIntensity, alpha);
  moodState.exposure = lerpValue(moodState.exposure, target.exposure, alpha);
  moodState.neon = lerpValue(moodState.neon, target.neon, alpha);
  moodState.lamps = lerpValue(moodState.lamps, target.lamps, alpha);
  moodState.monitors = lerpValue(moodState.monitors, target.monitors, alpha);
  moodState.stars = lerpValue(moodState.stars, target.stars, alpha);

  scene.background.copy(moodState.background);
  scene.fog.color.copy(moodState.fog);
  scene.fog.density = moodState.fogDensity;
  hemiLight.color.copy(moodState.hemiSky);
  hemiLight.groundColor.copy(moodState.hemiGround);
  hemiLight.intensity = moodState.hemiIntensity;
  sunLight.color.copy(moodState.sun);
  sunLight.intensity = moodState.sunIntensity;
  sunLight.position.copy(moodState.sunPosition);
  renderer.toneMappingExposure = moodState.exposure;

  neonMaterials.forEach((mat) => { mat.emissiveIntensity = moodState.neon; });
  deskLampMaterials.forEach((mat) => { mat.emissiveIntensity = moodState.lamps * 1.6; });
  deskLampLights.forEach((light) => { light.intensity = moodState.lamps * 1.15; });
  monitorMaterials.forEach((mat, index) => {
    mat.emissiveIntensity = moodState.monitors * (0.985 + Math.sin(elapsed * 1.7 + index * 2.1) * 0.015);
  });
  glassMaterials.forEach((mat) => mat.color.copy(moodState.glass));
  if (stars.material.opacity !== moodState.stars) stars.material.opacity = moodState.stars;
}

function updateCameraFocus(delta) {
  if (!cameraFocus) return;
  cameraFocus.elapsed += delta;
  const progress = Math.min(cameraFocus.elapsed / 1.25, 1);
  const eased = 1 - Math.pow(1 - progress, 3);
  controls.target.lerpVectors(cameraFocus.fromTarget, cameraFocus.toTarget, eased);
  camera.position.lerpVectors(cameraFocus.fromPosition, cameraFocus.toPosition, eased);
  if (progress === 1) cameraFocus = null;
}

createRoom();
deskConfigs.forEach(createDesk);
const stars = createStars();
setupLights("day");
attachInteractions();

const clock = new THREE.Clock();
let elapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  elapsed += delta;
  animateMood(delta);
  updateClock();
  animatedCharacters.forEach((character) => {
    character.position.y = Math.sin(elapsed * 1.4 + character.userData.phase) * 0.025;
    character.rotation.y = Math.sin(elapsed * 0.5 + character.userData.phase) * 0.018;
  });
  updateCameraFocus(delta);
  controls.update();
  renderer.render(scene, camera);
}

function resize() {
  const aspect = window.innerWidth / window.innerHeight;
  const halfWidth = ROOM.width * 0.68;
  const halfHeight = halfWidth / aspect;
  camera.left = -halfWidth;
  camera.right = halfWidth;
  camera.top = halfHeight;
  camera.bottom = -halfHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", resize);
resize();
animate();
window.setTimeout(() => loading.classList.add("done"), 550);
