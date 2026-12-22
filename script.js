import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";

const container = document.querySelector("#viewer");
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x111827, 11, 22);

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(8.5, 8.2, 9.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 8;
controls.maxDistance = 18;
controls.target.set(0, 0.35, 0);

scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 2.2));

const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(5, 10, 7);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.4);
rimLight.position.set(-8, 5, -6);
scene.add(rimLight);

const board = new THREE.Group();
board.rotation.y = -0.18;
scene.add(board);

const box = (width, height, depth, color, x, y, z) => {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.04 })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
};

board.add(box(8.8, 0.45, 8.8, 0xe4e2d7, 0, 0, 0));
board.add(box(8.05, 0.24, 8.05, 0xf8fafc, 0, 0.34, 0));

const colors = [0xef4444, 0xfbbf24, 0x22c55e, 0x3b82f6];
const corners = [
  [-2.55, -2.55], [2.55, -2.55], [2.55, 2.55], [-2.55, 2.55]
];

corners.forEach(([x, z], i) => {
  board.add(box(2.15, 0.12, 2.15, colors[i], x, 0.52, z));
  for (const dx of [-0.5, 0.5]) {
    for (const dz of [-0.5, 0.5]) {
      const pawn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.29, 0.48, 24),
        new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.32 })
      );
      pawn.position.set(x + dx, 0.82, z + dz);
      pawn.castShadow = true;
      board.add(pawn);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 24, 16),
        new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.32 })
      );
      head.position.set(x + dx, 1.22, z + dz);
      head.castShadow = true;
      board.add(head);
    }
  }
});

const tileSize = 0.82;
for (let i = -4; i <= 4; i++) {
  for (let j = -4; j <= 4; j++) {
    if (Math.abs(i) <= 1 || Math.abs(j) <= 1) continue;
    if ((i + j) % 2 === 0) {
      board.add(box(tileSize * 0.92, 0.07, tileSize * 0.92, 0xdbe3ea, i * tileSize, 0.51, j * tileSize));
    }
  }
}

for (const mesh of board.children) {
  if (mesh.isMesh) mesh.receiveShadow = true;
}

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(8, 64),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.28;
ground.receiveShadow = true;
scene.add(ground);

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(container);
resize();

function animate() {
  controls.update();
  board.rotation.z = Math.sin(performance.now() * 0.00035) * 0.015;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();
