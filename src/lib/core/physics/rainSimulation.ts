const DROP_COUNT = 400;
const HALF_EXTENT = 1.5;
const SPAWN_HEIGHT = 4;
const FALL_SPEED = 5;
const WIND_SPEED = 0.6;
const STREAK_SECONDS = 0.035;

export default class RainSimulation {
  private readonly positions = new Float32Array(DROP_COUNT * 3);

  // Two world-space XYZ vertices per drop, ready for gl.LINES.
  public readonly lineVertices = new Float32Array(DROP_COUNT * 6);

  constructor() {
    for (let i = 0; i < this.positions.length; i += 3) {
      this.spawn(i, Math.random() * SPAWN_HEIGHT);
    }
    this.update(0);
  }

  public update(deltaSeconds: number): void {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) return;

    for (let i = 0; i < this.positions.length; i += 3) {
      this.positions[i] += WIND_SPEED * deltaSeconds;
      this.positions[i + 1] -= FALL_SPEED * deltaSeconds;

      if (this.positions[i + 1] <= 0 || this.positions[i] >= HALF_EXTENT) {
        this.spawn(i, SPAWN_HEIGHT);
      }

      const x = this.positions[i];
      const y = this.positions[i + 1];
      const z = this.positions[i + 2];
      const line = i * 2;
      this.lineVertices[line] = x;
      this.lineVertices[line + 1] = y;
      this.lineVertices[line + 2] = z;
      this.lineVertices[line + 3] = x - WIND_SPEED * STREAK_SECONDS;
      this.lineVertices[line + 4] = y + FALL_SPEED * STREAK_SECONDS;
      this.lineVertices[line + 5] = z;
    }
  }

  private spawn(index: number, y: number): void {
    this.positions[index] = (Math.random() * 2 - 1) * HALF_EXTENT;
    this.positions[index + 1] = y;
    this.positions[index + 2] = (Math.random() * 2 - 1) * HALF_EXTENT;
  }
}
