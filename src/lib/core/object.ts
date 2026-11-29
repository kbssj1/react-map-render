import { Vec3 } from "./math/vec3";
import Base3dClass from "./base3DClass";
import Mesh from "./mesh";
import Material from "./Material";

class Object extends Base3dClass {
  public mesh:Mesh;
  public material:Material;

  constructor(mesh:Mesh, material:Material) {
    super(new Vec3(), "Object");
    this.mesh = mesh;
    this.material = material;
  }

  public getWorldBoundsCenter(): Vec3 {
    const vertices = this.mesh.positions;
    const first = vertices[0];
    const position = this.localPosition;
    if (!first) return new Vec3(position.xyz);

    let [minX, minY, minZ] = first.xyz;
    let [maxX, maxY, maxZ] = first.xyz;
    for (let i = 1; i < vertices.length; i++) {
      const { x, y, z } = vertices[i];
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      minZ = Math.min(minZ, z);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      maxZ = Math.max(maxZ, z);
    }

    const scale = this.scale;
    return new Vec3([
      position.x + (minX + maxX) * 0.5 * scale.x,
      position.y + (minY + maxY) * 0.5 * scale.y,
      position.z + (minZ + maxZ) * 0.5 * scale.z,
    ]);
  }
}
  
export default Object;
