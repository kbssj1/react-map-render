import OrbitCamera from "../camera/OrbitCamera";
import GltfLoader from "../loader/gltfLoader";
import Material from "../Material";
import { Vec3 } from "../math/vec3";
import Mesh from "../mesh";
import Object from "../object";
import Scene from "../scene";
import { extractRoofFloor } from "./extractRoofFloor";

// Local height of the flat deck inside building-a.glb's parapet.
const ROOF_FLOOR_HEIGHT = 1.2;

export async function createBuildingScene() {
  const model = await new GltfLoader().loadModel("/gltf/new-building/GLB%20format/building-a.glb");
  const scene = new Scene();
  const building = new Object(new Mesh("gltf", model), new Material(model, new Vec3([0.8, 0.8, 0.8])));
  building.scale = new Vec3([1.5, 1.5, 1.5]);

  const ground = new Object(new Mesh("plane"), new Material(undefined, new Vec3([0.65, 0.65, 0.65])));
  // The building base sits at y = 0. Scale the 10 × 10 plane to 3 × 3.
  ground.scale = new Vec3([0.3, 1, 0.3]);
  scene.add(ground);
  scene.add(building);

  const roofFloor = extractRoofFloor(building.mesh, ROOF_FLOOR_HEIGHT);

  const camera = new OrbitCamera(building.getWorldBoundsCenter());
  camera.cameraDistance = 5.5;
  camera.pitch = Math.PI / 6;

  return { scene, camera, roofFloor };
}
