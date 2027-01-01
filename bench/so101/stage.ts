// Camera, light and shadow for the arm. Everything is drawn over transparency: the bench and the cards on it
// belong to the page, and the arm's shadow falls across them.
import {
  AmbientLight, Color, DirectionalLight, Euler, Mesh, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  Scene, ShadowMaterial, VSMShadowMap, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MAT } from "./kinematics";
import type { View } from "./view";

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;
  renderer.setClearColor(0, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.03).texture;
  room.dispose();
  pmrem.dispose();
  scene.environment = env;
  scene.environmentRotation = new Euler(Math.PI / 2, 0, 0); // the room is y-up, the arm is z-up
  scene.environmentIntensity = 0.42;

  const key = new DirectionalLight("#fff4e4", 2.5); // a lamp to the left, a little in front
  key.position.set(0.5, -0.8, 1.05);
  key.target.position.set(0.12, 0, 0.06);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  key.shadow.blurSamples = 20;
  key.shadow.normalBias = 0.0012;
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -0.55, right: 0.55, top: 0.55, bottom: -0.55, near: 0.2, far: 2.6 });
  scene.add(key, key.target);

  // Light from straight overhead stands in for the shade that gathers under things.
  const over = new DirectionalLight("#ffffff", 0.7);
  over.position.set(0.14, 0, 1.2);
  over.target.position.set(0.14, 0, 0);
  over.castShadow = true;
  over.shadow.mapSize.set(512, 512);
  over.shadow.radius = 9;
  over.shadow.normalBias = 0.003;
  over.shadow.intensity = 0.6;
  Object.assign(over.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5, near: 0.2, far: 1.4 });
  scene.add(over, over.target);
  const rim = new DirectionalLight("#dfeaff", 1); // from behind, so the black servos keep an edge
  rim.position.set(-0.8, 0.5, 0.6);
  scene.add(rim, new AmbientLight("#ffffff", 0.2));

  const ground = new Mesh(new PlaneGeometry(4, 4), new ShadowMaterial({ color: new Color("#1a0d04"), opacity: 0.42 }));
  ground.receiveShadow = true;
  ground.position.z = MAT;
  scene.add(ground);

  const camera = new PerspectiveCamera(24, 1, 0.2, 6);
  camera.up.set(0, 0, 1);

  return {
    scene, camera,
    look(v: View, w: number, h: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.fov = v.fov;
      camera.aspect = w / h;
      camera.position.set(v.eye[0], v.eye[1], v.eye[2]);
      camera.lookAt(v.at[0], v.at[1], v.at[2]);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    },
    render: () => renderer.render(scene, camera),
    dispose() {
      env.dispose();
      ground.geometry.dispose();
      ground.material.dispose();
      renderer.dispose();
    },
  };
}
export type Stage = ReturnType<typeof createStage>;
