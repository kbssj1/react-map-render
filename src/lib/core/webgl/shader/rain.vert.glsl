#version 300 es

layout(location = 0) in vec3 a_position;
uniform mat4 u_viewProjection;
out float v_alpha;

void main() {
  gl_Position = u_viewProjection * vec4(a_position, 1.0);
  v_alpha = gl_VertexID % 2 == 0 ? 0.6 : 0.06;
}
