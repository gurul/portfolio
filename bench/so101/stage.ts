// Camera, light, mat shadow, the cube and the landing mark. Everything is drawn over transparency:
// the cutting mat itself belongs to the page.
import {
  AmbientLight, Color, DirectionalLight, Euler, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping,
  VSMShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RingGeometry, Scene, ShadowMaterial, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { CUBE, MAT } from "./kinematics";
import { CORE_ASPECT } from "./frame";

const VIEW_HEIGHT = 0.46; // metres of scene the frame shows at the arm's depth
const FOV = 20;
const LOOK_AT = new Vector3(0.145, 0, 0.175);
const FROM = new Vector3(0.42, -1, 0.5).normalize();

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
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
  scene.environmentIntensity = 0.34;

  const key = new DirectionalLight("#fff1dd", 2.3);
  key.position.set(-0.55, -0.42, 0.95);
  key.target.position.set(0.16, 0, 0.1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 7;
  key.shadow.blurSamples = 20;
  key.shadow.normalBias = 0.0012;
  key.shadow.bias = -0.0004;
  key.shadow.intensity = 0.92;
  Object.assign(key.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5, near: 0.2, far: 2.4 });
  scene.add(key, key.target);

  // Light from straight overhead stands in for the shade that gathers under things.
  const over = new DirectionalLight("#e6f4ee", 0.9);
  over.position.set(0.16, 0, 1.2);
  over.target.position.set(0.16, 0, 0);
  over.castShadow = true;
  over.shadow.mapSize.set(512, 512);
  over.shadow.radius = 9;
  over.shadow.normalBias = 0.003;
  over.shadow.intensity = 0.7;
  Object.assign(over.shadow.camera, { left: -0.5, right: 0.5, top: 0.5, bottom: -0.5, near: 0.2, far: 1.4 });
  scene.add(over, over.target);
  const rim = new DirectionalLight("#cfeaff", 1.1); // from behind, so the black servos keep an edge
  rim.position.set(0.5, 0.9, 0.55);
  scene.add(rim);
  scene.add(new AmbientLight("#7fc4b0", 0.22)); // green bounced off the mat

  const ground = new Mesh(new PlaneGeometry(3, 3), new ShadowMaterial({ color: new Color("#011a15"), opacity: 0.55 }));
  ground.receiveShadow = true;
  ground.position.z = MAT;
  scene.add(ground);

  const cube = new Mesh(new RoundedBoxGeometry(CUBE, CUBE, CUBE, 4, 0.0022), new MeshStandardMaterial({ color: "#f4690c", roughness: 0.5 }));
  cube.castShadow = cube.receiveShadow = true;
  scene.add(cube);

  const mark = new Group();
  const white = new MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, toneMapped: false });
  mark.add(new Mesh(new RingGeometry(0.0142, 0.0152, 64), white));
  mark.position.z = MAT + 0.0004;
  scene.add(mark);

  const camera = new PerspectiveCamera(FOV, 1, 0.3, 4);
  camera.up.set(0, 0, 1);
  camera.position.copy(LOOK_AT).addScaledVector(FROM, VIEW_HEIGHT / 2 / Math.tan((FOV * Math.PI) / 360));
  camera.lookAt(LOOK_AT);

  return {
    scene, camera, cube, renderer,
    mark: (x: number, y: number, opacity: number, scale: number) => {
      mark.visible = opacity > 0.01;
      mark.position.x = x;
      mark.position.y = y;
      mark.scale.setScalar(scale);
      white.opacity = opacity;
    },
    resize(w: number, h: number) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Below CORE_ASPECT the frame is fitted to its width, matching the poster's CSS.
      const half = Math.tan((FOV * Math.PI) / 360) * Math.max(1, CORE_ASPECT / camera.aspect);
      camera.fov = (Math.atan(half) * 360) / Math.PI;
      camera.updateProjectionMatrix();
    },
    render: () => renderer.render(scene, camera),
    dispose() {
      env.dispose();
      scene.traverse((o) => {
        if (o instanceof Mesh && (o === cube || o === ground || o.parent === mark)) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
export type Stage = ReturnType<typeof createStage>;
