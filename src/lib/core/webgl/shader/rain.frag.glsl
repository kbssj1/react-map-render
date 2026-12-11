#version 300 es
precision highp float;

in float v_alpha;
out vec4 outColor;

void main() {
  outColor = vec4(0.37, 0.57, 0.76, v_alpha);
}
