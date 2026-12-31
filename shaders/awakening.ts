export const awakening = `#version 300 es
precision highp float;
uniform sampler2D uFrame;
uniform vec2 uSize;
uniform float uTime;
in vec2 vUv;
out vec4 outColor;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3,289.7))) * 43758.54); }
void main() {
  float t = uTime;
  vec2 aspect = uSize/min(uSize.x,uSize.y);
  vec2 uv = (vUv - 0.5) * aspect;
  float r = length(uv);
  float open = smoothstep(.9,1.86,t);
  float zoom = smoothstep(1.9,2.68,t);
  float radius = .005 + open * .227 + pow(zoom, 3.) * 1.45;
  float wave = sin(atan(uv.y,uv.x)*38.+t*6.0 + sin(uv.x*58.))*.002*open;
  float rim = abs(r - radius + wave);
  vec2 warped = vUv + (uv/aspect) * sin(14.*r-12.*t)*exp(-rim*18.)*.13*open;
  float reveal = 1.-smoothstep(2.51,2.96,t) + smoothstep(.0,.24, (t-2.53)*2.-vUv.x+hash(floor(vUv*190.))*.19);
  vec3 glyph = texture(uFrame,warped).rgb * min(1.,reveal);
  vec3 fire = vec3(1.,.065,.025);
  float strength = smoothstep(0.,.45,t) * (1.-smoothstep(2.46,2.8,t));
  float corona = exp(-rim*19.)*.66 + exp(-rim*122.)*.83;
  vec3 light = fire*(corona + exp(-r*16.)*(1.-open)) + vec3(1.,.66,.31)*exp(-rim*440.);
  light += fire*.32*exp(-abs(uv.y)*230.)*exp(-abs(uv.x)*3.);
  outColor = vec4(glyph + light*strength,1.);
}`
