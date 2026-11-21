import { Vec3 } from "./math/vec3";
import { gltfModel } from "./loader/gltfLoader";

type Nullable<T> = T | null;

class Material {

  private _texCoord: number[] = [];
  public color:Nullable<Vec3> = null;
  public image:Nullable<HTMLImageElement> = null;
  public emissiveImage:Nullable<HTMLImageElement> = null;

  constructor(gltfModel? : gltfModel, color?: Vec3) {
    if (gltfModel) {
      const texCoord = gltfModel.meshes[0].texCoord?.data;
      if (texCoord) {
        this.texCoord = texCoord;
      }
      this.image = gltfModel.materials[0]?.image || null;
      this.emissiveImage = gltfModel.materials[0]?.emissiveImage || null;
    }
    if (color) {
      this.color = color;
    }
  }

  get texCoord() : number[] {
    return this._texCoord;
  }

  set texCoord(texCoord: ArrayLike<number>) {
    for (let i=0;i<texCoord.length;++i) {
      this._texCoord.push(texCoord[i]);
    }
  }

  public setPlaneTexcoord() {
    this.texCoord = new Float32Array([
      0, 0,
      1, 0,
      1, 1,
      0, 1,
    ]);
  }

  public setBoxTexcoord() {
    this.texCoord = new Float32Array([
      // Front (+Z)
      0, 0,   1, 0,   1, 1,   0, 1,
      // Back (-Z)
      0, 0,   1, 0,   1, 1,   0, 1,
      // Top (+Y)
      0, 0,   1, 0,   1, 1,   0, 1,
      // Bottom (-Y)
      0, 0,   1, 0,   1, 1,   0, 1,
      // Right (+X)
      0, 0,   1, 0,   1, 1,   0, 1,
      // Left (-X)
      0, 0,   1, 0,   1, 1,   0, 1,
    ]);
  }
}
  
export default Material;
