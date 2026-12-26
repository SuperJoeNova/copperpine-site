// Turnable 3D view of the AV switcher test-board with the test-card plugged in.
import * as THREE from 'three';
import { OrbitControls } from './jsm/controls/OrbitControls.js';
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from './jsm/environments/RoomEnvironment.js';

const box = document.getElementById('av3d');
const stage = box.querySelector('.v3-stage');
const note = box.querySelector('.v3-note');
const btnPlug = box.querySelector('[data-v3="plug"]');
const btnReset = box.querySelector('[data-v3="reset"]');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
scene.add(new THREE.HemisphereLight(0xfff4e6, 0x0b2a14, 0.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(0.6, 1.2, 0.8); scene.add(sun);

const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 50);
const home = new THREE.Vector3(0.85, 1.05, 1.45);
camera.position.copy(home);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.minDistance = 0.25; controls.maxDistance = 3;
controls.target.set(0, 0.02, 0);
controls.autoRotate = true; controls.autoRotateSpeed = 0.8;
renderer.domElement.addEventListener('pointerdown', () => { controls.autoRotate = false; }, { once: true });

let card = null, cardHome = 0, plugged = true, slide = 0;
new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(box.dataset.model, (gltf) => {
  scene.add(gltf.scene);
  card = gltf.scene.getObjectByName('test-card');
  if (card) cardHome = card.position.y;
  note.textContent = 'Drag to turn · scroll or pinch to zoom';
  btnPlug.disabled = false;
}, undefined, () => { note.textContent = "The 3D model couldn't load."; });

btnPlug.addEventListener('click', () => {
  plugged = !plugged;
  btnPlug.textContent = plugged ? 'Unplug the card' : 'Plug the card in';
});
btnReset.addEventListener('click', () => {
  camera.position.copy(home); controls.target.set(0, 0.02, 0); controls.update();
});

function size() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(size).observe(stage); size();

renderer.setAnimationLoop(() => {
  if (card) { // card moves out of the socket along the board's +Y (millimetres in the model's own frame)
    slide += ((plugged ? 0 : 1) - slide) * 0.12;
    card.position.y = cardHome + slide * 28;
  }
  controls.update();
  renderer.render(scene, camera);
});
