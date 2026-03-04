import * as THREE from "three/webgpu";
import { pass, uv, float, select, color } from "three/tsl";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { bloom } from "three/addons/tsl/display/BloomNode.js";

const w = window.innerWidth;
const h = window.innerHeight;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.025);
const camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
camera.position.z = 25;
const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setSize(w, h);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.1;

// post-processing
const postProcessing = new THREE.PostProcessing(renderer);
const scenePass = pass(scene, camera);
const scenePassColor = scenePass.getTextureNode("output");
const bloomPass = bloom(scenePassColor);
bloomPass.threshold.value = 0.35;
bloomPass.strength.value = 1.5;
bloomPass.radius.value = 0.1;
postProcessing.outputNode = scenePassColor.add(bloomPass);

function getRandomSpherePoint({ radius = 10 }) {
  const minRadius = radius * 0.25;
  const maxRadius = radius - minRadius;
  const range = Math.random() * maxRadius + minRadius;
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  return {
    x: range * Math.sin(phi) * Math.cos(theta),
    y: range * Math.sin(phi) * Math.sin(theta),
    z: range * Math.cos(phi),
  };
}

const geo = new THREE.BoxGeometry(1, 1, 1);
const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
mat.colorNode = color(0x00ff00);

const edgeWidth = float(0.01);
const uvCoord = uv();
const onEdge = uvCoord.x.lessThan(edgeWidth)
  .or(uvCoord.x.greaterThan(float(1.0).sub(edgeWidth)))
  .or(uvCoord.y.lessThan(edgeWidth))
  .or(uvCoord.y.greaterThan(float(1.0).sub(edgeWidth)));
mat.opacityNode = select(onEdge, float(1.0), float(0.0));
mat.alphaTestNode = float(0.5);

const numBoxes = 1000;
const radius = 45;
const instancedMesh = new THREE.InstancedMesh(geo, mat, numBoxes);
instancedMesh.userData.update = (timeStamp) => {
  instancedMesh.rotation.x = timeStamp * 0.0001;
  instancedMesh.rotation.y = timeStamp * 0.0001;
};
scene.add(instancedMesh);

const dummy = new THREE.Object3D();
for (let i = 0; i < numBoxes; i++) {
  const { x, y, z } = getRandomSpherePoint({ radius });
  dummy.position.set(x, y, z);
  dummy.rotation.set(x, y, z);
  dummy.updateMatrix();
  instancedMesh.setMatrixAt(i, dummy.matrix);
}
instancedMesh.instanceMatrix.needsUpdate = true;

function animate(timeStamp = 0) {
  instancedMesh.userData.update(timeStamp);
  postProcessing.render();
  controls.update();
}

await renderer.init();
renderer.setAnimationLoop(animate);

function handleWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener("resize", handleWindowResize, false);

// TODO 2025:
// animate material colors (w/ a shader material?)
// animate box scale and rotation with tweening
