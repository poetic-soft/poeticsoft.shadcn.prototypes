import{r as x,j as H,c as V}from"./main-Bxb1Ztl4.js";import{W as _,S as G,C as D,a as W,M as N,P as X,b as Y,V as j,c as k}from"./three.module-CNMspgl_.js";const I=`
void main() {
  gl_Position = vec4(position, 1.0);
}
`,U=`
uniform vec2 iResolution;
uniform vec2 iMouse;
uniform float iTime;

uniform float speed;
uniform vec3 skyColor;
uniform vec3 cloudColor;
uniform vec3 cloudShadowColor;
uniform vec3 sunColor;
uniform vec3 sunlightColor;
uniform vec3 sunGlareColor;
uniform vec3 backgroundColor;

float hash(float p) {
  p = fract(p * 0.011);
  p *= (p + 7.5);
  p *= (p + p);
  return fract(p);
}

float noise(vec3 x) {
  vec3 p = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float n = p.x + p.y * 57.0 + 113.0 * p.z;
  return mix(mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
                 mix(hash(n + 57.0), hash(n + 58.0), f.x), f.y),
             mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
                 mix(hash(n + 170.0), hash(n + 171.0), f.x), f.y), f.z);
}

const float constantTime = 1000.;
float map5(in vec3 p) {
  vec3 speed1 = vec3(0.5, 0.01, 1.0) * 0.5 * speed;
  vec3 q = p - speed1 * (iTime + constantTime);
  float f;
  f  = 0.50000 * noise(q); q = q * 2.02;
  f += 0.25000 * noise(q); q = q * 2.03;
  f += 0.12500 * noise(q); q = q * 2.01;
  f += 0.06250 * noise(q); q = q * 2.02;
  f += 0.03125 * noise(q);
  return clamp(1.5 - p.y - 2.0 + 1.75 * f, 0.0, 1.0);
}
float map4(in vec3 p) {
  vec3 speed1 = vec3(0.5, 0.01, 1.0) * 0.5 * speed;
  vec3 q = p - speed1 * (iTime + constantTime);
  float f;
  f  = 0.50000 * noise(q); q = q * 2.02;
  f += 0.25000 * noise(q); q = q * 2.03;
  f += 0.12500 * noise(q); q = q * 2.01;
  f += 0.06250 * noise(q);
  return clamp(1.5 - p.y - 2.0 + 1.75 * f, 0.0, 1.0);
}
float map3(in vec3 p) {
  vec3 speed1 = vec3(0.5, 0.01, 1.0) * 0.5 * speed;
  vec3 q = p - speed1 * (iTime + constantTime);
  float f;
  f  = 0.50000 * noise(q); q = q * 2.02;
  f += 0.25000 * noise(q); q = q * 2.03;
  f += 0.12500 * noise(q);
  return clamp(1.5 - p.y - 2.0 + 1.75 * f, 0.0, 1.0);
}
float map2(in vec3 p) {
  vec3 speed1 = vec3(0.5, 0.01, 1.0) * 0.5 * speed;
  vec3 q = p - speed1 * (iTime + constantTime);
  float f;
  f  = 0.50000 * noise(q); q = q * 2.02;
  f += 0.25000 * noise(q);
  return clamp(1.5 - p.y - 2.0 + 1.75 * f, 0.0, 1.0);
}

vec3 sundir = normalize(vec3(-1.0, 0.0, -1.0));

vec4 integrate(in vec4 sum, in float dif, in float den, in vec3 bgcol, in float t) {
  vec3 lin = cloudColor * 1.4 + sunlightColor * dif;
  vec4 col = vec4(mix(vec3(1.0, 0.95, 0.8), cloudShadowColor, den), den);
  col.xyz *= lin;
  col.xyz = mix(col.xyz, bgcol, 1.0 - exp(-0.003 * t * t));
  col.a *= 0.4;
  col.rgb *= col.a;
  return sum + col * (1.0 - sum.a);
}

#define MARCH(STEPS,MAPLOD) for(int i=0; i<STEPS; i++) { vec3 pos = ro + t*rd; if(pos.y<-3.0 || pos.y>2.0 || sum.a > 0.99) break; float den = MAPLOD(pos); if(den>0.01) { float dif = clamp((den - MAPLOD(pos+0.3*sundir))/0.6, 0.0, 1.0); sum = integrate(sum, dif, den, bgcol, t); } t += max(0.075, 0.02*t); }

vec4 raymarch(in vec3 ro, in vec3 rd, in vec3 bgcol, in ivec2 px) {
  vec4 sum = vec4(0.0);
  float t = 0.0;
  MARCH(20, map5);
  MARCH(25, map4);
  MARCH(30, map3);
  MARCH(40, map2);
  return clamp(sum, 0.0, 1.0);
}

mat3 setCamera(in vec3 ro, in vec3 ta, float cr) {
  vec3 cw = normalize(ta - ro);
  vec3 cp = vec3(sin(cr), cos(cr), 0.0);
  vec3 cu = normalize(cross(cw, cp));
  vec3 cv = normalize(cross(cu, cw));
  return mat3(cu, cv, cw);
}

vec4 render(in vec3 ro, in vec3 rd, in ivec2 px) {
  float sun = clamp(dot(sundir, rd), 0.0, 1.0);
  vec3 col = skyColor - rd.y * 0.2 * vec3(1.0, 0.5, 1.0) + 0.15 * 0.5;
  col += 0.2 * sunColor * pow(sun, 8.0);
  vec4 res = raymarch(ro, rd, col, px);
  col = col * (1.0 - res.w) + res.xyz;
  col += 0.2 * sunGlareColor * pow(sun, 3.0);
  return vec4(col, 1.0);
}

void main() {
  vec2 p = (-iResolution.xy + 2.0 * gl_FragCoord.xy) / iResolution.y;
  vec2 m = iMouse.xy / iResolution.xy;
  m.y = (1.0 - m.y) * 0.33 + 0.28;
  m.x *= 0.25;
  m.x += sin(iTime * 0.1 + 3.1415) * 0.25 + 0.25;
  vec3 ro = 4.0 * normalize(vec3(sin(3.0 * m.x), 0.4 * m.y, cos(3.0 * m.x)));
  vec3 ta = vec3(0.0, -1.0, 0.0);
  mat3 ca = setCamera(ro, ta, 0.0);
  vec3 rd = ca * normalize(vec3(p.xy, 1.5));
  gl_FragColor = render(ro, rd, ivec2(gl_FragCoord - 0.5));
}
`,J=3,K=12;function r(d){const c=new Y(d);return new j(c.r,c.g,c.b)}function Q(){return window.innerWidth<600||/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)}const Z=x.forwardRef(({className:d,...c},l)=>{const C=x.useRef(null);return x.useEffect(()=>{const i=C.current;if(!i)return;const B=window.matchMedia("(prefers-reduced-motion: reduce)").matches,o=new _({alpha:!0,antialias:!0});o.setClearColor(16777215,1),o.domElement.className="absolute inset-0 h-full w-full",i.appendChild(o.domElement);const q=new G,g=new D;g.position.z=1;const m={iTime:{value:0},iResolution:{value:new k(1,1)},iMouse:{value:new k(0,0)},speed:{value:1},skyColor:{value:r(6863063)},cloudColor:{value:r(11387358)},cloudShadowColor:{value:r(1586512)},sunColor:{value:r(16750873)},sunGlareColor:{value:r(16737843)},sunlightColor:{value:r(16750899)},backgroundColor:{value:r(16777215)}},y=new W({uniforms:m,vertexShader:I,fragmentShader:U}),b=new N(new X(2,2),y);q.add(b);let a=0,E=!1,v=performance.now(),M=0,R=0,A=0,L=.5,S=.5,f=.5,p=.5;const T=()=>{const e=i.clientWidth,t=i.clientHeight;if(e<=0||t<=0)return;const n=Q()?K:J,s=(window.devicePixelRatio||1)/n;e===R&&t===A&&o.getPixelRatio()===s||(R=e,A=t,o.setPixelRatio(s),o.setSize(e,t,!1),m.iResolution.value.set(o.domElement.width,o.domElement.height))},z=(e,t)=>{const n=o.domElement.getBoundingClientRect(),s=e-n.left,w=t-n.top;n.width<=0||n.height<=0||s<0||w<0||s>n.width||w>n.height||(L=s/n.width,S=w/n.height)},P=e=>z(e.clientX,e.clientY),u=e=>{e.touches.length===1&&z(e.touches[0].clientX,e.touches[0].clientY)},h=()=>{if(E)return;const e=performance.now();let t=(e-v)/(1e3/60);t=Math.max(.2,Math.min(t,5)),v=e,B||(M+=t),m.iTime.value=M*.016667,T(),f+=(L-f)*.05,p+=(S-p)*.05;const n=o.domElement;m.iMouse.value.set(f*n.width,p*n.height),o.render(q,g),document.visibilityState==="visible"&&(a=requestAnimationFrame(h))},F=()=>{document.visibilityState==="visible"&&(v=performance.now(),cancelAnimationFrame(a),a=requestAnimationFrame(h))};a=requestAnimationFrame(h),window.addEventListener("mousemove",P),window.addEventListener("touchstart",u,{passive:!0}),window.addEventListener("touchmove",u,{passive:!0}),document.addEventListener("visibilitychange",F);const O=new ResizeObserver(T);return O.observe(i),()=>{E=!0,cancelAnimationFrame(a),window.removeEventListener("mousemove",P),window.removeEventListener("touchstart",u),window.removeEventListener("touchmove",u),document.removeEventListener("visibilitychange",F),O.disconnect(),b.geometry.dispose(),y.dispose(),o.forceContextLoss(),o.dispose(),o.domElement.remove()}},[]),H.jsx("div",{ref:i=>{C.current=i,typeof l=="function"?l(i):l&&(l.current=i)},...c,"aria-label":"Nubes de Vanta. El puntero mueve la cámara alrededor.",className:V("relative size-full overflow-hidden bg-white",d)})});Z.displayName="CloudsB";export{Z as CloudsB};
