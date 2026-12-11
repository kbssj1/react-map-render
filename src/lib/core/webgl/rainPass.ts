import type { Mat4 } from "../math/mat4";
import RainSimulation from "../physics/rainSimulation";
import Shader from "./shader";
import ShaderProgram from "./shaderProgram";
import vertexSource from "./shader/rain.vert.glsl";
import fragmentSource from "./shader/rain.frag.glsl";

export default class RainPass {
  private readonly rain = new RainSimulation();
  private readonly program: WebGLProgram;
  private readonly vao: WebGLVertexArrayObject;
  private readonly buffer: WebGLBuffer;
  private readonly viewProjectionLocation: WebGLUniformLocation | null;

  constructor(private readonly gl: WebGL2RenderingContext) {
    const vertex = new Shader(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = new Shader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = new ShaderProgram(gl, vertex, fragment).getHandle();
    gl.deleteShader(vertex.getHandle());
    gl.deleteShader(fragment.getHandle());

    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    if (!program || !vao || !buffer) {
      gl.deleteProgram(program);
      gl.deleteVertexArray(vao);
      gl.deleteBuffer(buffer);
      throw new Error("Could not initialise WebGL rain pass");
    }
    this.program = program;
    this.vao = vao;
    this.buffer = buffer;
    this.viewProjectionLocation = gl.getUniformLocation(program, "u_viewProjection");

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.rain.lineVertices.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  public draw(deltaSeconds: number, viewProjection: Mat4): void {
    const gl = this.gl;
    this.rain.update(deltaSeconds);

    gl.useProgram(this.program);
    gl.uniformMatrix4fv(this.viewProjectionLocation, false, viewProjection.array());
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.rain.lineVertices);

    // Keep depth testing from the opaque pass so buildings can occlude rain.
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.LINES, 0, this.rain.lineVertices.length / 3);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  public dispose(): void {
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteVertexArray(this.vao);
    this.gl.deleteProgram(this.program);
  }
}
