export const surfaceVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vDepth = position.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const surfaceFragment = /* glsl */ `
  uniform sampler2D uArt;
  uniform float uTime;
  uniform float uAbyss;
  uniform vec2 uPointer;
  uniform float uCrystal;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vec2 origin = vec2(.684, .631);
    vec2 p = (vUv - origin) * vec2(1.778, 1.);
    float d = length(p);
    float ring = exp(-14.*abs(d-.24));
    float pulse = sin(d*71.-uTime*1.56 + sin(9.*p.x-uTime*.4));
    vec2 uv = vUv;
    if(uCrystal < .5) {
      float drift = sin(uTime*.62) * (1.+uAbyss);
      uv.y -= drift * .005 * (1.-smoothstep(.045,.23,abs(p.x))) * smoothstep(.115,.34,vUv.y);
      uv += p * (.0035+.035*uAbyss)*ring*pulse;
      uv += vec2(.002*sin(p.y*12.+uTime*.3), .003*cos(p.x*11.-uTime*.24))*smoothstep(.24,.44,d);
    } else {
      uv.x += sin(uv.y*37.+uTime*1.1)*.0015*uAbyss;
    }
    vec3 col = texture2D(uArt, uv).rgb;
    float haze = max(.0, sin(p.x*15.-p.y*6.+sin(p.y*15.+uTime*.48)-uTime*.34));
    float beam = pow(max(0., 1.-abs(p.x)*55.), 4.)*(1.-smoothstep(.29,.36,uv.y));
    col.r *= 1.0 + .085*ring*pulse + haze*.096 + beam*.21*sin(uTime*2.6);
    col += vec3(.13,.028,.015)*pow(max(.0,1.-length(p-uPointer*.11)*2.7),3.) * uCrystal * (vDepth/80.);
    col += vec3(.016,.002,.001)*ring*haze;
    col *= mix(vec3(1.),vec3(1.18,.28,.36),uAbyss);
    gl_FragColor = vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uDpr;
  uniform float uAbyss;
  attribute vec3 seed;
  varying float light;
  varying float star;
  void main(){
    vec3 p = position;
    star = step(.72,seed.x);
    float t = uTime*(.3+seed.y);
    float rise = 16.*t*(1.+uAbyss)*mix(1.,.018,star);
    p.y = mod(position.y+rise+378.,756.)-378.;
    p.x += (1.-star)*sin(t*.58+seed.z*22.)*16.;
    float angle = uAbyss*(.45 + seed.y)*sin(t*.56);
    p.xy -= vec2(247.,80.);
    p.xy = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xy;
    p.xy += vec2(247.,80.);
    light = (.26 + .74*pow(.5+.5*sin(t*2.+seed.z*100.),2.)) * (.28 + .7*seed.z);
    float bokeh = pow(seed.y,14.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize = uDpr*mix(2.3 + seed.x*5.+bokeh*9.,2.2,star);
    light *= 1.-bokeh*.68;
  }
`
export const particleFragment = /* glsl */ `
  varying float light;
  varying float star;
  void main() {
    float d = length(gl_PointCoord-.5)*2.;
    float a = pow(max(0.,1.-d),2.);
    vec3 c = mix(vec3(1.6,.16,.023),vec3(.69,.61,.52),star);
    gl_FragColor = vec4(c,light*a);
    #include <colorspace_fragment>
  }
`
