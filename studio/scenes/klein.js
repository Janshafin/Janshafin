// KLEIN: the shared world of every plate.
// One room painted International Klein Blue, objects built from matte plaster blocks,
// gold leaf only on the thing each mechanism protects. One light rig, one lens, one grain.
// A scene supplies `vec2 map(vec3 p)` (x = distance, y = material) and `cam()`; this file
// supplies everything else, so no plate can drift into its own palette.
import { shaderPlate } from "./gl.js";

// Materials: 0 floor (the pigment), 1 plaster, 2 gold leaf, 3 ink (the foreign object).
export const KLEIN = /* glsl */ `
const vec3 IKB = vec3(.0, .036, .40);              // Klein blue pigment, linear
const vec3 KEY = normalize(vec3(-.88, .6, -.1));   // one large soft key, low from the left: raking light
const vec3 KEYC = vec3(1., .955, .88) * 2.6;
const vec3 PLASTER = vec3(.80, .78, .73);
const vec3 GOLDF0 = vec3(1., .68, .22);

vec3 nrm(vec3 p){
  const vec2 e = vec2(1, -1) * .0006;
  WALLS = 0.;
  vec3 n = normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
  WALLS = 1.;
  return n;
}
vec2 trace(vec3 ro, vec3 rd, float tmax){
  float t = 0.;
  for(int i = 0; i < 400; i++){
    vec2 h = map(ro + rd * t);
    if(h.x < .0005) return vec2(t, h.y);      // fixed threshold: wall-capped steps (>= .0015) never count as hits
    float bd = bounds(ro + rd * t);
    t += min(h.x, max(bd, STEP));   // short steps inside the sculpture; outside, never past its bounds
    if(t > tmax) return vec2(tmax, -1.);
  }
  // out of steps (a ray grazing a cell wall): finish on the floor exactly
  return rd.y < 0. ? vec2(-ro.y / rd.y, 0.) : vec2(tmax, -1.);
}
float shadow(vec3 ro, vec3 rd){
  // classic soft shadow with short steps: robust on distance fields stitched together per cell
  WALLS = 0.;
  float res = 1., t = .02;
  for(int i = 0; i < 140; i++){
    float h = map(ro + rd * t).x;
    res = min(res, 14. * h / t);
    t += clamp(h, .008, max(bounds(ro + rd * t), .09));
    if(res < .002 || t > 12.) break;
  }
  WALLS = 1.;
  res = clamp(res, 0., 1.);
  return res * res * (3. - 2. * res);
}
float occl(vec3 p, vec3 n){
  WALLS = 0.;
  float o = 0., s = 1.;
  for(int i = 0; i < 6; i++){ float h = .015 + .09 * float(i); o += (h - map(p + n * h).x) * s; s *= .78; }
  WALLS = 1.;
  return clamp(1. - 1.9 * o, 0., 1.);
}
// the room: a seamless blue cyclorama, a touch lighter where the key falls
vec3 room(vec3 rd){
  float up = clamp(rd.y * .5 + .5, 0., 1.);
  return IKB * (.42 + .42 * up) + IKB * .3 * pow(max(dot(rd, KEY), 0.), 6.);
}
#ifdef GRID_XZ
// joints across x and z too, for scenes built from solid masses rather than one column per block
float gridXZ(vec3 p, vec3 n){
  vec2 c = (p.xz - GRID_XZ) / BLOCK, fw = fwidth(c);
  vec2 d = abs(fract(c + .5) - .5) / max(fw, 1e-4);
  float lx = (1. - smoothstep(.6, 1.6, d.x)) * step(abs(n.x), .5);
  float lz = (1. - smoothstep(.6, 1.6, d.y)) * step(abs(n.z), .5);
  return 1. - .3 * max(lx, lz) * clamp(1. - max(fw.x, fw.y) * 4., 0., 1.);
}
#endif
vec3 shade(vec3 p, vec3 n, vec3 rd, float m){
  float ao = occl(p, n);
  float sh = shadow(p + n * .004, KEY);
  float dif = max(dot(n, KEY), 0.);
  // the blue room fills the shadows; plaster stays plaster where the key lands
  vec3 sky = (vec3(.10, .105, .12) + IKB * .62) * (.6 + .4 * n.y);
  vec3 bounce = IKB * .45 * clamp(-n.y * .5 + .5, 0., 1.);
  if(m < .5){                                        // floor: the pigment itself, shadowed
    float grain = .92 + .08 * noise(p * 38.);
    return IKB * grain * (KEYC * .5 * dif * sh + .8 * ao * (.55 + .45 * sh));
  }
  // plaster, and gold leaf; a material id between 1 and 2 is plaster being gilded
  vec3 plaster, gold = vec3(0);
  {
    float pores = .93 + .07 * noise(p * 61.) + .03 * noise(p * 9.);
    // block joints: a fine engraved line every BLOCK on the vertical faces
    float jd = abs(fract(p.y / BLOCK + .5) - .5) * BLOCK, fw = fwidth(p.y);
    float joint = 1. - .32 * (1. - smoothstep(.002, .002 + fw * 1.5, jd)) * step(abs(n.y), .5) * clamp(1. - fw * 60., 0., 1.);
#ifdef GRID_XZ
    joint *= gridXZ(p, n);
#endif
    if(m > 2.5) joint = 1.;                          // shaded blocks move: no engraved lines on them
    vec3 alb = m > 2.5 ? vec3(.030, .030, .034) * pores : PLASTER * pores * joint;   // 3: ink, the foreign object
    float wrap = clamp((dot(n, KEY) + .35) / 1.35, 0., 1.);
    plaster = alb * (KEYC * dif * sh + KEYC * .07 * wrap * (1. - sh) + (sky + bounce) * ao);
    if(m > 2.5) plaster += vec3(.5, .52, .6) * .25 * pow(max(dot(reflect(rd, n), KEY), 0.), 24.) * sh + IKB * .35 * pow(1. - max(dot(n, -rd), 0.), 3.);
  }
  float g = m > 2.5 ? 0. : clamp(m - 1., 0., 1.);
  if(g > 0.){
    // gold leaf: reflects the blue room and an overhead softbox; gilding is satin, so a warm
    // diffuse base keeps every face reading as gold
    vec3 r = reflect(rd, n);
    float leaf = noise(p * 23.) * .6 + noise(p * 71.) * .4;
    float rough = mix(.18, .34, leaf);
    float fre = pow(1. - max(dot(n, -rd), 0.), 5.);
    vec3 F = GOLDF0 + (1. - GOLDF0) * fre * .25;     // leaf, not mirror: keep grazing angles gold
    float spec = pow(max(dot(r, KEY), 0.), mix(90., 22., rough)) * sh;
    vec3 env = room(r) * .45 + vec3(1., .86, .66) * .75 * smoothstep(-.15, .7, r.y) * (.6 + .4 * leaf);
    vec3 metal = F * (env * ao + KEYC * spec * 1.4) * .7;
    vec3 satin = GOLDF0 * GOLDF0 * (KEYC * .5 * dif * sh + (vec3(.30, .27, .22) + IKB * .2) * ao);
    gold = (metal + satin) * (.86 + .14 * leaf);
#ifdef GRID_XZ
    gold *= .35 + .65 * gridXZ(p, n);
#endif
  }
  return mix(plaster, gold, g);
}
vec3 render(vec3 ro, vec3 rd){
  vec2 h = trace(ro, rd, 40.);
  vec3 bg = room(rd);
  if(h.y < -.5) return bg;
  vec3 p = ro + rd * h.x;
  vec3 col = shade(p, nrm(p), rd, h.y);
  return mix(col, bg, 1. - exp(-.0016 * h.x * h.x));  // depth haze in the blue
}
vec3 grade(vec3 c, vec2 frag){
  vec2 q = frag / uRes;
  c *= .82 + .18 * pow(16. * q.x * q.y * (1. - q.x) * (1. - q.y), .25);   // soft lens falloff
  c = c / (1. + max(c - .78, 0.) * 1.2);                                    // roll off highlights, keep the blue pure
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  c += (hash12(frag + fract(uT * 7.13) * 911.) - .5) * .009;                // fine grain, keyed to the frame so it loops
  return c;
}
vec3 lens(vec3 ro, vec3 ta, vec2 uv, float zoom){
  vec3 f = normalize(ta - ro), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f);
  return normalize(uv.x * r + uv.y * u + zoom * f);
}
`;

// Build a plate from a scene's GLSL (map + cam). Two samples per pixel on a rotated grid,
// so block edges stay clean at GitHub's scale.
export function kleinPlate({ canvas, w, h, dpr, glsl, step = 0.2, block = 0.3, grid = null }) {
  const frag = `
#define STEP ${step.toFixed(3)}
${grid ? `#define GRID_XZ vec2(${grid[0].toFixed(3)}, ${grid[1].toFixed(3)})` : ""}
#define BLOCK ${block.toFixed(3)}
// 1 while tracing camera rays: scenes may cap steps at cell walls then, never in shadows or AO
float WALLS = 1.;
${glsl}
${KLEIN}
void main(){
  vec3 acc = vec3(0);
  for(int s = 0; s < 2; s++){
    vec2 o = s == 0 ? vec2(.25, .75) : vec2(.75, .25);
    vec2 uv = (2. * (gl_FragCoord.xy - .5 + o) - uRes) / uRes.y;
    vec3 ro, ta; float zoom;
    cam(uT, ro, ta, zoom);
    acc += render(ro, lens(ro, ta, uv, zoom));
  }
  outColor = vec4(grade(acc * .5, gl_FragCoord.xy), 1.);
}`;
  return shaderPlate({ canvas, w, h, dpr, frag });
}
