export const caustics = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uTime;
uniform vec2 uSize;
uniform vec4 uOptions;
out vec4 color;
void main() {
  vec2 pos = (vUv-.5) * uSize / min(uSize.x,uSize.y) * 3.;
  vec2 delta = vUv - vec2(uOptions.z, 1.-uOptions.w);
  float angle = atan(pos.y,pos.x) + uTime*.11;
  float radius = length(pos) - exp(-dot(delta,delta)*8.) * .58;
  vec2 p = vec2(cos(angle),sin(angle))*radius;
  vec3 c = vec3(.013,.009,.012);
  for(int i=0; i<6; i++) {
    float n = float(i)+1.;
    p += .28*sin(p.yx*n+uTime*.61+n*2.3)*uOptions.x/n;
    float field = length(p) * uOptions.y - uTime*.48 + .32*sin(angle*5.-uTime*.74);
    float edge = abs(sin(field+n*.32));
    float filament = .016 / max(.008, edge);
    float fade = exp(-1.55*length(p)) * smoothstep(.04,.3,radius+.18);
    vec3 tint = mix(vec3(1.,.064,.027),vec3(1.,.72,.39), .5+.48*sin(field*.65+n));
    c += tint * pow(filament,1.16) * fade * 1.73;
  }
  color=vec4(pow(c,vec3(.82)),1.);
}`
