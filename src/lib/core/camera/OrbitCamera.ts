import { Mat4 } from "../math/mat4";
import { Vec3 } from "../math/vec3";
import BaseCamera from "./BaseCamera";

class OrbitCamera extends BaseCamera {
  public cameraDistance: number = 10;
  public target: Vec3;

  constructor(target = new Vec3(), name = "camera") {
    super(new Vec3(), name);
    this.target = new Vec3(target.xyz);
  }

  public onMove(_position: Vec3): void {
    // Reserved for panning support.
  }

  public onZoom(delta: number): void {
    this.cameraDistance = Math.max(0.1, this.cameraDistance + delta);
  }

  public onRotate(deltaX: number, deltaY: number): void {
    this.yaw -= deltaX / 100;
    this.pitch += deltaY / 100;
  }

  public getViewMatrix(): Mat4 {
    this.pitch = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, this.pitch));

    const target = this.target;
    const radius = this.cameraDistance;
    const eye = new Vec3([
      target.x + radius * Math.cos(this.pitch) * Math.sin(this.yaw),
      target.y + radius * Math.sin(this.pitch),
      target.z + radius * Math.cos(this.pitch) * Math.cos(this.yaw),
    ]);

    this.localPosition = eye;
    return Mat4.lookAt(eye, target, Vec3.up);
  }
}

export default OrbitCamera;
